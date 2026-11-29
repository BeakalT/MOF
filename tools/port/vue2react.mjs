// Ports a Vue 3 <script setup> SFC to a React client component (TSX + scoped CSS).
// Usage: node vue2react.mjs <in.vue> <out-dir> <ComponentName>
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { parse as parseSFC, compileStyle } from '@vue/compiler-sfc'
import { parse as parseTpl, NodeTypes } from '@vue/compiler-dom'
import { parse as babelParse, parseExpression } from '@babel/parser'
import _traverse from '@babel/traverse'
import _generate from '@babel/generator'
import * as t from '@babel/types'
const traverse = _traverse.default || _traverse
const generate = _generate.default || _generate

const [, , inFile, outDir, name] = process.argv
const src = fs.readFileSync(inFile, 'utf8')
const { descriptor } = parseSFC(src, { filename: inFile })
const scopeId = 'data-v-' + crypto.createHash('sha256').update(name).digest('hex').slice(0, 8)
const BABEL = { sourceType: 'module', plugins: ['typescript', 'jsx'] }

/* ---------- template refs and component imports ---------- */
const tplAst = parseTpl(descriptor.template.content, { whitespace: 'condense', comments: false })
const elRefNames = new Set()
;(function findRefs(n) {
  if (n.type === NodeTypes.ELEMENT) for (const p of n.props) if (p.type === NodeTypes.ATTRIBUTE && p.name === 'ref' && p.value) elRefNames.add(p.value.content)
  ;(n.children || []).forEach(findRefs)
})(tplAst)

/* ---------- script ---------- */
const scriptSrc = (descriptor.scriptSetup || descriptor.script).content
const sAst = babelParse(scriptSrc, BABEL)
const COMPAT = new Set(['ref', 'computed', 'watch', 'watchEffect', 'onMounted', 'onBeforeUnmount', 'onUnmounted', 'nextTick', 'reactive', 'shallowRef', 'useRoute', 'useRouter'])
const HOOKS = new Set(['ref', 'computed', 'watch', 'watchEffect', 'onMounted', 'onBeforeUnmount', 'onUnmounted', 'reactive', 'shallowRef', 'useRoute', 'useRouter', 'useSiteIndex', 'useSiteContent', 'useHomeMedia', 'elRef'])
const reactiveNames = new Set() // need .value in the template
const vueLocals = {} // local name -> vue export name
const childImports = []
const dataImports = { 'official-content.json': 'useSiteContent', 'site-index.json': 'useSiteIndex', 'home-media.json': 'useHomeMedia' }
const body = []
const dynamicInit = []
for (const st of sAst.program.body) {
  if (t.isImportDeclaration(st)) {
    const from = st.source.value
    if (from === 'vue' || from === 'vue-router') { for (const sp of st.specifiers) if (t.isImportSpecifier(sp)) vueLocals[sp.local.name] = sp.imported.name; continue }
    if (from.includes('directives/')) continue
    const base = path.basename(from)
    if (dataImports[base]) { dynamicInit.push(`const ${st.specifiers[0].local.name} = ${dataImports[base]}()`); continue }
    if (from.endsWith('.vue')) { childImports.push(`import ${st.specifiers[0].local.name} from './${path.basename(from, '.vue')}'`); continue }
    childImports.push(generate(st).code)
    continue
  }
  body.push(st)
}
for (const [local, imported] of Object.entries(vueLocals)) if (HOOKS.has(imported)) HOOKS.add(local)
const kind = n => vueLocals[n] || n
// ref() bound to an element becomes elRef(); collect reactive names
for (const st of body) {
  if (!t.isVariableDeclaration(st)) continue
  for (const d of st.declarations) {
    if (!t.isIdentifier(d.id) || !t.isCallExpression(d.init) || !t.isIdentifier(d.init.callee)) continue
    const fn = kind(d.init.callee.name)
    if (fn === 'ref' && elRefNames.has(d.id.name)) d.init.callee.name = 'elRef'
    if (['ref', 'computed', 'shallowRef', 'elRef'].includes(kind(d.init.callee.name))) reactiveNames.add(d.id.name)
  }
}
// Which top-level statements depend on per-render state? Those stay inside the component; the rest move to module scope.
const declared = st => {
  if (t.isVariableDeclaration(st)) return st.declarations.flatMap(d => Object.keys(t.getBindingIdentifiers(d.id)))
  if (t.isFunctionDeclaration(st) && st.id) return [st.id.name]
  return []
}
const usedIds = st => {
  const ids = new Set()
  const file = t.file(t.program([t.cloneNode(st, true)]))
  traverse(file, { Identifier(p) { if (p.isReferencedIdentifier()) ids.add(p.node.name) }, JSXIdentifier(p) { ids.add(p.node.name) } })
  return ids
}
const dynamic = new Set(Object.values(dataImports).length ? dynamicInit.map(s => s.split(' ')[1]) : [])
const info = body.map(st => ({ st, decl: declared(st), uses: usedIds(st) }))
let changed = true
const isHookCall = st => {
  let hook = false
  traverse(t.file(t.program([t.cloneNode(st, true)])), { CallExpression(p) { if (t.isIdentifier(p.node.callee) && HOOKS.has(p.node.callee.name) && p.getFunctionParent() === null) hook = true } })
  return hook
}
info.forEach(i => { i.dyn = isHookCall(i.st) || !i.decl.length && !t.isTSTypeAliasDeclaration(i.st) && !t.isTSInterfaceDeclaration(i.st) })
while (changed) {
  changed = false
  for (const i of info) {
    if (i.dyn) { for (const n of i.decl) if (!dynamic.has(n)) { dynamic.add(n); changed = true }; continue }
    if ([...i.uses].some(u => dynamic.has(u))) { i.dyn = true; changed = true }
  }
}
const hoisted = info.filter(i => !i.dyn).map(i => generate(i.st).code)
const inner = info.filter(i => i.dyn).map(i => generate(i.st).code)

/* ---------- expressions ---------- */
function rx(code, locals, asStatement = false) {
  const wrapped = asStatement ? `(async ($event) => { ${code} })` : `(${code})`
  let ast
  try { ast = babelParse(wrapped, BABEL) } catch (e) { throw new Error('Cannot parse template expression: ' + code + '\n' + e.message) }
  traverse(ast, {
    Identifier(p) {
      const n = p.node.name
      if (!reactiveNames.has(n) || locals.has(n)) return
      if (!p.isReferencedIdentifier() && !(p.parentPath.isAssignmentExpression({ left: p.node }) || p.parentPath.isUpdateExpression())) return
      if (p.scope.hasBinding(n, true) && p.scope.getBinding(n).scope.path.node !== ast.program) return
      if (p.parentPath.isObjectProperty({ shorthand: true }) && p.parentPath.node.value === p.node) {
        p.parentPath.replaceWith(t.objectProperty(t.identifier(n), t.memberExpression(t.identifier(n), t.identifier('value'))))
        p.parentPath.skip(); return
      }
      p.replaceWith(t.memberExpression(t.identifier(n), t.identifier('value'))); p.skip()
    },
  })
  const out = generate(ast.program.body[0].expression, { retainLines: false, compact: false }).code
  return asStatement ? out : out
}
const isSimpleHandler = c => /^[A-Za-z_$][\w$]*(\??\.[A-Za-z_$][\w$]*|\[[^\]]+\])*$/.test(c.trim())

/* ---------- template → JSX ---------- */
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const ATTR = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', minlength: 'minLength', colspan: 'colSpan', rowspan: 'rowSpan', autocomplete: 'autoComplete', autofocus: 'autoFocus', srcset: 'srcSet', crossorigin: 'crossOrigin', referrerpolicy: 'referrerPolicy', allowfullscreen: 'allowFullScreen', frameborder: 'frameBorder', inputmode: 'inputMode', enterkeyhint: 'enterKeyHint', datetime: 'dateTime', fetchpriority: 'fetchPriority', novalidate: 'noValidate', spellcheck: 'spellCheck', contenteditable: 'contentEditable', accesskey: 'accessKey', playsinline: 'playsInline', 'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', 'xmlns:xlink': 'xmlnsXlink', viewbox: 'viewBox', preserveaspectratio: 'preserveAspectRatio', charset: 'charSet', 'accept-charset': 'acceptCharset', 'http-equiv': 'httpEquiv', formaction: 'formAction', formmethod: 'formMethod', enctype: 'encType', usemap: 'useMap', cellpadding: 'cellPadding', cellspacing: 'cellSpacing', 'class-name': 'className' }
const attrName = n => {
  if (ATTR[n]) return ATTR[n]
  if (n.startsWith('data-') || n.startsWith('aria-')) return n
  if (n.includes('-')) return n.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
  return n
}
const EVENTS = { click: 'onClick', dblclick: 'onDoubleClick', keydown: 'onKeyDown', keyup: 'onKeyUp', input: 'onInput', change: 'onChange', submit: 'onSubmit', focus: 'onFocus', blur: 'onBlur', focusin: 'onFocus', focusout: 'onBlur', mouseenter: 'onMouseEnter', mouseleave: 'onMouseLeave', mouseover: 'onMouseOver', mousemove: 'onMouseMove', mousedown: 'onMouseDown', mouseup: 'onMouseUp', pointerdown: 'onPointerDown', pointerup: 'onPointerUp', pointermove: 'onPointerMove', pointerenter: 'onPointerEnter', pointerleave: 'onPointerLeave', pointercancel: 'onPointerCancel', scroll: 'onScroll', load: 'onLoad', error: 'onError', close: 'onClose', cancel: 'onCancel', toggle: 'onToggle', wheel: 'onWheel', touchstart: 'onTouchStart', touchend: 'onTouchEnd', touchmove: 'onTouchMove', transitionend: 'onTransitionEnd', animationend: 'onAnimationEnd', play: 'onPlay', pause: 'onPause', ended: 'onEnded', keypress: 'onKeyPress' }
const KEYS = { esc: 'Escape', escape: 'Escape', enter: 'Enter', space: ' ', tab: 'Tab', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', delete: 'Delete', home: 'Home', end: 'End' }
const COMPONENTS = new Set(['RouterLink', 'router-link', 'RouterView', 'router-view', 'Transition', 'transition', 'component'])
const lit = s => JSON.stringify(s)

function genChildren(children, locals) {
  const out = []
  for (let i = 0; i < children.length; i++) {
    const c = children[i]
    const vif = c.type === NodeTypes.ELEMENT && c.props.find(p => p.type === NodeTypes.DIRECTIVE && p.name === 'if')
    if (vif) {
      const chain = [[vif.exp.content, c]]
      let j = i + 1
      while (j < children.length) {
        const n = children[j]
        if (n.type === NodeTypes.TEXT && !n.content.trim()) { j++; continue }
        if (n.type !== NodeTypes.ELEMENT) break
        const ei = n.props.find(p => p.type === NodeTypes.DIRECTIVE && p.name === 'else-if')
        const el = n.props.find(p => p.type === NodeTypes.DIRECTIVE && p.name === 'else')
        if (ei) { chain.push([ei.exp.content, n]); j++; continue }
        if (el) { chain.push([null, n]); j++ }
        break
      }
      i = j - 1
      let expr = 'null'
      for (let k = chain.length - 1; k >= 0; k--) {
        const [cond, node] = chain[k]
        const g = genNode(node, locals, true)
        expr = cond === null ? g : `(${rx(cond, locals)}) ? ${g} : ${expr}`
      }
      out.push(`{${expr}}`)
      continue
    }
    const g = genNode(c, locals, false)
    if (g !== null) out.push(g)
  }
  return out.join('')
}

function stripDirs(node, names) { return { ...node, props: node.props.filter(p => !(p.type === NodeTypes.DIRECTIVE && names.includes(p.name))) } }

// asExpr: return a JS expression; otherwise JSX child text
function genNode(node, locals, asExpr) {
  if (node.type === NodeTypes.TEXT) {
    if (!node.content) return null
    return asExpr ? lit(node.content) : `{${lit(node.content)}}`
  }
  if (node.type === NodeTypes.INTERPOLATION) { const e = `ds(${rx(node.content.content, locals)})`; return asExpr ? e : `{${e}}` }
  if (node.type === NodeTypes.COMMENT) return null
  if (node.type === NodeTypes.COMPOUND_EXPRESSION) throw new Error('compound')
  if (node.type !== NodeTypes.ELEMENT) return null
  const vfor = node.props.find(p => p.type === NodeTypes.DIRECTIVE && p.name === 'for')
  const vifHere = node.props.find(p => p.type === NodeTypes.DIRECTIVE && p.name === 'if')
  if (vfor) {
    const m = vfor.exp.content.match(/^\s*(?:\(([^)]*)\)|([^\s]+))\s+(?:in|of)\s+([\s\S]+)$/)
    const params = (m[1] || m[2]).split(',').map(s => s.trim()).filter(Boolean)
    const listExpr = rx(m[3], locals)
    const inner = new Set(locals)
    params.forEach(p => { try { const a = parseExpression(`(${p}) => 0`, BABEL); a.params.forEach(pp => Object.keys(t.getBindingIdentifiers(pp)).forEach(n => inner.add(n))) } catch { inner.add(p) } })
    const item = genNode(stripDirs(node, ['for']), inner, true)
    const e = `vfor(${listExpr}, (${params.join(', ')}) => ${item})`
    return asExpr ? e : `{${e}}`
  }
  if (vifHere && !asExpr) { /* handled by chain */ }
  const tag = node.tag
  let jsxTag = tag
  const attrs = []
  const classParts = [], styleParts = []
  const spreads = []
  let html = null, show = null, key = null
  const isComp = /^[A-Z]/.test(tag) || COMPONENTS.has(tag)
  if (tag === 'template') {
    const ch = genChildren(node.children, locals)
    const keyed = node.props.find(p => p.type === NodeTypes.DIRECTIVE && p.name === 'bind' && p.arg?.content === 'key')
    const e = keyed ? `<Fragment key={${rx(keyed.exp.content, locals)}}>${ch}</Fragment>` : `<>${ch}</>`
    return asExpr ? e : e
  }
  if (tag === 'RouterView' || tag === 'router-view') return asExpr ? '(children ?? null)' : '{children}'
  if (tag === 'RouterLink' || tag === 'router-link') jsxTag = 'RouterLink'
  if (tag === 'Transition' || tag === 'transition') jsxTag = 'Transition'
  if (tag === 'component') jsxTag = 'Dyn'
  const handlers = {}
  for (const p of node.props) {
    if (p.type === NodeTypes.ATTRIBUTE) {
      if (p.name === 'ref') { attrs.push(`ref={(el: any) => { ${p.value.content}.value = el }}`); continue }
      const v = p.value ? p.value.content : null
      if (p.name === 'class') { if (v) classParts.push(lit(v)); continue }
      if (p.name === 'style') { if (v) styleParts.push(lit(v)); continue }
      const n = isComp && !['RouterLink', 'Dyn'].includes(jsxTag) ? p.name : attrName(p.name)
      attrs.push(v === null || v === '' && /^(disabled|hidden|required|checked|selected|open|multiple|autofocus|novalidate|readonly|playsinline|muted|loop|controls|allowfullscreen|inert|default|reversed|async|defer)$/.test(p.name) ? `${n}` : `${n}={${lit(v ?? '')}}`)
      continue
    }
    if (p.type !== NodeTypes.DIRECTIVE) continue
    const exp = p.exp ? p.exp.content : ''
    switch (p.name) {
      case 'if': case 'else-if': case 'else': case 'for': break
      case 'bind': {
        if (!p.arg) { spreads.push(`{...vb(${rx(exp, locals)})}`); break }
        const a = p.arg.content
        if (a === 'key') { key = rx(exp, locals); break }
        if (a === 'class') { classParts.push(rx(exp, locals)); break }
        if (a === 'style') { styleParts.push(rx(exp, locals)); break }
        if (a === 'is' && jsxTag === 'Dyn') { attrs.push(`is={${rx(exp, locals)}}`); break }
        const n = isComp && !['RouterLink', 'Dyn', 'Transition'].includes(jsxTag) ? a : attrName(a)
        let val = rx(exp, locals)
        if (n === 'innerHTML') { html = val; break }
        if (n === 'value' && tag === 'textarea') { attrs.push(`value={${val}}`); break }
        attrs.push(`${n}={${val}}`)
        break
      }
      case 'on': {
        const ev = p.arg.content
        const mods = p.modifiers.map(m => (typeof m === 'string' ? m : m.content))
        const reactEv = EVENTS[ev] || 'on' + ev[0].toUpperCase() + ev.slice(1)
        let call = exp ? (isSimpleHandler(exp) ? `${rx(exp, locals)}($event)` : rx(exp, locals, true).replace(/^async \(\$event\) => /, '')) : ''
        if (exp && !isSimpleHandler(exp)) call = `(${rx(exp, locals, true)})($event)`
        const guards = []
        for (const m of mods) {
          if (m === 'prevent') guards.push('$event.preventDefault()')
          else if (m === 'stop') guards.push('$event.stopPropagation()')
          else if (m === 'self') guards.push('if ($event.target !== $event.currentTarget) return')
          else if (KEYS[m]) guards.push(`if ($event.key !== ${lit(KEYS[m])}) return`)
          else if (m === 'shift' || m === 'ctrl' || m === 'alt' || m === 'meta') guards.push(`if (!$event.${m}Key) return`)
          else if (m === 'passive' || m === 'once' || m === 'capture') { /* ignored */ }
          else throw new Error('Unknown modifier ' + m + ' on ' + ev)
        }
        ;(handlers[reactEv] ||= []).push(`${guards.join('; ')}${guards.length ? '; ' : ''}${call}`)
        break
      }
      case 'model': {
        const target = rx(exp, locals)
        const type = node.props.find(q => q.type === NodeTypes.ATTRIBUTE && q.name === 'type')?.value?.content
        if (type === 'checkbox') { attrs.push(`checked={!!${target}}`); (handlers.onChange ||= []).push(`${target} = $event.target.checked`) }
        else if (type === 'radio') { const v = node.props.find(q => q.type === NodeTypes.DIRECTIVE && q.arg?.content === 'value'); const vv = v ? rx(v.exp.content, locals) : lit(node.props.find(q => q.name === 'value')?.value?.content); attrs.push(`checked={${target} === ${vv}}`); (handlers.onChange ||= []).push(`${target} = ${vv}`) }
        else if (tag === 'select') { attrs.push(`value={${target}}`); (handlers.onChange ||= []).push(`${target} = $event.target.value`) }
        else { attrs.push(`value={${target} ?? ''}`); (handlers.onChange ||= []).push(`${target} = $event.target.value`) }
        break
      }
      case 'html': html = rx(exp, locals); break
      case 'text': html = `undefined`; attrs.push(`children={ds(${rx(exp, locals)})}`); break
      case 'show': show = rx(exp, locals); break
      case 'reveal': break // scroll reveal is switched off in the source
      case 'slot': break
      default: throw new Error('Unsupported directive v-' + p.name)
    }
  }
  for (const [ev, list] of Object.entries(handlers)) attrs.push(`${ev}={($event: any) => { ${list.join('; ')} }}`)
  if (classParts.length) attrs.push(`className={${classParts.length === 1 && classParts[0].startsWith('"') ? classParts[0] : `cx(${classParts.join(', ')})`}}`)
  if (styleParts.length || show) attrs.push(`style={sx(${[...styleParts, show ? `!(${show}) && { display: 'none' }` : null].filter(Boolean).join(', ')})}`)
  if (html && html !== 'undefined') attrs.push(`dangerouslySetInnerHTML={{ __html: ${html} }}`)
  if (key) attrs.unshift(`key={${key}}`)
  if (!isComp || jsxTag === 'RouterLink' || jsxTag === 'Dyn') attrs.push(scopeId + `=""`)
  const textOnly = node.children.length > 1 && node.children.every(c => c.type === NodeTypes.TEXT || c.type === NodeTypes.INTERPOLATION)
  const children = html ? '' : textOnly ? `{${node.children.map(c => c.type === NodeTypes.TEXT ? lit(c.content) : `ds(${rx(c.content.content, locals)})`).join(' + ')}}` : genChildren(node.children, locals)
  const open = `<${jsxTag} ${spreads.join(' ')} ${attrs.join(' ')}`.replace(/\s+$/, '')
  if (VOID.has(tag) || !children) return `${open} />`
  return `${open}>${children}</${jsxTag}>`
}

let jsx = genChildren(tplAst.children, new Set(['$event']))
if (tplAst.children.filter(c => c.type === NodeTypes.ELEMENT).length !== 1) jsx = `<>${jsx}</>`
else if (jsx.startsWith('{')) jsx = `<>${jsx}</>`

/* ---------- CSS ---------- */
let css = ''
for (const s of descriptor.styles) {
  const r = compileStyle({ source: s.content, filename: inFile, id: scopeId, scoped: !!s.scoped })
  if (r.errors.length) console.error(r.errors)
  css += r.code + '\n'
}
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, name + '.css'), css)

const vueImport = Object.entries(vueLocals).filter(([l, i]) => l !== i).map(([l, i]) => `${i} as ${l}`)
const compatNames = ['ref', 'elRef', 'computed', 'watch', 'watchEffect', 'onMounted', 'onBeforeUnmount', 'onUnmounted', 'nextTick', 'reactive', 'shallowRef', 'useRoute', 'useRouter'].filter(n => !Object.values(vueLocals).includes(n) || vueLocals[n] === n)
const out = `// @ts-nocheck
'use client'
/* Ported from the Figma Make design (${path.basename(inFile)}). Markup and styles are kept identical to the design; edit with care. */
/* eslint-disable */
import { Fragment, type ReactNode } from 'react'
import { ${[...compatNames, ...vueImport].join(', ')}, RouterLink, Dyn, Transition, cx, sx, vb, vfor, ds } from './vue-compat'
import { useSiteIndex, useSiteContent, useHomeMedia } from './site-data'
import './${name}.css'
${childImports.join('\n')}

${hoisted.join('\n\n')}

export default function ${name}({ children }: { children?: ReactNode }) {
${dynamicInit.join('\n')}
${inner.join('\n\n')}

  return (${jsx})
}
`
fs.writeFileSync(path.join(outDir, name + '.tsx'), out)
console.log(`${name}: ${hoisted.length} module-level, ${inner.length} per-render statements, reactive ${reactiveNames.size}, el refs ${[...elRefNames].join(',')}`)
