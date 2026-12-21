"""Garment shapes. Each builder(view) → scene objects; `bump(shape,view)` paints seams / ribs in pattern space."""
from sim import *
from PIL import Image, ImageDraw, ImageFilter
R=2300
def px(p): return ((p[0]/SPAN+.5)*R,(.5-p[1]/SPAN)*R)
H=.036
FOLD={'tee':.13,'jersey':.13,'polo':.13,'wind':.12,'puffer':.05,'sherpa':0,'moto':.10}
def neck(nw,top,d): return ('c',[(0,top-d),(nw*.55,top-d),(nw*.95,top-d*.55),(nw,top)],'n')
# ---- half outlines -------------------------------------------------
def tee(d):   return closed([neck(.42,1.32,d),('l',[(.42,1.32),(1.12,1.14)],'s'),('c',[(1.12,1.14),(1.36,1.04),(1.62,.74),(1.88,.36)],'s'),('l',[(1.88,.36),(1.42,.06)],'o'),('c',[(1.42,.06),(1.3,.22),(1.2,.34),(1.08,.42)],'s'),('c',[(1.08,.42),(1.05,0),(1.05,-.9),(1.07,-1.70)],'s'),('l',[(1.07,-1.70),(0,-1.72)],'o')],H)
def jersey(d):return closed([neck(.37,1.36,d),('l',[(.37,1.36),(1.0,1.18)],'s'),('c',[(1.0,1.18),(1.2,1.1),(1.46,.86),(1.70,.52)],'s'),('l',[(1.70,.52),(1.30,.22)],'o'),('c',[(1.30,.22),(1.2,.34),(1.1,.46),(.98,.54)],'s'),('c',[(.98,.54),(.93,0),(.94,-.8),(.99,-1.56)],'s'),('c',[(.99,-1.56),(.66,-1.62),(.33,-1.64),(0,-1.64)],'o')],H)
SO=[(1.06,1.12),(1.50,1.04),(1.92,.2),(2.14,-1.06)]; SI=[(1.74,-1.20),(1.60,-.6),(1.46,-.15),(1.13,.20)]
CUFF=[(2.14,-1.06),(1.74,-1.20),(1.695,-1.005),(2.106,-.863)]; ARM=[(1.06,1.12),(.98,.85),(.98,.5),(1.13,.20)]
def crew(d,hem=1.62,w=1.08): return closed([neck(.38,1.3,d),('l',[(.38,1.3),SO[0]],'s'),('c',SO,'s'),('l',[SO[3],SI[0]],'o'),('c',SI,'s'),('c',[SI[3],(w+.05,-.2),(w+.06,-.9),(w-.02,-hem)],'s'),('l',[(w-.02,-hem),(0,-hem-.02)],'o')],H)
def jacket(top,hem=1.60,w=1.1,sx=0,o='o'): # stand collar included in the panels; `top` = collar edge at the centre
    return closed([('c',[(0,top),(.18,top),(.34,top+.03),(.40,1.60)],'n'),('l',[(.40,1.60),(.44,1.30)],'s'),('l',[(.44,1.30),(SO[0][0]+sx,SO[0][1])],'s'),('c',[(x+sx,y) for x,y in SO],'s'),('l',[(SO[3][0]+sx,SO[3][1]),(SI[0][0]+sx,SI[0][1])],o),('c',[(x+sx,y) for x,y in SI],'s'),('c',[(SI[3][0]+sx,SI[3][1]),(w+.05,-.2),(w+.05,-.9),(w-.02,-hem)],'s'),('l',[(w-.02,-hem),(0,-hem-.02)],o)],H)
def pants(d,ank=1.78,wide=0,crotch=.52): return closed([('c',[(0,1.72-d),(.25,1.72-d),(.5,1.70-d*.5),(.68,1.70)],'n'),('c',[(.68,1.70),(.82,1.2),(.96,.6),(.96,.1)],'s'),('c',[(.96,.1),(.96,-.6),(.86+wide,-1.2),(.80+wide,-ank)],'s'),('l',[(.80+wide,-ank),(.36-wide*.4,-ank)],'o'),('c',[(.36-wide*.4,-ank),(.30-wide*.3,-.9),(.18,-.1),(0,crotch)],'s')],H)
def shorts(d): return closed([('c',[(0,1.05-d),(.25,1.05-d),(.5,1.03-d*.5),(.80,1.03)],'n'),('c',[(.80,1.03),(1.0,.5),(1.2,-.2),(1.32,-.92)],'s'),('l',[(1.32,-.92),(.22,-1.06)],'o'),('c',[(.22,-1.06),(.16,-.7),(.08,-.45),(0,-.2)],'s')],H)
def hood_ring(): return closed([('c',[(0,2.02),(.38,2.02),(.62,1.78),(.60,1.42)],'s'),('c',[(.60,1.42),(.58,1.28),(.52,1.18),(.46,1.12)],'s'),('c',[(.46,1.12),(.34,.98),(.16,.92),(.035,.90)],'o'),('c',[(.035,.90),(.22,1.05),(.34,1.25),(.34,1.45)],'n'),('c',[(.34,1.45),(.34,1.68),(.2,1.80),(0,1.80)],'n')],H)
def hood_back(low): return closed([('c',[(0,2.02),(.38,2.02),(.62,1.78),(.60,1.42)],'s'),('c',[(.60,1.42),(.58,1.28),(.52,1.18),(.46,1.12)],'s'),('c',[(.46,1.12),(.34,low+.06),(.16,low),(0,low)],'o')],H)
# ---- builders ------------------------------------------------------
def sleeve_quilt(sx=0):
    L=[]; o=bez(*SO,60)+[SO[3]]; n=bez(*SI,60)+[SI[3]]
    for k in range(1,7):
        t=k/7.2; a=o[int(60*(.12+.88*t))]; b=n[int(60*(1-t))]; a=(a[0]+sx,a[1]); b=(b[0]+sx,b[1]); L+=[(a,b),((-a[0],a[1]),(-b[0],b[1]))]
    return L
def build(shape,view):
    reset(); fl=floor(); fr=view=='front'
    A,B=(1,2) if fr else (2,1)          # part ids: 1 outside front, 2 outside back / inside
    def two(f,b,**k):
        k.setdefault('dome',.026 if shape in('tee','jersey','polo') else .034)
        return garment('body',f if fr else b,b if fr else f,H,ids=(A,B),**k)
    P=dict(pressure=1.0,grow=.012,bend=.2); objs=[]
    if shape in('tee',): g=two(tee(.36),tee(.08)); simulate(g,**P)
    elif shape in('jersey','polo'): g=two(jersey(.34 if shape=='jersey' else .30),jersey(.07)); simulate(g,pressure=.9,grow=.010,bend=.2)
    elif shape in('crew','hoodie','ziphood'): g=two(crew(.30),crew(.07)); simulate(g,pressure=2.6,grow=.026,bend=.5,mass=.35)
    elif shape in('track','wind','moto','sherpa'):
        g=two(jacket(1.50),jacket(1.62)); simulate(g,**{'track':dict(pressure=2.0,grow=.022,bend=.25),'wind':dict(pressure=2.2,grow=.04,bend=.06),'moto':dict(pressure=2.6,grow=.024,bend=.7,mass=.4),'sherpa':dict(pressure=3.2,grow=.04,bend=.8,mass=.4)}[shape])
    elif shape=='puffer':
        rows=[1.0,.62,.24,-.14,-.52,-.90,-1.28,-1.66]; q=[((-1.4,y),(1.4,y)) for y in rows]+sleeve_quilt(.08)+[((-.42,1.30),(.42,1.30))]
        g=two(jacket(1.50,1.92,1.22,.08,'s'),jacket(1.62,1.92,1.22,.08,'s'),quilt=q,dome=.09); simulate(g,pressure=8,grow=.07,bend=.05,mass=.3)
    elif shape in('pants','cargo'): g=two(pants(.09,wide=.10 if shape=='cargo' else 0),pants(.0,wide=.10 if shape=='cargo' else 0)); simulate(g,**({'pressure':1.8,'grow':.035,'bend':.2}))
    elif shape=='shorts': g=two(shorts(.09),shorts(.0)); simulate(g,pressure=1.7,grow=.035,bend=.12)
    finish(g,.05 if shape=='sherpa' else .014,sub=2 if shape=='sherpa' else 1); sk=Skin(g); objs.append(g)
    zt=max(v.co.z for v in g.data.vertices)
    if shape in('hoodie','ziphood'):
        f=hood_ring() if fr else hood_back(1.0); h=garment('hood',f,hood_back(1.02),H,ids=(4,5)); simulate(h,pressure=2.6,grow=.05,bend=.35,mass=.35)
        zb=np.mean([sk(x,1.06)[2] for x in(-.3,0,.3)])
        for v in h.data.vertices:
            t=min(1,max(0,(1.45-v.co.y)/.45)); v.co.z+=zb*t*.92+.02
        finish(h,.03); objs.append(h)
    if shape in('hoodie','crew','ziphood','tee') : pass
    if fr and shape=='hoodie':
        objs.append(patch('pocket',[(-.66,-1.42),(-.66,-.98),(-.42,-.54),(.42,-.54),(.66,-.98),(.66,-1.42)],sk,.012,3,puff=.035))
        for s in(-1,1):
            pts=[sk(s*(.13+.02*math.sin(i*1.1+s)+.018*i*.4),1.0-i*.1,.045) for i in range(0,10+(s>0))]
            objs.append(tube('cord',pts,.021,7)); e=pts[-1]; objs.append(tube('tip',[Vector(pts[-2]).lerp(e,.55),e,e+(e-Vector(pts[-2]))*.35],.026,8))
    ztop={'track':1.485,'wind':1.485,'moto':1.485,'sherpa':1.47,'puffer':1.485,'ziphood':.93}.get(shape)
    if fr and ztop:
        zl=-1.60 if shape!='puffer' else -1.90
        objs.append(patch('zip',[(-.045,zl),(-.045,ztop),(.045,ztop),(.045,zl)],sk,{'puffer':.03,'sherpa':.085}.get(shape,.016),6,h=.03,thick=.02))
        y0=ztop-.10; e=.06 if shape=='sherpa' else 0; a=sk(0,y0,.05+e); objs.append(tube('pull',[a,sk(0,y0-.05,.058+e),sk(0,y0-.16,.05+e)],.026,8))
        if shape=='ziphood':
            for s in(-1,1): objs.append(patch('pocket',[(s*x,y) for x,y in[(.09,-1.42),(.09,-.54),(.42,-.54),(.68,-.98),(.68,-1.42)]][::s],sk,.012,3,puff=.03))
    if fr and shape=='polo':
        objs.append(patch('placket',[(-.075,1.05),(.075,1.05),(.075,.52),(-.075,.52)],sk,.012,3,h=.03))
        for y in(.94,.76,.59):
            c=sk(0,y,.036); bpy.ops.mesh.primitive_cylinder_add(radius=.024,depth=.014,location=c,vertices=24); o=bpy.context.object; at=o.data.attributes.new('part','FLOAT','FACE'); at.data.foreach_set('value',[8.]*len(o.data.polygons)); objs.append(o)
    if shape=='polo':   # collar leaves
        nk=.37
        if fr:
            for s in(-1,1): objs.append(patch('collar',[(s*x,y) for x,y in[(.02,1.04),(.20,1.12),(.32,1.24),(.36,1.40),(.48,1.36),(.56,1.18),(.42,.90),(.25,.80)]][::s],sk,.022,4,puff=.03,thick=.022))
        else: objs.append(patch('collar',[(-.40,1.40),(-.2,1.37),(0,1.365),(.2,1.37),(.40,1.40),(.52,1.30),(.30,1.17),(0,1.13),(-.30,1.17),(-.52,1.30)],sk,.022,4,puff=.03,thick=.022))
    if fr and shape in('pants','cargo','shorts'):
        y=1.56 if shape!='shorts' else .89
        for s in(-1,1):
            pts=[sk(s*(.05+.03*i*.35),y-i*.07,.03) for i in range(0,7+(s<0))]; objs.append(tube('cord',pts,.018,7)); e=pts[-1]; objs.append(tube('tip',[Vector(pts[-2]).lerp(e,.5),e,e+(e-Vector(pts[-2]))*.4],.022,8))
    if shape=='cargo':
        for s in(-1,1):
            objs.append(patch('cpocket',[(s*x,y) for x,y in[(.50,.02),(.90,.02),(.90,-.55),(.50,-.55)]][::s],sk,.014,3,puff=.045)); objs.append(patch('flap',[(s*x,y) for x,y in[(.48,.08),(.905,.08),(.905,-.10),(.48,-.10)]][::s],sk,.066,3,puff=.01))
    if fr and shape in('moto','track','wind','sherpa'):
        pass
    return objs
# ---- bump (seams, ribs, stitches) in pattern space, 0.5 = neutral ---
def bump(shape,view):
    im=Image.new('L',(R,R),128); d=ImageDraw.Draw(im); fr=view=='front'
    X=(np.arange(R)+.5)/R*SPAN-SPAN/2; X,Y=np.meshgrid(X,-X); rib=np.zeros((R,R),np.float32)
    def curve(pts,w,v): d.line([px(p) for p in pts],fill=v,width=w,joint='curve')
    def both(pts,w,v): curve(pts,w,v); curve([(-x,y) for x,y in pts],w,v)
    def seam(pts,st=True):
        both(pts,4,92)
        if st:
            q=np.array(pts); t=np.gradient(q,axis=0); n=np.stack([-t[:,1],t[:,0]],1); n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
            for o in(.022,): 
                p=q+n*o
                for i in range(0,len(p)-1,2): both([tuple(p[i]),tuple(p[i+1])],3,112)
    def bz(p,n=90): return bez(*p,n)+[p[3]]
    def region(poly): 
        m=Image.new('L',(R,R),0); ImageDraw.Draw(m).polygon([px(p) for p in poly],fill=255); ImageDraw.Draw(m).polygon([px((-x,y)) for x,y in poly],fill=255); return np.asarray(m,np.float32)/255
    def neckrib(nw,top,dep,w):
        c=bz([(0,top-dep),(nw*.55,top-dep),(nw*.95,top-dep*.55),(nw,top)]); o=bz([(0,top-dep-w),(nw*.6,top-dep-w),(nw*1.0+w*.6,top-dep*.55-w*.4),(nw+w,top-w*.2)])
        m=region(c+o[::-1]); a=np.arctan2(X,(Y-(top+.15))); nonlocal rib; rib=rib+m*np.sin(a*150)*.35; seam(o)
    def ribx(poly,k=300,ang=0): nonlocal rib; m=region(poly); rib=rib+m*np.sin((np.abs(X)*math.cos(ang)+Y*math.sin(ang))*k)*.45
    if shape in('tee','jersey','polo'):
        if shape!='polo': neckrib(.42 if shape=='tee' else .37,1.32 if shape=='tee' else 1.36,(.36 if shape=='tee' else .34) if fr else (.08 if shape=='tee' else .07),.085 if shape=='tee' else .06)
        if shape=='tee': seam(bz([(1.12,1.14),(1.04,.92),(1.03,.66),(1.08,.42)])); seam([(1.80-.0,.30+.0+.05),(1.38,.05+.08)] if 0 else [(1.83,.43),(1.37,.13)]); curve([(-1.2,-1.62),(1.2,-1.62)],4,100); curve([(-1.2,-1.605),(1.2,-1.605)],3,108)
        else: seam(bz([(1.0,1.18),(.9,.98),(.9,.72),(.98,.54)])); seam([(1.66,.58),(1.25,.27)]); both([(x,-1.55+.0-(.06*(1-(x/.99)**2))) for x in np.linspace(0,1,40)],5,80)
        if shape=='polo': ribx([(1.70,.52),(1.30,.22),(1.24,.30),(1.65,.61)],260,2.5)
        if shape=='jersey': rib+=((np.sin(X*230)*np.sin(Y*230))>.55)*-.35
    if shape in('crew','hoodie','ziphood'):
        if shape=='crew': neckrib(.38,1.3,.30 if fr else .07,.085)
        seam(bz(ARM)); ribx([(0,-1.66),(1.3,-1.66),(1.3,-1.42),(0,-1.42)],290); both([(0,-1.42),(1.3,-1.42)],7,75); ribx(CUFF,290,.337); both(CUFF[2:],7,75)
    if shape in('track','moto','sherpa','wind','puffer'):
        if shape!='puffer': seam(bz(ARM))
        both([(0,1.22 if fr else 1.32),(.2,1.23 if fr else 1.31),(.44,1.30)],6,70)
        if shape in('track','moto'):
            ribx([(0,-1.64),(1.3,-1.64),(1.3,-1.44),(0,-1.44)],290); both([(0,-1.44),(1.3,-1.44)],7,75); ribx(CUFF,290,.337); both(CUFF[2:],7,75)
            ribx([(0,1.25),(.46,1.31),(.42,1.63),(0,1.63)],290)
        elif shape!='puffer': both([(0,-1.52),(1.3,-1.52)],4,90); both([(1.72,-1.10),(2.125,-.96)],4,90)
        if fr and shape in('track','sherpa','wind'): seam([(.64,-.56),(.84,-1.14)])
        if fr and shape=='moto': seam([(.60,-.72),(.80,-1.22)])
        if shape=='wind': seam([(x,.46+.08*x) for x in np.linspace(0,1.03,40)])
        if shape=='moto': both([(0,.56),(1.02,.56)],5,85); both([(0,-.02),(1.12,-.02)],5,85)
    if shape in('pants','cargo','shorts'):
        T=1.70 if shape!='shorts' else 1.03
        W=region([(0,T+.04),(1,T+.04),(1,T-.19),(0,T-.19)]); rib+=W*(np.sin(X*170)*.55+np.sin(X*61+1)*.3); both([(0,T-.19),(1.1,T-.19)],7,60)
        if shape!='shorts': both([(.02,.52),(.0,.9),(0,1.5)],6,65)
        else: both([(0,-.2),(0,.84)],6,65)
        if shape=='pants': ribx([(.80,-1.78),(.36,-1.78),(.345,-1.60),(.815,-1.60)],290); both([(.345,-1.60),(.83,-1.60)],8,60)
        elif shape=='cargo': both([(.28,-1.68),(.95,-1.68)],5,75)
        else: both([(.2,-.98),(1.36,-.84)],5,75)
        if fr: seam(bz([(.52,T-.19),(.62,T-.45),(.78,T-.62),(.92,T-.72)]) if shape!='shorts' else bz([(.6,T-.19),(.7,T-.4),(.9,T-.6),(1.08,T-.72)]))
    im=im.filter(ImageFilter.GaussianBlur(1.3)); a=(np.asarray(im,np.float32)/255-.5)+rib*.22
    from scipy.ndimage import gaussian_filter
    rg=np.random.default_rng(sum(map(ord,shape+view))); q=gaussian_filter(rg.normal(size=(460,460)),(5,17)); q/=q.std(); ang=.5
    from scipy.ndimage import rotate
    wt=1/(1+np.exp(-np.linspace(-1,1,460)[None,:]*9)); q=rotate(q,24,reshape=False,mode='reflect')*wt+rotate(np.roll(q,140,0),-20,reshape=False,mode='reflect')*(1-wt); q=gaussian_filter(q,(1.5,2.5))
    a=a+np.asarray(Image.fromarray(q.astype(np.float32)).resize((R,R),Image.BICUBIC))*FOLD.get(shape,.10)
    if shape in('hoodie','crew','ziphood','sherpa'):
        rng=np.random.default_rng(1); n=np.asarray(Image.fromarray((rng.random((R//2,R//2))*255).astype('uint8')).resize((R,R),Image.BICUBIC),np.float32)/255-.5
        a=a+n*(.10 if shape!='sherpa' else .25)
    return a+.5
