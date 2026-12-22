"""Transparent cut-outs: flying garments, models for the hero, the live-print backs."""
from prod import *
from PIL import Image as I
OUT='out2/cut/'; os.makedirs(OUT,exist_ok=True); cv2.setNumThreads(2)
def put(rgb,al,name,size,trim=True,q=84):
    a=np.clip((al-.06)/.90,0,1); 
    if trim:
        ys,xs=np.where(a>.05); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; rgb=rgb[y0:y1,x0:x1]; a=a[y0:y1,x0:x1]
    # colours bleed outwards so no pale rim survives scaling
    m=(a>.9).astype(np.float32); k=cv2.GaussianBlur(m,(0,0),4)[...,None]; f=cv2.GaussianBlur(rgb.astype(np.float32)*m[...,None],(0,0),4)/np.maximum(k,1e-3); rgb=np.where((a<.9)[...,None]&(k>.02),f*.6+rgb*.4,rgb)
    im=I.fromarray(np.dstack([np.clip(rgb,0,255)[...,::-1],a*255]).astype(np.uint8),'RGBA'); s=size/max(im.size); im=im.resize((round(im.width*s),round(im.height*s)),I.LANCZOS); im.save(f'{OUT}{name}.webp',quality=q,method=6,alpha_quality=90); print(name,im.size,os.path.getsize(f'{OUT}{name}.webp')//1024,'KB',flush=True)
def garm(name,n,art,size=760,**k):
    o,M=dye(n,art,**k); put(o,M,name,size)
def ghost(name,n,art,trim,size=760,**k):
    """a shirt without anyone in it: the inside of the collar shows through the neck"""
    o,M=dye(n,art,collar=trim,**k); H,W=M.shape; b=base(n); nk=V(smooth_poly(b['neck'],8)); s=W/1333 if n=='jfront' else W/2400*1.72
    x0,x1=(541,817) if n=='jfront' else (953,1444); y0=620 if n=='jfront' else 172; xs=np.linspace(x0-4*s,x1+4*s,40); d=30*s; t=(xs-x0)/(x1-x0)*2-1; top=y0-6*s+d*(1-t*t)*.55
    lower=[p for p in nk if p[1]>y0-4]; poly=[(x,y) for x,y in zip(xs,top)]+[(x1,y0),*sorted([(float(a),float(c)) for a,c in lower],key=lambda q:-q[0]),(x0,y0)]
    inn=pmask((H,W),poly,1.); band=pmask((H,W),[(x,y) for x,y in zip(xs,top)]+[(x,y+26*s) for x,y in zip(xs[::-1],top[::-1])],1.)*inn
    base_c=hexbgr(trim); shade=np.linspace(.62,.42,H)[:,None,None]; body=tex(art)[900,900]; c=body*.42*(1-band[...,None])+base_c*.66*band[...,None]
    keep=(1-M)[...,None]*inn[...,None]; o=o*(1-keep)+c*keep; put(o,np.maximum(M,inn),name,size)
def person(name,f,size,sides=0,shirt=(),crop=None):
    q=cv2.imread(f'ppl/{f}.png',-1); al=q[...,3].astype(np.float32)/255; H,W=al.shape; im=src(f[:13]); 
    for z in shirt: im=plainshirt(im,z)
    rgb=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA); num,lb,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8)); big=lb==1+np.argmax(st[1:,4]); al=al*cv2.GaussianBlur(cv2.dilate(big.astype(np.uint8),np.ones((15,15),np.uint8)).astype(np.float32),(0,0),3)
    if sides: r=np.clip(np.minimum(np.arange(W),np.arange(W)[::-1])/(W*sides),0,1); al=al*(r*r*(3-2*r))[None]
    if crop: x0,y0,x1,y1=[int(v) for v in (crop[0]*W,crop[1]*H,crop[2]*W,crop[3]*H)]; rgb=rgb[y0:y1,x0:x1]; al=al[y0:y1,x0:x1]
    put(rgb,al,name,size)
def back(name,id,num=None,size=1500,flat=False):
    a=ARGS[id]; c,trim=a[0],a[1]; pat=a[2] if len(a)>2 else None; k={q:w for q,w in KW[id].items() if q not in('sponsor','num')}; k0={'num':num} if num else {}
    im=on_photo('jback',kit2(c,trim,pat,'back',**k0,**k),collar=trim); al=cv2.imread('out/jback.png',-1)[...,3].astype(np.float32)/255; M=base('jback')['M'].astype(np.float32); al=np.maximum(al,M)
    # the shirt body was half transparent in the matting model: fill holes
    h=(al>.3).astype(np.uint8); n,lb,st,_=cv2.connectedComponentsWithStats(1-h)
    for i in range(1,n):
        if st[i,4]<2500: al[lb==i]=1
    yy=np.arange(al.shape[0]); tr=(yy>1700)[:,None]*np.ones((1,al.shape[1])); legs=pmask(al.shape,[(385,1690),(972,1740),(965,2000),(395,2000)],2); al=np.maximum(al,legs)
    pad=lambda q,b:cv2.copyMakeBorder(q,0,0,85,22,b)[20:1820]
    r=pad(im,cv2.BORDER_REPLICATE); q=pad(al.astype(np.float32),cv2.BORDER_CONSTANT); put(r,q,name,size,trim=False)
ARGS={};KW={}
exec("\n".join(l.replace('G(','G_(',1) for l in open('range.py').read().split('\n') if l.startswith('G(')).replace('; P[418][0].update(aud=\'mf\',sizes=S6.split())','').join(['def G_(id,*a,**k): ARGS[id]=a; KW[id]=k\n','']))
def jart(id):
    a=ARGS[id]; return kit2(a[0],a[1],a[2],'front',**{q:w for q,w in KW[id].items() if q!='num'}),a[1]
def job(j): 
    try: j()
    except Exception as e: import traceback; print('FAIL',traceback.format_exc()[-700:],flush=True)
bom=lambda c,f:(lambda a:(f(a,'front'),a)[1])(Art(c,'wind'))
hod=lambda c,f:(lambda a:(f(a),a)[1])(plain(c,'hoodie',wash=.05))
JOBS=[
 lambda:garm('204','bomber',racer(YELLOW,BLACK,BLACK,low=BLACK,num='17',ink=YELLOW),collar=BLACK,ribs=BLACK,gloss=.12),
 lambda:garm('201','bomber',racer(BLACK,BLACK,RED),collar=BLACK,ribs=BLACK,gloss=.12),
 lambda:garm('301','bomber',bom(TEAL,blocks('#5b3f92','#e9a13b')),gloss=.12),
 lambda:garm('305','bomber',bom('#c3d63e',split(INK,'#c3d63e')),gloss=.12),
 lambda:garm('504','hoodie',hod(RED,lambda a:a.text('TERRACE',0,-.12,.21,'archivo-black',WHITE)),cord=WHITE,sleeve=RED),
 lambda:garm('513','hoodie',hod('#b7a6d8',lambda a:a.flower(0,.10,.40,CREAM,YELLOW)),cord=WHITE,sleeve='#b7a6d8'),
 lambda:garm('511','hoodie',hod(TEAL,lambda a:a.text('LOW TIDE',0,-.12,.22,'yellowtail',CREAM)),cord=CREAM,sleeve=TEAL),
 lambda:(lambda a:garm('506','crew',(a.text('SOUTHSIDE',.04,.42,.20,'graduate',FOREST,arch=2.6),a.text('ATHLETIC DEPT.',.04,.14,.07,'graduate',FOREST),a)[2],collar=FOREST,ribs=FOREST,sleeve=CREAM))(plain(CREAM,'crew',wash=.05)),
 *[(lambda id:lambda:ghost(str(id),'jfront',*jart(id)))(i) for i in (401,407,410,412,415)],
 lambda:(lambda a:ghost('601','tee',(a.wash(.16),a.ball(0,.20,.36,CREAM,INK),a.text('GOLDEN GOAL',0,.70,.115,'graduate','#e0b04a',arch=1.9,worn=.3),a.text('SUNDAY LEAGUE SINCE FOREVER',0,-.30,.048,'space-mono',CREAM),a)[-1],'#2b2b2e',sleeve='#2b2b2e'))(Art('#2b2b2e','tee')),
 lambda:person('model-orange','1540331547168',1500,sides=.09),
 lambda:person('model-puffer','1548624313-03',1500),
 lambda:person('model-smoke','1509942774463',1500,crop=(0,0,1,.985)),
 lambda:person('model-yellow','1515886657613',1500),
 lambda:person('model-crew','1578587018452',1500,crop=(0,0,1,.86)),
 *[(lambda id:lambda:back(f'{id}-back',id))(i) for i in (401,407,412,415)],
 lambda:back('model-ten',401,'10'),
]
if __name__=='__main__':
    k,n=int(sys.argv[1]),int(sys.argv[2]); [job(j) for i,j in enumerate(JOBS) if i%n==k]
