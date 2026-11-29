#!/usr/bin/env python3
"""Saves every image the website uses into public/img/, so the site never loads pictures from another server.
Run from the mof-admin folder (run.sh does it on first start):  python3 scripts/fetch_images.py
Copies anything already downloaded in ../mof-site/public/img first, then fetches only what is missing. Safe to re-run."""
import concurrent.futures as cf, glob, json, os, re, shutil, ssl, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
OUT = 'public/img'
PAT = re.compile(r'https?://[^\s"\'<>()\\]+?\.(?:jpe?g|png|gif|webp|svg|avif)', re.I)
SKIP = ('10.', '192.168.', '127.', '197.156.84.34', 'www.w3.org')
full = lambda u: re.sub(r'__\d+x\d+.*$', '', u.replace('/filer_public_thumbnails/', '/'))
def dest(u):
    p = urllib.parse.urlsplit(u)
    return os.path.join(OUT, p.hostname, urllib.parse.unquote(p.path).lstrip('/'))

urls = set()
for f in glob.glob('src/site/data/*.json') + glob.glob('src/site/design/*.tsx'):
    urls |= {full(u) for u in PAT.findall(open(f, encoding='utf-8').read())}
for vid in re.findall(r'"id":\s*"([\w-]{11})"', open('src/site/data/home-media.json').read()):
    urls.add(f'https://i.ytimg.com/vi/{vid}/hqdefault.jpg')
urls = sorted(u for u in urls if not urllib.parse.urlsplit(u).hostname.startswith(SKIP))

old = os.path.join('..', 'mof-site', 'public', 'img')
copied = 0
if os.path.isdir(old):
    for u in urls:
        d = dest(u); s = os.path.join(old, os.path.relpath(d, OUT))
        if not os.path.exists(d) and os.path.exists(s):
            os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(s, d); copied += 1
todo = [u for u in urls if not os.path.exists(dest(u))]
print(f'{len(urls)} images: {len(urls) - len(todo)} already here ({copied} copied from mof-site), {len(todo)} to download')

ctx = ssl.create_default_context()
def get(u):
    d = dest(u); os.makedirs(os.path.dirname(d), exist_ok=True)
    for attempt in range(3):
        try:
            req = urllib.request.Request(urllib.parse.quote(u, safe=':/?&=%#@+,;~'), headers={'User-Agent': 'Mozilla/5.0 (Macintosh) MoF-website'})
            with urllib.request.urlopen(req, timeout=40, context=ctx) as r, open(d + '.part', 'wb') as o: shutil.copyfileobj(r, o)
            os.replace(d + '.part', d); return None
        except Exception as e:
            err = str(e); time.sleep(1 + attempt)
    return f'{u}  ({err})'
failed = []
with cf.ThreadPoolExecutor(12) as pool:
    for i, r in enumerate(pool.map(get, todo), 1):
        if r: failed.append(r)
        if i % 100 == 0: print(f'  {i} of {len(todo)}')
open(os.path.join(OUT, '.done'), 'w').write(time.strftime('%Y-%m-%d %H:%M'))
print(f'Done. {len(failed)} could not be downloaded.' + (' They are listed in public/img/failed.txt' if failed else ''))
if failed: open(os.path.join(OUT, 'failed.txt'), 'w').write('\n'.join(failed))
