"""Wide pictures: page headers, lookbook, blog covers, collection covers."""
import glob,os
from PIL import Image, ImageOps
os.makedirs('out2/hero',exist_ok=True); os.makedirs('out2/look',exist_ok=True)
def go(folder,name,f,box,w,q=80,flip=False):
    im=Image.open(glob.glob(f'orig/{f}*')[0]).convert('RGB'); W,H=im.size; im=im.crop([round(b*s) for b,s in zip(box,(W,H,W,H))])
    if flip: im=ImageOps.mirror(im)
    for s,t in((w,''),(720,'-sm')): r=im.resize((s,round(im.height*s/im.width)),Image.LANCZOS) if s<im.width else im; r.save(f'out2/{folder}/{name}{t}.webp',quality=q,method=6); print(name+t,r.size,os.path.getsize(f'out2/{folder}/{name}{t}.webp')//1024)
go('hero','smoke','1509942774463',(0,.13,1,.55),2000)
go('hero','rack','1601924994987',(0,0,1,1),2000)
go('hero','coats','1604644401890',(0,0,1,1),2000)
go('hero','night','1431324155629',(0,.12,1,1),2000)
go('hero','kick','1560272564',(0,.18,1,.80),2000)
go('look','sunday','1515886657613',(.0,.0,1,.826),1500)
go('look','frost','1532332248682',(.0,.06,.94,.845),1300)
go('look','citrus','1540331547168',(0,.10,1,1),1300)
go('look','denim','1551537482',(0,.0,1,1),1700) if 0 else None
go('look','smoke','1509942774463',(0,.13,1,.55),2200)
