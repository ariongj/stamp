"""Garment construction helpers on top of art.py: trims, ribs, zips, team kits, racing jackets …"""
from art import *
CREAM='#ece5d3'; WHITE='#f1efe8'; BLACK='#131315'; INK='#1c1c20'; NAVY='#17223c'; GREY='#8f9296'; HEATHER='#a3a5a6'; SAND='#cbb995'; OLIVE='#545a3c'; FOREST='#1d4633'
RED='#b4202a'; BURG='#5a1826'; ROYAL='#1f4aa8'; SKY='#8db9d8'; YELLOW='#e6b422'; ORANGE='#d9581e'; PINK='#dd8fa8'; LILAC='#a896cf'; TEAL='#14706e'; BROWN='#5a3d2a'; LIME='#b7cf3a'; STONE='#b9b2a3'; ICE='#d5e2e6'; GOLD='#c39a3f'
def shade(c,k):
    r=hx(c)[:3]; t=(0,0,0) if k<0 else (255,255,255); return '#%02x%02x%02x'%tuple(round(a+(b-a)*abs(k)) for a,b in zip(r,t))
NECK={'tee':((.42,1.32,.36,.08),.085),'jersey':((.37,1.36,.34,.07),.065),'crew':((.38,1.3,.30,.07),.085)}
CUFF=[(2.14,-1.06),(1.74,-1.20),(1.695,-1.005),(2.106,-.863)]
def neckband(a,c,view='front',w=None):
    (nw,top,df,db),ww=NECK['crew' if a.shape in('crew',) else 'tee' if a.shape=='tee' else 'jersey']; w=w or ww; d=df if view=='front' else db
    i=bz([(0,top-d),(nw*.55,top-d),(nw*.95,top-d*.55),(nw,top)]); o=bz([(0,top-d-w),(nw*.6,top-d-w),(nw+w*.6,top-d*.55-w*.4),(nw+w,top-w*.2)])
    return a.poly([(0,1.7)]+[(nw,1.7)]+i[::-1]+[(0,1.7)],c,True).poly(i+o[::-1],c,True)
def sleevehem(a,c,w=.12):
    x0,y0,x1,y1=(1.88,.36,1.42,.06) if a.shape=='tee' else (1.70,.52,1.30,.22); dx,dy=(y0-y1),-(x0-x1); L=math.hypot(dx,dy); nx,ny=-dx/L*w*1.0,-dy/L*w
    e=.06; ux,uy=(x0-x1)/L*e,(y0-y1)/L*e; return a.poly([(x0+ux-nx*.4,y0+uy-ny*.4),(x1-ux-nx*.4,y1-uy-ny*.4),(x1-ux+nx,y1-uy+ny),(x0+ux+nx,y0+uy+ny)],c,True)
def ribs(a,c,collar=None,hem=True,cuffs=True):
    if hem: a.rect(-1.4,-1.42 if a.shape in('crew','hoodie','ziphood') else -1.44,1.4,-1.9,c)
    if cuffs: a.poly([(2.24,-1.10),(1.70,-1.28),(1.65,-.99),(2.15,-.82)],c,True)
    if collar: a.poly([(-.47,1.31),(-.40,1.75),(.40,1.75),(.47,1.31),(.2,1.235),(0,1.225),(-.2,1.235)],collar)
    return a
@functools.lru_cache(None)
def zipper(tape='#151517',teeth='#8f8f92'):
    a=Art(tape); y=2.0
    while y>-2.1: a.rect(-.017,y,.004,y-.011,teeth); a.rect(-.004,y-.011,.017,y-.022,shade(teeth,-.25)); y-=.022
    return a.done()
def plain(c,shape='tee',rib=None,collar=None,wash=0,seed=1):
    a=Art(c,shape)
    if wash: a.wash(wash,seed)
    if rib: ribs(a,rib,collar)
    return a
def armpath(off=0,x=0): # centre line of a long sleeve, shoulder → cuff
    return [(px+off*1.0,py+off*.35) for px,py in bz([(.62,1.27),(1.42,1.24),(1.74,.1),(1.93,-1.08)])]
def tape(a,c,w=.10,c2=None,w2=.02,off=0):
    p=armpath(off); a.line(p,w,c,True)
    if c2: a.line([(x+w*.5+.03,y+.02) for x,y in p],w2,c2,True).line([(x-w*.5-.03,y-.02) for x,y in p],w2,c2,True)
    return a
def patchbox(a,t,x,y,w,h,bg,c,f='anton',border=None,rot=0):
    if border: a.rect(x-w/2-.015,y+h/2+.015,x+w/2+.015,y-h/2-.015,border)
    a.rect(x-w/2,y+h/2,x+w/2,y-h/2,bg); return a.fit(t,x,y,w*.84,h*.58,f,c)
def number(a,n,x,y,h,c,o=None,f='graduate',ow=.02): return a.text(n,x,y,h,f,c,outline=o,ow=ow)
def nameback(a,name,num,c,o=None,f='anton'): 
    a.fit(name,0,.80,1.15,.17,f,c,track=.05); return a.text(num,0,.10,.80,f,c,outline=o,ow=.02)
def kit(c,trim,pattern=None,view='front',crest=(0,None,None),num=None,ink=None,line=None,neck=None,hem=None,shape='jersey',sponsor=None,name=None):
    """football shirt: base, trims, a pattern callback, an original crest and a wordless chest line"""
    a=Art(c,shape)
    if pattern: pattern(a,view)
    neckband(a,neck or trim,view); sleevehem(a,hem or trim,.09); ink=ink or trim
    if view=='front':
        k,c1,c2=crest; a.crest(.50,.72,.135,c1 or trim,c2 or ink,None,k); a.mark(-.50,.74,.075,ink)
        if sponsor: a.fit(sponsor,0,.18,1.25,.21,'archivo-black',ink,track=.02)
        if num: a.text(num,0,.62,.2,'anton',ink)
    else:
        a.mark(0,1.14,.05,ink)
        if num: a.text(num,0,.10,.82,'anton',ink,outline=line,ow=.02)
        if name: a.fit(name,0,.80,1.15,.16,'anton',ink,track=.05)
    return a
def racing(c,c2,c3,view='front',ink=WHITE,num='09',low=None):
    """motorsport jacket in original livery: yoke, chevron, checker strip and fictional track patches"""
    a=Art(c,'moto'); low=low or ink
    a.body(lambda s:s.poly([(-1.2,1.7),(1.2,1.7),(1.2,.56),(-1.2,.56)],c2))
    a.sleeves(lambda s:s.poly([(1.0,1.35),(2.3,1.35),(2.3,.62),(1.0,.30)],c2,True).poly([(1.0,.30),(2.3,.62),(2.3,.50),(1.0,.18)],c3,True))
    a.body(lambda s:s.rect(-1.3,.56,1.3,.47,c3)); a.body(lambda s:s.checker(-1.2,-.02,1.2,-.20,24,c3 if hx(c3)!=hx(c) else ink,None))
    p=[(1.60,.40),(1.72,.0),(1.82,-.45)]
    if view=='front':
        patchbox(a,'TURN 09',.56,.28,.62,.20,ink,c2 if sum(hx(c2)[:3])<420 else BLACK,'archivo-black'); patchbox(a,'PIT LANE',-.56,.28,.62,.20,c3,ink if sum(hx(c3)[:3])<460 else BLACK,'archivo-black')
        a.crest(.58,.82,.12,c2,ink,None,2); a.text(num,-.58,.80,.24,'graduate',ink); a.text('FULL THROTTLE',.60,-.42,.075,'archivo-black',low); a.bolt(-.62,-.46,.24,c3); a.text('LAP 42',-.62,-.75,.08,'space-mono',low)
    else:
        a.fit('FULL THROTTLE',0,.86,1.55,.24,'anton',ink,track=.02); a.text(num,0,-.72,.62,'graduate',low,outline=c3,ow=.025); a.text('RACING DIVISION',0,.28,.13,'archivo-black',low)
    a.text('042',1.47,.72,.15,'anton',ink,rot=-32); a.text('042',-1.47,.72,.15,'anton',ink,rot=32)
    a.star(1.72,-.32,.09,c3); a.star(-1.72,-.32,.09,c3)
    return ribs(a,c2,c2)
def parts(front=None,back=None,base='#808080',hood=None,hoodin=None,zipc=None,cord=None,metal='#a9a9ab',inside=None,pocket=None,collar=None):
    """→ {front:{partid:tex}, back:{…}}"""
    im=lambda a:a.done() if isinstance(a,Art) else a
    f,b=im(front) if front is not None else base,im(back) if back is not None else base; ins=inside or shade(base,-.18)
    ex={4:hood or collar or base,5:hoodin or (shade(hood,-.12) if hood else ins),6:zipc or zipper(),7:cord or WHITE,8:metal}
    return {'front':{1:f,2:ins,3:im(pocket) if pocket is not None else f,**ex},'back':{1:ins,2:b,3:b,**ex,5:hood or base}}
