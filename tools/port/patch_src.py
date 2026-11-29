"""Small, deliberate changes applied to the design source before porting (the design files themselves stay untouched).
1. Decorative guilloche textures (hundreds of KB of SVG path data) are drawn in the browser after the page loads, not sent in the HTML."""
import re, sys, os
src = sys.argv[1]
def patch(rel, svg_markers, add_import):
    f = os.path.join(src, rel); s = open(f).read()
    for m in svg_markers:
        n = s.count(m); assert n == 1, (rel, m, n)
        s = s.replace(m, m.replace('<svg ', '<svg v-if="decoReady" ', 1))
    if add_import:
        s = s.replace("import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'", "import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'")
    s = s.replace('</script>', "\nconst decoReady = ref(false)\nonMounted(() => { decoReady.value = true })\n</script>", 1)
    open(f, 'w').write(s)
patch('App.vue', ['<svg class="nb-tex"', '<svg class="mm-under"', '<svg class="mm-oval"', '<svg class="feat-rose"'], False)
patch('components/SitePage.vue', ['<svg class="fx-ledger"'], True)
print('patched')

# 2. Images in the design code point at the copies saved on this server (public/img, see scripts/fetch_images.py).
IMG = re.compile(r'https?://([a-z0-9.-]+)(/[^\s"\'<>()\\]+?\.(?:jpe?g|png|gif|webp|svg|avif))(?=["\'])', re.I)
found = set()
def local(m):
    host, path = m.group(1), m.group(2)
    if host in ('www.w3.org',): return m.group(0)
    found.add(m.group(0))
    path = re.sub(r'__\d+x\d+.*$', '', path.replace('/filer_public_thumbnails/', '/'))
    from urllib.parse import unquote
    return '/img/' + host + unquote(path)
for rel in ['App.vue', 'components/SitePage.vue', 'components/HomeMedia.vue', 'components/ReformStory.vue', 'components/ReformAgenda.vue']:
    f = os.path.join(src, rel); s = open(f).read()
    s = IMG.sub(local, s)
    s = s.replace("'https://i.ytimg.com/vi/' + video.id + '/hqdefault.jpg'", "'/img/i.ytimg.com/vi/' + video.id + '/hqdefault.jpg'")
    open(f, 'w').write(s)
import json
json.dump(sorted(found), open(sys.argv[2], 'w'), indent=0)
print('images pointed at /img:', len(found))

# 3. Accessibility fixes the automated WCAG 2.2 AA check asked for (no visible change):
#    the budget figure gets role="img" so its spoken label is allowed; the "Enquiries" ticket stub text is a shade darker (contrast 4.5:1).
f = os.path.join(src, 'App.vue'); s = open(f).read()
assert s.count('<p class="nb-fig" ') == 2
s = s.replace('<p class="nb-fig" ', '<p class="nb-fig" role="img" ')
s = s.replace('text-transform: uppercase; color: rgba(11,26,53,.7); }', 'text-transform: uppercase; color: rgba(11,26,53,.8); }', 1)
open(f, 'w').write(s)
print('accessibility fixes applied')
