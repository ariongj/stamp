"""Original garment graphics, drawn in pattern space (1 unit = 25 cm, canvas covers [-2.3, 2.3]²)."""
import math, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
SPAN=4.6; N=1840; SS=2; W=N*SS; U=W/SPAN
FONTS=__file__.rsplit('/',1)[0]+'/fonts/'
def P(x,y): return ((x/SPAN+.5)*W,(.5-y/SPAN)*W)
def bz(p,n=60):
    out=[]
    for i in range(n+1):
        t=i/n;u=1-t; out.append(tuple(u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d for a,b,c,d in zip(*p)))
    return out
@functools.lru_cache(None)
def font(name,size): return ImageFont.truetype(f'{FONTS}{name}.ttf',size)
SLEEVE={'tee':bz([(1.12,1.14),(1.04,.92),(1.03,.66),(1.08,.42)])+[(1.3,-.2),(2.3,-.2),(2.3,1.6),(1.12,1.6)],
 'jersey':bz([(1.0,1.18),(.9,.98),(.9,.72),(.98,.54)])+[(1.2,-.1),(2.3,-.1),(2.3,1.6),(1.0,1.6)],
 'crew':bz([(1.06,1.12),(.98,.85),(.98,.5),(1.13,.20)])+[(1.32,-.3),(1.42,-1.9),(2.3,-1.9),(2.3,1.6),(1.06,1.6)]}
SLEEVE['polo']=SLEEVE['jersey']
for k in('hoodie','ziphood','track','wind','moto','sherpa','puffer'): SLEEVE[k]=SLEEVE['crew']
def hx(c,a=255):
    if isinstance(c,(tuple,list)): return tuple(c)
    return tuple(int(c[i:i+2],16) for i in(1,3,5))+(a,)
class Art:
    def __init__(s,base,shape='tee'):
        s.im=Image.new('RGBA',(W,W),hx(base)); s.d=ImageDraw.Draw(s.im,'RGBA'); s.shape=shape; s.base=base
    # --- primitives
    def poly(s,pts,c,mirror=False,a=255):
        s.d.polygon([P(*p) for p in pts],fill=hx(c,a))
        if mirror: s.d.polygon([P(-x,y) for x,y in pts],fill=hx(c,a))
        return s
    def rect(s,x0,y0,x1,y1,c,mirror=False,a=255): return s.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],c,mirror,a)
    def line(s,pts,w,c,mirror=False,a=255):
        for m in((1,-1) if mirror else (1,)): s.d.line([P(x*m,y) for x,y in pts],fill=hx(c,a),width=max(1,round(w*U)),joint='curve')
        return s
    def disc(s,x,y,r,c,mirror=False,a=255,w=0):
        for m in((1,-1) if mirror else (1,)):
            q=P(x*m,y); b=[q[0]-r*U,q[1]-r*U,q[0]+r*U,q[1]+r*U]
            if w: s.d.ellipse(b,outline=hx(c,a),width=max(1,round(w*U)))
            else: s.d.ellipse(b,fill=hx(c,a))
        return s
    # --- masks
    def mask(s,pts,mirror=True):
        m=Image.new('L',(W,W),0); d=ImageDraw.Draw(m); d.polygon([P(*p) for p in pts],fill=255)
        if mirror: d.polygon([P(-x,y) for x,y in pts],fill=255)
        return m
    def sleevemask(s): return s.mask(SLEEVE[s.shape])
    def into(s,m,fn):
        """draw with fn(self) but keep only what falls inside mask m"""
        old=s.im.copy(); fn(s); s.im=Image.composite(s.im,old,m); s.d=ImageDraw.Draw(s.im,'RGBA'); return s
    def sleeves(s,fn): 
        if isinstance(fn,str): c=fn; fn=lambda a:a.rect(-2.3,2.3,2.3,-2.3,c)
        return s.into(s.sleevemask(),fn)
    def body(s,fn): return s.into(ImageChops.invert(s.sleevemask()),fn)
    # --- patterns
    def vstripes(s,c,w,gap,x0=0,y0=-2.3,y1=2.3,a=255):
        x=x0
        while x<2.4: s.rect(x-w/2,y1,x+w/2,y0,c,x>1e-6,a); x+=w+gap
        return s
    def hoops(s,c,w,gap,top=1.6,bot=-2.2,a=255):
        y=top
        while y>bot: s.rect(-2.3,y,2.3,y-w,c,a=a); y-=w+gap
        return s
    def checker(s,x0,y0,x1,y1,n,c,c2=None,a=255):
        k=(x1-x0)/n; r=round(abs(y1-y0)/k)
        for i in range(n):
            for j in range(r):
                if (i+j)%2==0: s.rect(x0+i*k,y0-j*k,x0+(i+1)*k,y0-(j+1)*k,c,a=a)
                elif c2: s.rect(x0+i*k,y0-j*k,x0+(i+1)*k,y0-(j+1)*k,c2,a=a)
        return s
    def waves(s,c,n=16,amp=.08,w=.02,k=5,a=120,y0=1.4,y1=-1.7,ph=.7):
        for i in range(n):
            y=y0+(y1-y0)*i/(n-1); s.line([(x,y+amp*math.sin(x*k+i*ph)) for x in np.linspace(-2.3,2.3,160)],w,c,a=a)
        return s
    def shards(s,cols,seed=1,n=60,size=.5,a=200,x=2.2,y=(1.5,-1.7)):
        r=np.random.default_rng(seed)
        for _ in range(n):
            cx,cy=r.uniform(-x,x),r.uniform(y[1],y[0]); t=r.uniform(0,6.28); L=size*r.uniform(.4,1.2); q=[(cx+L*math.cos(t+o)*f,cy+L*math.sin(t+o)*f) for o,f in((0,1),(2.2,.6),(3.4,.8))]; s.poly(q,cols[r.integers(len(cols))],a=a)
        return s
    def camo(s,cols,seed=3,scale=9):
        r=np.random.default_rng(seed); lay=np.zeros((N//2,N//2))
        for o,wg in((scale,1),(scale*2,.5),(scale*4,.22)): lay+=wg*np.asarray(Image.fromarray((r.random((o,o))*255).astype('uint8')).resize((N//2,N//2),Image.BICUBIC),float)/255
        q=np.quantile(lay,np.linspace(0,1,len(cols)+1)[1:-1]); idx=np.digitize(lay,q); L=np.array([hx(c) for c in cols],'uint8')[idx]
        s.im=Image.fromarray(L,'RGBA').resize((W,W),Image.BICUBIC); s.d=ImageDraw.Draw(s.im,'RGBA'); return s
    def fade(s,c0,c1,y0=1.6,y1=-1.7,horizontal=False):
        t=np.linspace(2.3,-2.3,W); f=np.clip((y0-t)/(y0-y1),0,1)[:,None]; a=np.array(hx(c0),float); b=np.array(hx(c1),float); g=(a*(1-f)+b*f)
        arr=np.repeat(g[:,None,:],W,1).astype('uint8') if not horizontal else np.repeat(g[None,::-1,:],W,0).astype('uint8')
        s.im=Image.fromarray(arr,'RGBA'); s.d=ImageDraw.Draw(s.im,'RGBA'); return s
    def wash(s,amt=.10,seed=5,light=.0):
        """vintage pigment wash: soft clouds + fine grain"""
        r=np.random.default_rng(seed); a=np.asarray(s.im.convert('RGB').resize((N,N),Image.LANCZOS),np.float32)/255; n=np.zeros((N,N),np.float32)
        for o,w in((6,.5),(14,.3),(40,.25)): n+=w*(np.asarray(Image.fromarray((r.random((o,o))*255).astype('uint8')).resize((N,N),Image.BICUBIC),np.float32)/255-.5)
        n+=.35*(np.asarray(Image.fromarray((r.random((N//2,N//2))*255).astype('uint8')).resize((N,N),Image.BILINEAR),np.float32)/255-.5)
        a=np.clip(a*(1+amt*2*n[...,None])+amt*.35*n[...,None]+light,0,1); s.im=Image.fromarray((a*255).astype('uint8')).convert('RGBA').resize((W,W),Image.BILINEAR); s.d=ImageDraw.Draw(s.im,'RGBA'); return s
    def crackle(s,layer,amt=.35,seed=2):
        """worn print: knocks tiny specks out of an RGBA layer"""
        r=np.random.default_rng(seed); n=np.asarray(Image.fromarray((r.random((N//3,N//3))*255).astype('uint8')).resize(layer.size,Image.BICUBIC),np.float32)/255
        al=np.asarray(layer.getchannel('A'),np.float32)*np.where(n<amt*.55,np.clip(n/(amt*.55)*1.6-.7,0,1),1); layer.putalpha(Image.fromarray(al.astype('uint8'))); return layer
    # --- text
    def text(s,t,x,y,h,f='anton',c='#ffffff',track=0,rot=0,arch=0,outline=None,ow=.012,worn=0,sx=1,anchor='c',a=255):
        """cap height ≈ h units, centred at (x,y); arch>0 bends the baseline upwards (radius in units)"""
        px=round(h*U/.72); ft=font(f,px); pad=round(px*.6); widths=[ft.getlength(ch) for ch in t]; tr=track*px
        tw=sum(widths)+tr*(len(t)-1); L=Image.new('RGBA',(int(tw)+pad*2,int(px*1.7)+pad),(0,0,0,0)); d=ImageDraw.Draw(L)
        kw=dict(font=ft,fill=hx(c,a)); 
        if outline: kw.update(stroke_width=max(1,round(ow*U)),stroke_fill=hx(outline,a))
        X=pad; base=pad//2+px*1.15
        for ch,w in zip(t,widths): d.text((X,base),ch,anchor='ls',**kw); X+=w+tr
        if arch:
            R=arch*U; A=np.asarray(L); H,Wd=A.shape[:2]; cx=Wd/2; ang=(Wd/2)/R; outw=int(2*(R+H)*math.sin(min(ang,1.5)))+4; outh=int(H+R*(1-math.cos(min(ang,1.5))))+4
            yy,xx=np.mgrid[0:outh,0:outw]; dx=xx-outw/2; dy=(R+base)-yy; rr=np.hypot(dx,dy); th=np.arctan2(dx,dy); u=th*R+cx; v=(R+base)-rr
            from scipy.ndimage import map_coordinates
            L=Image.fromarray(np.stack([map_coordinates(A[...,k],[v,u],order=1,cval=0) for k in range(4)],-1).astype('uint8'),'RGBA')
        if sx!=1: L=L.resize((max(1,round(L.width*sx)),L.height),Image.LANCZOS)
        if worn: L=s.crackle(L,worn)
        bb=L.getbbox()
        if not bb: return s
        L=L.crop(bb)
        if rot: L=L.rotate(rot,expand=True,resample=Image.BICUBIC)
        q=P(x,y); ox={'c':L.width/2,'l':0,'r':L.width}[anchor]; s.im.alpha_composite(L,(round(q[0]-ox),round(q[1]-L.height/2))) ; s.d=ImageDraw.Draw(s.im,'RGBA'); return s
    def width(s,t,h,f='anton',track=0): px=round(h*U/.72); return (font(f,px).getlength(t)+track*px*(len(t)-1))/U
    def fit(s,t,x,y,w,hmax,f='anton',c='#ffffff',**k):
        h=hmax; ww=s.width(t,h,f,k.get('track',0)); h=min(hmax,h*w/ww); return s.text(t,x,y,h,f,c,**k)
    # --- emblems (all original)
    def crest(s,x,y,r,c1,c2,c3=None,kind=0):
        """generic club-style shield: chevron + star, no real badge"""
        c3=c3 or c2; sh=lambda k:[(x-r*k,y+r*k),(x+r*k,y+r*k),(x+r*k,y-r*.25*k)]+[(x+r*k*math.cos(t),y-r*.25*k-r*1.05*k*math.sin(t)) for t in np.linspace(0,math.pi,24)]+[(x-r*k,y-r*.25*k)]
        s.poly(sh(1),c2); s.poly(sh(.86),c1)
        if kind==0: s.poly([(x-r*.62,y+r*.05),(x,y+r*.55),(x+r*.62,y+r*.05),(x+r*.62,y-r*.22),(x,y+r*.28),(x-r*.62,y-r*.22)],c2); s.star(x,y-r*.52,r*.26,c3)
        elif kind==1: s.rect(x-r*.14,y+r*.8,x+r*.14,y-r*1.0,c2); s.star(x-r*.46,y+r*.35,r*.2,c3); s.star(x+r*.46,y+r*.35,r*.2,c3)
        else: s.disc(x,y-.1*r,r*.52,c2); s.star(x,y-.1*r,r*.36,c1)
        return s
    def star(s,x,y,r,c,n=5,k=.42): return s.poly([(x+(r if i%2==0 else r*k)*math.sin(i*math.pi/n),y+(r if i%2==0 else r*k)*math.cos(i*math.pi/n)) for i in range(2*n)],c)
    def mark(s,x,y,r,c,bg=None):
        """neutral house mark: a ring with a bar"""
        s.disc(x,y,r,c,w=r*.3); s.rect(x-r*.62,y+r*.14,x+r*.62,y-r*.14,c); return s
    def ball(s,x,y,r,c,bg):
        s.disc(x,y,r,c); 
        def pent(cx,cy,k,ro): return [(cx+k*math.sin(ro+i*2*math.pi/5),cy+k*math.cos(ro+i*2*math.pi/5)) for i in range(5)]
        s.poly(pent(x,y,r*.34,0),bg)
        for i in range(5):
            t=i*2*math.pi/5; q=[(x+r*a*math.sin(t+o),y+r*a*math.cos(t+o)) for a,o in((.98,-.30),(.80,-.20),(.70,0),(.80,.20),(.98,.30))]; s.poly(q,bg); s.line([(x+r*.34*math.sin(t),y+r*.34*math.cos(t)),(x+r*.72*math.sin(t),y+r*.72*math.cos(t))],r*.035,bg)
            u=t+math.pi/5; s.line([(x+r*.80*math.sin(t+.20),y+r*.80*math.cos(t+.20)),(x+r*.62*math.sin(u),y+r*.62*math.cos(u)),(x+r*.80*math.sin(u+math.pi/5-.20),y+r*.80*math.cos(u+math.pi/5-.20))],r*.035,bg)
        return s
    def globe(s,x,y,r,c,w=.014):
        s.disc(x,y,r,c,w=w*1.6)
        for k in(.35,.72): s.line([(x+r*k*math.cos(t),y+r*math.sin(t)) for t in np.linspace(0,2*math.pi,80)],w,c)
        s.line([(x,y-r),(x,y+r)],w,c)
        for k in(-.6,-.3,0,.3,.6): h=math.sqrt(1-k*k)*r; s.line([(x+h*math.cos(t),y+r*k+h*.12*math.sin(t)) for t in np.linspace(math.pi,2*math.pi,40)],w,c)
        return s
    def sun(s,x,y,r,c0,c1,bars=6):
        m=Image.new('L',(W,W),0); d=ImageDraw.Draw(m); q=P(x,y); d.ellipse([q[0]-r*U,q[1]-r*U,q[0]+r*U,q[1]+r*U],fill=255)
        for i in range(bars): yy=y-r*.05-r*.95*i/bars; a=P(x-r,yy); b=P(x+r,yy-r*.02*(i+1.4)); d.rectangle([a[0],a[1],b[0],b[1]],fill=0)
        g=Art(c0,s.shape); g.fade(c0,c1,y+r,y-r); s.im=Image.composite(g.im,s.im,m); s.d=ImageDraw.Draw(s.im,'RGBA'); return s
    def flower(s,x,y,r,c,c2,n=8):
        for i in range(n):
            t=i*2*math.pi/n; s.poly([(x+r*(.62*math.sin(t)+.36*math.sin(u)*math.cos(t)+.40*math.cos(u)*math.sin(t)),y+r*(.62*math.cos(t)-.36*math.sin(u)*math.sin(t)*1+.40*math.cos(u)*math.cos(t))) for u in np.linspace(0,2*math.pi,26)],c)
        return s.disc(x,y,r*.34,c2)
    def bolt(s,x,y,h,c): return s.poly([(x+h*a,y+h*b) for a,b in((.08,.5),(-.24,-.06),(-.03,-.06),(-.10,-.5),(.26,.10),(.04,.10),(.22,.5))],c)
    def done(s): return s.im.convert('RGB').resize((N,N),Image.LANCZOS)
