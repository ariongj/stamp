"""python make.py OUTDIR SIZE [d=hd] [ids…]  → <id>-<n>.webp + -sm.webp"""
import sys, os
from catalogue import *
from comp import comp, stage, load
def shot(s,px,d):
    if s[0]=='one': return comp(s[1],s[2],s[3],d=d,out=px)
    (bs,bv,bp),(ts,tv,tp)=s[1]
    lay=[(bs,bv,bp,.685,.55,.86),(ts,tv,tp,.365,.42,.76)] if bs!='shorts' else [(bs,bv,bp,.68,.68,.62),(ts,tv,tp,.385,.41,.78)]
    return stage(lay,(px,px),d=d)
if __name__=='__main__':
    out,px,d=sys.argv[1],int(sys.argv[2]),sys.argv[3]; ids=set(map(int,sys.argv[4:])); os.makedirs(out,exist_ok=True)
    for it in ITEMS:
        if ids and it['id'] not in ids or it['shots'] is None: continue
        try:
            sh=list(enumerate(it['shots'](),1))
            if hasattr(it['shots'],'blank'): sh.append(('blank',it['shots'].blank()))
            for n,s in sh:
                im=shot(s,px,d); im.save(f"{out}/{it['id']}-{n}.webp",quality=84,method=6); im.resize((480,480),Image.LANCZOS).save(f"{out}/{it['id']}-{n}-sm.webp",quality=80,method=6)
        except Exception as e: print(it['id'],repr(e)[:160],flush=True)
