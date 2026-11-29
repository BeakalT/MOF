import sys,glob,os
from PIL import Image, ImageChops
out=sys.argv[1]
for v in sorted(glob.glob(out+'/*_vue.png')):
  n=v.replace('_vue.png','_next.png')
  if not os.path.exists(n): continue
  a=Image.open(v).convert('RGB'); b=Image.open(n).convert('RGB')
  h=max(a.height,b.height); w=max(a.width,b.width)
  A=Image.new('RGB',(w,h),'white'); A.paste(a); B=Image.new('RGB',(w,h),'white'); B.paste(b)
  d=ImageChops.difference(A,B).convert('L').point(lambda x:255 if x>24 else 0)
  px=sum(1 for x in d.getdata() if x); 
  bbox=d.getbbox()
  print(f"{os.path.basename(v)[:-8]:60s} vue {a.height:5d}px next {b.height:5d}px diff {100*px/(w*h):6.2f}% first-diff-y {bbox[1] if bbox else '-'}")
  if px: d.save(v.replace('_vue.png','_diff.png'))
