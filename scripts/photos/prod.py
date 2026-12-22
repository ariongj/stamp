"""Builds every product photo of the shop from real photographs.  prod.py [ids…]  → out2/p, out2/cut, products.json"""
import sys,glob,json,os,time
from multiprocessing import Pool
from fabric import *
from catalogue import ITEMS,vstr,hstr,sash,halves,nineties,chevs,blocks,split,diag,plainw,goal,J as JS,S6,F,B
W0,H0=1200,1500; O='orig/'
old={i['id']:i for i in ITEMS}
CARD=[]
def src(n): return cv2.imread(glob.glob(O+n+'*')[0])
def fit(im,x0,y0,w):
    H,W=im.shape[:2]; cw=min(W,w*W); ch=cw*1.25
    if ch>H: ch=H; cw=ch/1.25
    x=min(max(0,x0*W),W-cw); y=min(max(0,y0*H),H-ch); c=im[int(y):int(y+ch),int(x):int(x+cw)]
    return cv2.resize(c,(W0,H0),interpolation=cv2.INTER_AREA if cw>W0 else cv2.INTER_CUBIC)
def backdrop(tint,k=.10):
    y,x=np.mgrid[0:H0,0:W0].astype(np.float32); g=1.02-.10*(y/H0)-.10*np.clip(np.hypot((x-W0*.42)/W0,(y-H0*.38)/H0),0,1); b=V([226,232,234],np.float32)
    t=hexbgr(tint); t=t/max(t.max(),1)*235; b=b*(1-k)+t*k; n=np.random.default_rng(1).normal(0,.9,(H0,W0,1)); return np.clip(b*g[...,None]+n,0,255)
FIT={'hoodie':(1095,1760,.462),'bomber':(893,1440,.655),'crew':(1335,905,.600)}
def hang(n,art,tint,**k):
    o,M=dye(n,art,**k); cx,cy,s=FIT[n]; A=V([[s,0,W0/2-cx*s],[0,s,H0/2-cy*s]],np.float32); f=lambda im:cv2.warpAffine(cv2.GaussianBlur(im,(0,0),.28/s) if s<.9 else im,A,(W0,H0),flags=cv2.INTER_AREA)
    m=f(M)[...,None]; c=f(o*M[...,None])/np.maximum(m,1e-3); bg=backdrop(tint)
    sh=lambda dx,dy,sg:cv2.GaussianBlur(cv2.warpAffine(m[...,0],V([[1,0,dx],[0,1,dy]],np.float32),(W0,H0)),(0,0),sg)[...,None]
    bg=bg*(1-.30*sh(20,30,26))*(1-.22*sh(5,8,6)); im=np.clip(bg*(1-m)+c*m,0,255).astype(np.uint8); return im,(o,M)
def closeup(big,box,tint):
    o,M=big; x,y,w=box; h=int(w*1.25); c=o[y:y+h,x:x+w]; m=M[y:y+h,x:x+w][...,None]; bg=cv2.resize(backdrop(tint),(w,h)); r=np.clip(bg*(1-m)+c*m,0,255).astype(np.uint8)
    return cv2.resize(r,(W0,H0),interpolation=cv2.INTER_AREA if w>W0 else cv2.INTER_CUBIC)
CLOSE={'hoodie':(560,560,1150),'bomber':(560,560,900),'crew':(760,120,1000)}
def armc(a):
    t=tex(a); q=t[700:1100,40:160].reshape(-1,3).mean(0); return '#%02x%02x%02x'%(int(q[2]),int(q[1]),int(q[0]))
def H_(c,f=None,cord=WHITE,**k):
    def go():
        a=plain(c,'hoodie',wash=.05); (f or (lambda a:a.mark(.50,.60,.075,cord if cord!=c else WHITE)))(a); im,b=hang('hoodie',a,c,cord=cord,sleeve=armc(a),**k); return [im,closeup(b,CLOSE['hoodie'],c)]
    return go
def C_(c,f=None,rib=None,mark=WHITE):
    def go():
        a=plain(c,'crew',wash=.05); (f or (lambda a:a.mark(.50,.60,.07,mark)))(a); im,b=hang('crew',a,c,collar=rib,ribs=rib,sleeve=armc(a)); return [im,closeup(b,CLOSE['crew'],c)]
    return go
def B_(c,f,rib=None,shape='wind',tint=None):
    def go():
        a=f if isinstance(f,Art) else Art(c,shape)
        if not isinstance(f,Art): f(a,'front')
        im,b=hang('bomber',a,tint or c,collar=rib,ribs=rib,gloss=.12); return [im,closeup(b,CLOSE['bomber'],tint or c)]
    return go
def frontcrop(im): return im[478:1978,84:1284]
def backcrop(im,scale=True):
    im=cv2.copyMakeBorder(im,0,0,85,22,cv2.BORDER_REPLICATE)[20:1820,0:1440]; return cv2.resize(im,(W0,H0),interpolation=cv2.INTER_AREA)
def jersey_art(c,trim,pat,v,num=None,crest=(0,None,None),ink=None,line=None,sponsor=None,name=None):
    a=kit(c,trim,pat,v,num=num if v=='back' else None,name=name if v=='back' else None,crest=crest,ink=ink,line=line,sponsor=sponsor,hem=None); return a
def kit2(c,trim,pat,v,**k):
    """kit() with a slim sleeve hem: the photographed hem is narrow"""
    import kit as KK; keep=KK.sleevehem; nb=KK.neckband; KK.sleevehem=lambda a,cc,w=.12:keep(a,cc,.035); KK.neckband=lambda a,*q,**w:a
    try: return kit(c,trim,pat,v,**k)
    finally: KK.sleevehem=keep; KK.neckband=nb
def J_(c,trim,pat=None,num='10',**k):
    def go():
        fr=on_photo('jfront',kit2(c,trim,pat,'front',**k),collar=trim); kb={q:w for q,w in k.items() if q!='sponsor'}
        bk=on_photo('jback',kit2(c,trim,pat,'back',num=num,**kb),collar=trim); bl=on_photo('jback',kit2(c,trim,pat,'back',**kb),collar=trim)
        return [frontcrop(fr),backcrop(bk),fr[690:690+780,372:372+624]],backcrop(bl)
    go.print={'ink':k.get('ink') or trim,**({'line':k['line']} if k.get('line') else {})}; return go
def T_(c,f=None,b=None,wash=.08,neck=None,flip=False,mark=None,arms=None):
    def go():
        a=Art(c,'tee'); (a.wash(wash) if wash else None)
        (f or (lambda a:a.mark(.46,.62,.06,mark or (WHITE if sum(hx(c)[:3])<420 else INK))))(a); fr=on_photo('tee',a,collar=neck,sleeve=arms or armc(a))
        k=Art(c,'tee'); (k.wash(wash) if wash else None); (b or (lambda a:a.mark(0,1.02,.05,mark or (WHITE if sum(hx(c)[:3])<420 else INK))))(k); bk=on_photo('jback',k,collar=neck,sleeve=arms or armc(k))
        o=[fr[0:2400,240:2160],backcrop(bk)]; o=o[::-1] if flip else o
        return o+([fr[230:230+1250,700:1700]] if f else [])
    return go
def tees(cs):
    def go():
        o=[]
        for c in cs: o.append(T_(c,wash=.05)()[0])
        o.insert(1,T_(cs[0],wash=.05)()[1]); return o
    return go
def multi(mk,cs):
    def go():
        r=[mk(*c)() for c in cs]; return [r[0][0],r[0][1]]+[x[0] for x in r[1:]]
    return go
# ---- model set / joggers: recolour the garment only
@functools.lru_cache(None)
def garment(n):
    a=cv2.imread(f'in/{n}.png'); H,W=a.shape[:2]; al=cv2.imread(f'out/{n}.png',-1)[...,3].astype(np.float32)/255; al=cv2.resize(al,(W,H)); lab=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(np.float32); L=lab[...,0]; ch=np.hypot(lab[...,1]-128,lab[...,2]-128)
    st=lambda v,a,b:np.clip((v-a)/(b-a),0,1)
    if n=='set':
        k=1-pmask((H,W),[(330,1985),(345,1978),(400,1950),(480,1905),(560,1985),(700,2020),(760,2035),(800,1990),(843,1930),(1100,2000),(1100,2400),(300,2400)],2); k*=1-pmask((H,W),[(985,640),(1010,660),(1060,715),(1100,750),(1130,790),(1080,860),(1068,1000),(1072,1180),(1500,1180),(1500,380),(740,380),(735,430),(800,530),(960,610)],2)
        ex=pmask((H,W),[(735,430),(800,530),(960,600),(1100,480),(1100,350),(740,380)],2); ex=np.maximum(ex,pmask((H,W),[(905,1492),(918,1470),(940,1461),(975,1462),(1000,1478),(1060,1500),(1060,1700),(860,1700)],1.5)); m=al*st(L,95,165)*(1-st(ch,13,22))*k*(1-ex); m=np.maximum(m,0)
        core=cv2.erode((m>.6).astype(np.uint8),np.ones((9,9),np.uint8)); ref=np.median(L[core>0]); S=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32)/ref
    else:
        k=pmask((H,W),[(785,205),(850,196),(960,190),(1058,186),(1085,300),(1120,480),(1175,640),(1262,880),(1355,1264),(1262,1500),(1010,1880),(1080,2080),(800,2140),(700,1960),(635,1795),(795,1510),(765,1264),(755,834),(668,600),(668,520),(720,360)],3)
        m=(1-st(cv2.GaussianBlur(L,(0,0),1),226,246))*(1-st(ch,14,24))*k; S=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32); S/=np.median(S[(m>.9)])
    return a,al,m,S
def recolour(n,c,depth=1.7,bg=None):
    a,al,m,S=garment(n); C=hexbgr(c); lum=float(C@V([.114,.587,.299]))/255; dk=np.clip(1-lum*1.25,0,1); Sh=np.power(np.clip(S,.05,1.15),depth*(1+.5*dk)); wide=cv2.GaussianBlur(S,(0,0),24)
    out=C*Sh[...,None]+(dk*(np.clip(wide,.7,1.1)-.7)*50+dk*(S-wide)*220+dk*4)[...,None]; o=a*(1-m[...,None])+out*m[...,None]
    if bg is not None:
        # new studio wall behind the model (the photo was shot on plain white)
        H,W=a.shape[:2]; b=cv2.resize(backdrop(bg,.16),(W,H)); g=cv2.GaussianBlur(a,(0,0),2).astype(np.float32); wall=np.clip(g/250.,0,1.02); e=np.clip((al-.08)/.84,0,1)[...,None]; o=b*wall*(1-e)+o*e
    return np.clip(o,0,255).astype(np.uint8)
def SET(c,bg=None,flip=False,close=False):
    def go():
        o=recolour('set',c,bg=bg or c) if c else recolour_white(); r=[fit(o,.0,.155,1.),fit(o,.10,.165,.66)]; r=[i[:,::-1].copy() for i in r] if flip else r; return r[::-1] if close else r
    return go
def recolour_white():
    a,al,m,S=garment('set'); b=cv2.resize(backdrop('#7d93b8',.30),(a.shape[1],a.shape[0])); e=np.clip((al-.08)/.84,0,1)[...,None]; wall=np.clip(cv2.GaussianBlur(a,(0,0),2)/250.,0,1.02); return np.clip(b*wall*(1-e)+a*e,0,255).astype(np.uint8)
def JOG(cs):
    def go():
        r=[]
        for c in cs: o=recolour('sweat',c,1.3) if c else cv2.imread('in/sweat.png'); r.append(fit(o,.17,.035,.76)); 
        return r
    return go
def patch(im,box,k=25,thr=8,bright=False):
    """remove a small third-party logo"""
    x0,y0,x1,y1=box; m=np.zeros(im.shape[:2],np.uint8); m[y0:y1,x0:x1]=255; r=cv2.inpaint(im,m,9,cv2.INPAINT_TELEA); g=cv2.GaussianBlur(r,(0,0),6); f=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),4)[...,None]; n=np.random.default_rng(3).normal(0,1,im.shape[:2]+(1,))*3
    return np.clip(im*(1-f)+(g+n)*f,0,255).astype(np.uint8)
def plainshirt(im,pts):
    m=pmask(im.shape[:2],pts,3.)[...,None]; x0,y0=V(pts).min(0)-90; x1,y1=V(pts).max(0)+90; x0,y0=max(0,int(x0)),max(0,int(y0)); r=im[y0:int(y1),x0:int(x1)]; q=m[y0:int(y1),x0:int(x1)]
    lum=r.astype(np.float32)*(q>.5); g=cv2.GaussianBlur(cv2.dilate(lum,np.ones((75,75),np.uint8)),(0,0),26); w=cv2.GaussianBlur((cv2.dilate((q[...,0]>.5).astype(np.uint8),np.ones((75,75),np.uint8))).astype(np.float32),(0,0),26)[...,None]; g=g/np.maximum(w,.05)*.955
    n=np.random.default_rng(4).normal(0,1,r.shape[:2]+(1,)); n=cv2.GaussianBlur(n.astype(np.float32),(0,0),.9)[...,None]*7; im=im.copy(); im[y0:int(y1),x0:int(x1)]=np.clip(r*(1-q)+(g+n)*q,0,255); return im
def plainlabel(im,b):
    x0,y0,x1,y1=b; r=im[y0:y1,x0:x1]; g=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY); c=cv2.morphologyEx(r,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27))); lab=cv2.morphologyEx(((r.min(2)>150)&(r.max(2).astype(int)-r.min(2)<75)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25),np.uint8)); lab=cv2.erode(lab,np.ones((5,5),np.uint8))
    bh=(cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(int)-g>12).astype(np.uint8)&lab; m=cv2.GaussianBlur(cv2.dilate(bh,np.ones((7,7),np.uint8)).astype(np.float32),(0,0),1.2)[...,None]*cv2.GaussianBlur(lab.astype(np.float32),(0,0),1.)[...,None]
    n=np.random.default_rng(5).normal(0,2.5,g.shape)[...,None]; im=im.copy(); im[y0:y1,x0:x1]=np.clip(r*(1-m)+(cv2.GaussianBlur(c,(0,0),3)*.985+n)*m,0,255); return im
def R(n,*crops,fix=(),shirt=(),label=(),flip=False):
    def go():
        im=src(n)
        for q in label: im=plainlabel(im,q)
        for q in shirt: im=plainshirt(im,q)
        for b in fix: im=patch(im,b)
        return [fit(im,*c) for c in crops]
    return go
def plus(*gs): return lambda:[i for g in gs for i in (g() if callable(g) else [g])]
def first(g,k=1): return lambda:g()[:k]
P={}
def p(id,make,shots,**k):
    d={a:b for a,b in (old.get(id) or {}).items() if a not in('shots','tone')}; d.update(k,id=id,make=make); P[id]=(d,shots)
exec(open('range.py').read())
def save(im,path):
    if im.shape[:2]!=(H0,W0): im=cv2.resize(im,(W0,H0),interpolation=cv2.INTER_AREA if im.shape[1]>W0 else cv2.INTER_CUBIC)
    from PIL import Image as I; q=I.fromarray(im[...,::-1].copy()); q.save(path+'.webp',quality=80,method=5); q.resize((480,600),I.LANCZOS).save(path+'-sm.webp',quality=74,method=5)
def one(id):
    cv2.setNumThreads(1); d,g=P[id]; r=g(); bl=None
    if isinstance(r,tuple): r,bl=r
    for f in glob.glob(f'out2/p/{id}-*'): os.remove(f)
    for i,im in enumerate(r,1): save(im,f'out2/p/{id}-{i}')
    if bl is not None: save(bl,f'out2/p/{id}-blank')
    return id,len(r)
def index():
    N_={}
    for f in glob.glob('out2/p/*-sm.webp'):
        i,n=os.path.basename(f)[:-8].split('-'); 
        if n!='blank': N_[i]=max(N_.get(i,0),int(n))
    out=[]
    for id in sorted(P):
        d,g=P[id]; d={k:v for k,v in d.items() if v is not None and v is not False and v!=[]}; d['images']=N_.get(str(id),0)
        if getattr(g,'print',None): d['print']=g.print
        out.append(d)
    open('products.json','w').write('[\n'+',\n'.join('  '+json.dumps(d,ensure_ascii=False) for d in out)+'\n]\n'); print(len(out),'products',sum(N_.values()),'photos')
if __name__=='__main__':
    os.makedirs('out2/p',exist_ok=True); cv2.setNumThreads(1); a=sys.argv[1:]
    if a[0]=='index': index()
    elif a[0]=='ids': print(*[i for i in P if P[i][1]])
    else:
        for i in a:
            t=time.time()
            try: print(*one(int(i)),round(time.time()-t,1),flush=True)
            except Exception as e: import traceback; print('FAIL',i,traceback.format_exc()[-600:],flush=True)
