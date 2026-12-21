import numpy as np, OpenImageIO as oiio
from PIL import Image
from scipy.ndimage import map_coordinates, binary_dilation, gaussian_filter
from functools import lru_cache
SPAN=4.6; EXPO=.80; GROUND='#e9e5dc'
def heal(m,u,v,S,D):
    """the back panel (part 2) can touch through the chest in one small spot: put the front fabric back there"""
    h,w=u.shape; box=np.zeros((h,w),bool); box[int(.40*h):int(.56*h),int(.47*w):int(.53*w)]=1
    k=binary_dilation((m[...,1]>.004)&box,iterations=3)
    if not k.any(): return u,v
    ring=binary_dilation(k,iterations=9)&~binary_dilation(k,iterations=1)&(m[...,0]>.995); yy,xx=np.mgrid[:h,:w]/w; F=np.stack([np.ones_like(xx),xx,yy],-1)
    fill=lambda a:np.where(k,F@np.linalg.lstsq(F[ring],a[ring],rcond=None)[0],a)
    u,v=fill(u).astype(np.float32),fill(v).astype(np.float32); dy=int(.045*h)
    a=np.clip(gaussian_filter(binary_dilation(k,iterations=2).astype(np.float32),1.4),0,1)[...,None]; a=np.where(k[...,None],1,a)
    for X in(S,D):
        T=np.roll(X,-dy,0); r=np.roll(ring,0,0); X[:]=X*(1-a)+T*a*(X[r].mean(0)/np.maximum(T[r].mean(0),1e-6))
    m[k]=0; m[k,0]=1; return u,v
@lru_cache(maxsize=6)
def load(shape,view,d='cache'):
    def rd(tag):
        i=oiio.ImageInput.open(f'{d}/{shape}-{view}-{tag}.exr'); out={}; s=0
        while i.seek_subimage(s,0):
            sp=i.spec(); a=np.asarray(i.read_image(s,0,0,sp.nchannels,'float')).reshape(sp.height,sp.width,sp.nchannels)
            for k,n in enumerate(sp.channelnames): out[n.split('ViewLayer.')[-1]]=a[...,k]
            s+=1
        i.close(); return out
    b,w=rd('b'),rd('w'); C=lambda o:np.stack([o['Combined.'+c] for c in'RGB'],-1)
    B,W=C(b),C(w); D=(W-B)/.76; S=B-.02*D
    f=lambda o,n:next(o[k] for k in o if k.startswith(n+'.'))
    m=np.stack([f(b,f'm{i}') for i in range(1,9)],-1); u=b.get('puv.R',b.get('puv.X')); v=b.get('puv.G',b.get('puv.Y'))
    if view=='front' and shape in('crew','hoodie','ziphood'): u,v=heal(m,u,v,S,D)
    cov=m.sum(-1); q=np.maximum(cov,1e-3); floor=(B*.7+W*.3)
    # smooth light field: quadratic fit of the empty floor, away from the shadow
    Y=floor.mean(-1); h,wd=Y.shape; yy,xx=np.mgrid[-1:1:h*1j,-1:1:wd*1j]; F=np.stack([np.ones_like(xx),xx,yy,xx*xx,yy*yy,xx*yy],-1)
    ok=cov<.001
    for _ in range(4):
        k=np.linalg.lstsq(F[ok][::17],Y[ok][::17],rcond=None)[0]; fit=F@k; ok=(cov<.001)&(Y>fit*.985)
    tint=np.median(floor[ok],0); tint=tint/tint.mean(); fit=np.maximum(fit,fit.max()*.3)
    return dict(S=np.maximum(S,0),D=np.maximum(D,0),m=m,u=u/q,v=v/q,cov=cov,fit=fit,tint=tint,floor=floor/fit[...,None]/tint)
def tone(x): # soft shoulder above .8
    y=np.where(x<.8,x,.8+(1-np.exp(-(x-.8)/.2))*.2); return np.where(y<=.0031308,12.92*y,1.055*np.maximum(y,1e-9)**(1/2.4)-.055)
def lin(c):
    if isinstance(c,str): c=[int(c[i:i+2],16) for i in(1,3,5)]
    c=np.asarray(c,np.float32)/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def sample(tex,u,v):
    R=tex.shape[0]; co=[np.clip((1-v)*R-.5,0,R-1),np.clip(u*R-.5,0,R-1)]
    return np.stack([map_coordinates(tex[...,k],co,order=1) for k in range(3)],-1)
def comp(shape,view,parts,d='cache',gloss=1.,ground=GROUND,out=None,raw=False):
    """parts: {partid: '#hex' | PIL image in pattern space}"""
    g=load(shape,view,d); A=np.zeros_like(g['D']); M=g['cov'][...,None]
    default=parts.get(1,'#808080'); gloss=gloss*(1 if shape in('puffer','wind') else .55)
    for i in range(1,9):
        mk=g['m'][...,i-1:i]
        if mk.max()<=0: continue
        t=parts.get(i,default)
        if isinstance(t,str): a=lin(t)
        else: a=sample(lin(np.asarray(t.convert('RGB'))),g['u'],g['v'])
        A+=mk*a
    A=np.where(M>1e-3,A/np.maximum(M,1e-3),0); M=np.minimum(M,1)
    # light on the cloth, evened out by 75 % so front and corners match
    g75=(g['fit']/g['fit'].mean())[...,None]**.75
    C=(g['S']*gloss+np.minimum(A,.84)*g['D'])/g75/g['fit'].mean()/g['tint']**.6*EXPO
    # partly covered edge pixels hold floor light too: unmix it
    F=g['floor']; C=np.where((M>.02)&(M<.985),(C-(1-M)*F*.72*EXPO)/np.maximum(M,.02),C); C=np.clip(C,0,4)
    if raw: return C,M,np.clip(F,0,1.05)
    L=C*M+(1-M)*F*lin(ground)
    im=Image.fromarray((np.clip(tone(L),0,1)*255+.5).astype('uint8'))
    if out: im=im.resize((out,out),Image.LANCZOS)
    return im
def _rs(a,n):
    return np.stack([np.asarray(Image.fromarray(a[...,k].astype(np.float32)).resize((n,n),Image.LANCZOS if n<a.shape[0] else Image.BICUBIC)) for k in range(a.shape[-1])],-1)
def stage(layers,size=(1000,1000),ground=GROUND,d='cache',light=1.):
    """several garments on one floor; layer = (shape, view, parts, cx, cy, scale[, rotation]) in canvas fractions of the height"""
    w,h=size; cv=np.ones((h,w,3),np.float32)*lin(ground) if isinstance(ground,str) else ground.astype(np.float32).copy()
    for sh,vw,p,cx,cy,s,*r in layers:
        C,M,F=comp(sh,vw,p,d=d,raw=True); n=int(h*s); C,M,F=_rs(C*M,n),np.clip(_rs(M,n),0,1),_rs(F,n); F=1-np.clip((1-F-.03)*1.04,0,1)
        if r and r[0]:
            rot=lambda a,fill:np.stack([np.asarray(Image.fromarray(a[...,k]).rotate(r[0],resample=Image.BICUBIC,fillcolor=fill)) for k in range(a.shape[-1])],-1); C,M,F=rot(C,0.),np.clip(rot(M,0.),0,1),rot(F,1.)
        x0,y0=int(cx*w-n/2),int(cy*h-n/2); X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(w,x0+n),min(h,y0+n)
        if X1<=X0 or Y1<=Y0: continue
        q=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0)); m=M[q]; t=cv[Y0:Y1,X0:X1]; cv[Y0:Y1,X0:X1]=C[q]*light+t*F[q]*(1-m)
    return Image.fromarray((np.clip(tone(cv),0,1)*255+.5).astype('uint8'))
