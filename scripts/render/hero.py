"""python hero.py OUT DRAFT  → hero + share images composed from the catalogue garments"""
import sys
from catalogue import *
from comp import stage
D='hd'; BY={it['id']:it for it in ITEMS}
def g(i,n=0):
    s=BY[i]['shots']()[n]; assert s[0]=='one',(i,s[0]); return s[1:4]
def scene(size,ground,layers,light=1.): return stage([(*g(i,n),*pos) for i,n,*pos in layers],size,ground=ground,d=D,light=light)
SC={
 'crew':((976,1024),'#1c1b1a',[(401,0,.25,.31,.66,14),(501,0,.76,.31,.68,-12),(204,0,.50,.665,.80,3)],1.),
 'bestsellers':((1134,887),'#cfcac0',[(206,0,.19,.36,.74,9),(601,0,.845,.35,.74,-8),(410,0,.50,.63,.86,0)],1.),
 'og':((1200,630),'#1c1b1a',[(401,0,.17,.55,.86,9),(501,0,.83,.55,.90,-8),(204,0,.50,.56,1.04,0)],1.),
}
if __name__=='__main__':
    out=sys.argv[1]
    for k in sys.argv[2:] or SC:
        size,gr,la,li=SC[k]; im=scene(size,gr,la,li); im.save(f'{out}/{k}.webp',quality=86,method=6)
        w=480 if k!='og' else 480; im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(f'{out}/{k}-sm.webp',quality=80,method=6); im.save(f'{out}/{k}.png')
