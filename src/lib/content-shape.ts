/**
 * Converts between what editors store (Payload rich text, uploads, arrays) and the plain shape the
 * public design components read (text blocks, URLs, labels). Pure functions, shared by the website and the importer.
 */

export type Block = { kind: 'paragraph' | 'heading' | 'list' | 'table'; text: string; level?: number; rows?: string[][] }

/* ---------- Lexical rich text ---------- */
const textNode = (t: string) => ({ type: 'text', version: 1, text: t, format: 0, detail: 0, mode: 'normal', style: '' })
const el = (type: string, children: any[], extra: Record<string, unknown> = {}) => ({ type, version: 1, children, direction: 'ltr', format: '', indent: 0, ...extra })

export function blocksToLexical(blocks: Block[]) {
  const children: any[] = []
  let list: any = null
  for (const b of blocks) {
    if (b.kind === 'list') {
      if (!list) { list = el('list', [], { listType: 'bullet', start: 1, tag: 'ul' }); children.push(list) }
      list.children.push(el('listitem', [textNode(b.text)], { value: list.children.length + 1 }))
      continue
    }
    list = null
    if (b.kind === 'heading') children.push(el('heading', [textNode(b.text)], { tag: `h${Math.min(6, Math.max(2, b.level || 2))}` }))
    else if (b.kind === 'table') children.push({ type: 'block', version: 2, format: '', fields: { id: Math.random().toString(16).slice(2, 14), blockName: '', blockType: 'table', rows: (b.rows || []).map((r) => r.map((c) => String(c).replace(/\|/g, '/').replace(/\n/g, ' ')).join(' | ')).join('\n') } })
    else children.push(el('paragraph', [textNode(b.text)], { textFormat: 0, textStyle: '' }))
  }
  if (!children.length) return null // an empty body stays empty (the editor refuses an empty root)
  return { root: { type: 'root', version: 1, children, direction: 'ltr', format: '', indent: 0 } }
}

type LNode = { type: string; tag?: string; text?: string; children?: LNode[]; fields?: any }
const plain = (n?: LNode): string => (!n ? '' : n.type === 'text' ? n.text || '' : n.type === 'linebreak' ? '\n' : (n.children || []).map(plain).join(''))

export function lexicalToBlocks(state: any): Block[] {
  const out: Block[] = []
  for (const n of (state?.root?.children || []) as LNode[]) {
    if (n.type === 'heading') out.push({ kind: 'heading', text: plain(n).trim(), level: Number(String(n.tag || 'h2').slice(1)) || 2 })
    else if (n.type === 'list') for (const li of n.children || []) { const t = plain(li).trim(); if (t) out.push({ kind: 'list', text: t }) }
    else if (n.type === 'block' && n.fields?.blockType === 'table') {
      const rows = String(n.fields.rows || '').split('\n').map((r: string) => r.split('|').map((c) => c.trim())).filter((r: string[]) => r.some(Boolean))
      out.push({ kind: 'table', rows, text: rows.map((r: string[]) => r.join(' ')).join(' ') })
    } else if (n.type === 'quote') { const t = plain(n).trim(); if (t) out.push({ kind: 'paragraph', text: t }) }
    else { const t = plain(n).trim(); if (t) out.push({ kind: 'paragraph', text: t }) }
  }
  return out
}

/* ---------- dates, as the old website printed them ("Nov. 25, 2026") ---------- */
const MONTHS = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.']
export const isoDay = (d?: string | null) => (d ? String(d).slice(0, 10) : '')
export function dateLabel(d?: string | null) {
  if (!d) return ''
  const [y, m, day] = isoDay(d).split('-').map(Number)
  if (!y || !m || !day) return ''
  return `${MONTHS[m - 1]} ${day}, ${y}`
}
const MONTH_IN = new Map<string, number>([...MONTHS.map((m, i): [string, number] => [m.replace('.', '').toLowerCase(), i + 1]), ['sep', 9], ['jun', 6], ['jul', 7], ['mar', 3], ['apr', 4]])
/** "Sept. 20, 2024" → "2024-09-20" */
export function parseLabel(label?: string | null) {
  const m = String(label || '').match(/^([A-Za-z]+)\.?\s+(\d{1,2}),\s*(\d{4})/)
  if (!m) return ''
  const mo = MONTH_IN.get(m[1].toLowerCase())
  return mo ? `${m[3]}-${String(mo).padStart(2, '0')}-${m[2].padStart(2, '0')}` : ''
}

/* ---------- media ---------- */
export const mediaUrl = (m: any, fallback?: string | null) => (m && typeof m === 'object' && m.url ? m.url : fallback || '')


/** Stored document row → the design's document record. */
export function docOut(d: any) {
  const o: any = { title: d.title, url: mediaUrl(d.file, d.url), format: d.format || 'PDF' }
  const label = d.date ? dateLabel(d.date) : d.dateText
  if (label) o.date = label
  if (d.date) o.dateISO = isoDay(d.date)
  if (d.language) o.language = d.language
  if (d.size) o.size = d.size
  if (d.number) o.number = d.number
  if (d.category) o.category = d.category
  return o
}
/** The design's document record → stored row (importer). */
export function docIn(d: any) {
  const iso = d.dateISO
  return { dateText: d.date && !iso ? d.date : undefined, title: d.title || 'Document', url: d.url, format: ['PDF', 'XLSX', 'XLS', 'DOCX', 'DOC', 'PPTX', 'ZIP', 'RAR', 'CSV'].includes(String(d.format).toUpperCase()) ? String(d.format).toUpperCase() : 'Link', date: iso ? iso + 'T12:00:00.000Z' : undefined, language: d.language || undefined, size: d.size || undefined, number: d.number ? String(d.number) : undefined, category: d.category || undefined }
}
