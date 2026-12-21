"""The demo catalogue: every product with its shop data and its (original) design.  python catalogue.py → products.json"""
import json, sys
from kit import *
ITEMS=[]
def add(id,name,line,cat,price,shots,sale=None,stock=None,age=30,aud='m',tags='',colors='',sizes='S M L XL XXL',best=False,new=False,quote=False,tone=None):
    ITEMS.append(dict(id=id,name=name,line=line,cat=cat,price=price,sale=sale,stock=stock,age=age,aud=aud,tags=tags.split(),colors=colors.split(),sizes=sizes.split(),best=best,new=new,quote=quote,tone=tone,shots=shots))
one=lambda shape,view,p:('one',shape,view,p)
pair=lambda *l:('pair',l)
both=lambda shape,mk,**k:lambda:[one(shape,v,parts(mk(v),mk(v),**k)[v]) for v in('front','back')]
# ------------------------------------------------------------------ builders
def fleece(c,shape='hoodie',cord=WHITE,rib=None,mark=WHITE,back=None,front=None,wash=.05,zipc=None):
    def mk(v):
        a=plain(c,shape,wash=wash); 
        if front and v=='front': front(a)
        elif back and v=='back': back(a)
        elif v=='front' and mark: a.mark(.52,.62,.075,mark)
        return ribs(a,rib) if rib else a
    return lambda:[one(shape,v,parts(mk(v),mk(v),base=c,hood=c,cord=cord,zipc=zipc and zipper(*zipc))[v]) for v in('front','back')]
def colours(shape,cs,front=None,cord=None):
    """one front view per colour"""
    def go():
        out=[]
        for c,ink in cs:
            a=plain(c,shape,wash=.05); (front or (lambda a,i:a.mark(.52,.62,.075,i)))(a,ink)
            if shape in('tee','jersey'): neckband(a,c)
            out.append(one(shape,'front',parts(a,base=c,hood=c,cord=cord or ink)['front']))
        c,ink=cs[0]; b=plain(c,shape,wash=.05); b.mark(0,.98,.055,ink); out.insert(1,one(shape,'back',parts(back=b,base=c,hood=c)['back'])); return out
    go.at=[0]+list(range(2,len(cs)+1)); return go
def tracktop(c,yoke,t,shape='track',zipc=('#151517','#a0a0a3'),band=None,back=None,ink=None):
    def mk(v):
        a=Art(c,shape)
        if yoke: a.body(lambda s:s.poly([(-1.3,1.7),(1.3,1.7),(1.3,.72),(0,.50),(-1.3,.72)],yoke)); 
        if t: tape(a,t,.115)
        if band: a.body(lambda s:s.rect(-1.3,.30,1.3,.14,band).rect(-1.3,.10,1.3,.06,band))
        ribs(a,yoke or c,yoke or c)
        i=ink or t or WHITE
        if v=='front': a.crest(.56,.80,.115,yoke or c,i,None,0); a.mark(-.56,.80,.07,i)
        elif back: a.fit(back,0,.86,1.5,.20,'archivo-black',i,arch=2.2)
        return a
    return mk,zipc,c
def track(*a,**k):
    mk,z,c=tracktop(*a,**k); return lambda:[one('track',v,parts(mk(v),mk(v),base=c,zipc=zipper(*z))[v]) for v in('front','back')]
def bottoms(c,t=None,shape='pants',mark=None,rib=None):
    a=Art(c,shape if shape in SLEEVE else 'crew'); 
    if t: a.line(bz([(.70,1.6),(.86,1.1),(.90,.5),(.88,-.1)])+bz([(.88,-.1),(.88,-.7),(.80,-1.2),(.72,-1.78)]),.10,t,True)
    a.mark(-.55 if shape!='shorts' else -.82,.95 if shape!='shorts' else -.62,.055 if shape!='shorts' else .07,mark or t or WHITE); return a
def suit(top,c2,t2=None,z=None,extra=True):
    mk,zc,c=top
    def go():
        T=parts(mk('front'),mk('back'),base=c,zipc=zipper(*zc)); B=parts(bottoms(c2,t2),base=c2,cord=t2 or WHITE)['front']
        return [pair(('pants','front',B),('track','front',T['front'])),one('track','front',T['front'])]+([one('track','back',T['back'])] if extra else [])
    return go
def fleeceset(c,ink):
    def go():
        a=plain(c,'hoodie',wash=.05); a.mark(.52,.62,.075,ink); H=parts(a,base=c,hood=c,cord=ink)['front']; b=plain(c,wash=.05); b.mark(-.55,.95,.055,ink); B=parts(b,base=c,cord=ink)['front']
        return [pair(('pants','front',B),('hoodie','front',H)),one('hoodie','front',H),one('pants','front',B)]
    return go
def summerset(shape,topc,ink,botc,art=None,cinv=None):
    def go():
        a=Art(topc,shape); 
        if art: art(a)
        neckband(a,ink) if shape!='polo' else None; sleevehem(a,ink,.08); a.mark(-.5,.72,.07,ink); T=parts(a,base=topc,collar=cinv or ink,pocket=topc)['front']; B=parts(bottoms(botc,shape='shorts',mark=topc if botc!=topc else ink),base=botc,cord=topc if botc!=topc else ink)['front']
        return [pair(('shorts','front',B),(shape,'front',T)),one(shape,'front',T),one('shorts','front',B)]
    return go
def single_bottom(shape,cs):
    go=lambda:[one(shape,'front',parts(bottoms(c,shape=shape,mark=i),base=c,cord=i)['front']) for c,i in cs]
    go.at=list(range(len(cs))) if len(cs)>1 else None; return go
def puff(c,ink=WHITE,yoke=None,z=('#151517','#a0a0a3')):
    def mk(v):
        a=Art(c,'puffer')
        if yoke: a.rect(-2.3,2.3,2.3,.62,yoke)
        if v=='front': a.mark(.56,.44 if not yoke else .81,.07,ink)
        else: a.mark(0,.81,.07,ink)
        return a
    return lambda:[one('puffer',v,parts(mk(v),mk(v),base=c,zipc=zipper(*z))[v]) for v in('front','back')]
def sherpa(c,ink,panel=None):
    def mk(v):
        a=Art(c,'sherpa')
        if panel: a.body(lambda s:s.rect(-1.3,1.7,1.3,.72,panel))
        if v=='front': a.rect(.36,.60,.82,.34,ink); a.mark(.59,.47,.075,panel or c)
        return a
    return lambda:[one('sherpa',v,parts(mk(v),mk(v),base=c,zipc=zipper(shade(c,-.75) if sum(hx(c)[:3])>200 else '#1a1a1c','#b0b0b2'))[v]) for v in('front','back')]
def wind(c,f,z=('#151517','#c0c0c2'),hoodc=None):
    def mk(v): a=Art(c,'wind'); f(a,v); return a
    return lambda:[one('wind',v,parts(mk(v),mk(v),base=c,zipc=zipper(*z))[v]) for v in('front','back')]
def race(*a,**k):
    z=k.pop('z',('#151517','#a0a0a3')); return lambda:[one('moto',v,parts(racing(*a,view=v,**k),racing(*a,view=v,**k),base=a[0],zipc=zipper(*z))[v]) for v in('front','back')]
def shirt(c,trim,pat=None,num='10',**k):
    name=k.pop('name',None)
    def view(v,n,nm):
        a=kit(c,trim,pat,v,num=n if v=='back' else None,name=nm if v=='back' else None,**k); return one('jersey',v,parts(a,a,base=c)[v])
    go=lambda:[view(v,num,name) for v in('front','back')]
    go.blank=lambda:view('back',None,None)                       # unprinted back for the live name & number preview
    go.print={'ink':k.get('ink') or trim,**({'line':k['line']} if k.get('line') else {})}
    return go
def teeart(c,f,b=None,wash=.08,neck=None,flip=False):
    def mk(v):
        a=Art(c,'tee'); 
        if wash: a.wash(wash)
        if v=='front': f(a)
        elif b: b(a)
        else: a.mark(0,1.02,.05,WHITE if sum(hx(c)[:3])<420 else INK)
        return neckband(a,neck,v) if neck else a
    return lambda:[one('tee',v,parts(mk(v),mk(v),base=c)[v]) for v in(('back','front') if flip else ('front','back'))]
def polo(c,col,f=None,ink=None,b=None,buttons='#d9d5ca',placket=None):
    def mk(v):
        a=Art(c,'polo'); 
        if f: f(a,v)
        sleevehem(a,col,.07); 
        if v=='front' : a.mark(.50,.70,.065,ink or col)
        elif b: b(a)
        return a
    return lambda:[one('polo',v,parts(mk(v),mk(v),base=c,collar=col,metal=buttons,pocket=placket)[v]) for v in('front','back')]
B=lambda f:(lambda a,v:a.body(lambda s:f(s)))   # pattern on the body only
F=lambda f:(lambda a,v:f(a))                    # pattern everywhere
def crewgfx(c,f=None,b=None,**k): return fleece(c,'crew',front=f,back=b,mark=None if f else k.pop('mark',WHITE),**k)

# ================================================================== tracksuits & sets
S6='XS S M L XL XXL'
add(101,'Core Tracksuit — Black','Core','trenerka',45,suit(tracktop(BLACK,None,WHITE),BLACK,WHITE),age=150,aud='mf',colors='black',sizes=S6,best=True)
add(102,'Core Tracksuit — Stone','Core','trenerka',45,suit(tracktop(STONE,None,CREAM),STONE,CREAM),age=120,aud='mf',colors='sand',sizes=S6)
add(103,'Terrace Tracksuit — Navy','Terrace','trenerka',55,suit(tracktop(CREAM,NAVY,None,ink=GOLD,band=NAVY),NAVY,CREAM),age=6,tags='retro',colors='navy cream',new=True)
add(104,'Terrace Tracksuit — Burgundy','Terrace','trenerka',55,suit(tracktop(BURG,None,GOLD,back='TERRACE'),BURG,GOLD),age=7,tags='retro',colors='burgundy',new=True)
add(105,'Terrace Tracksuit — Forest','Terrace','trenerka',55,suit(tracktop(FOREST,CREAM,None,ink=FOREST),FOREST,CREAM),age=40,tags='retro',colors='green cream')
add(106,'Circuit Tracksuit — Graphite','Circuit','trenerka',60,suit(tracktop('#3a3c40',ORANGE,None,ink=WHITE),'#3a3c40',ORANGE),sale=48,age=95,tags='racing',colors='grey orange')
add(107,'Core Fleece Set — Heather','Core','trenerka',60,fleeceset(HEATHER,WHITE),sale=50,age=70,aud='mf',colors='grey',sizes=S6)
add(108,'Core Fleece Set — Black','Core','trenerka',60,fleeceset(BLACK,WHITE),age=72,aud='mf',colors='black',sizes=S6)
add(109,'Summer Set — White / Green','Terrace','trenerka',42,summerset('tee',WHITE,FOREST,FOREST,lambda a:a.text('TERRACE CLUB',0,.40,.13,'graduate',FOREST,arch=1.6)),sale=35,age=180,colors='white green',sizes='S M L XL')
add(110,'Polo Set — Cream','Studio','trenerka',48,summerset('polo',CREAM,BROWN,CREAM,lambda a:a.rect(-1.3,.30,1.3,.18,BROWN).rect(-1.3,.12,1.3,.08,BROWN)),age=160,colors='cream brown',sizes='M L XL')
add(111,'Cargo Pants — Olive','Core','trenerka',36,single_bottom('cargo',[(OLIVE,CREAM),(BLACK,WHITE)]),age=55,aud='mf',colors='olive black')
add(112,'Cargo Pants — Sand','Core','trenerka',36,single_bottom('cargo',[(SAND,INK)]),age=54,aud='mf',colors='sand',stock=0)
add(113,'Core Joggers — Heather','Core','trenerka',30,single_bottom('pants',[(HEATHER,WHITE),(NAVY,WHITE)]),sale=24,age=110,aud='mf',colors='grey navy',sizes=S6)
add(114,'Mesh Shorts — Royal','Matchday','trenerka',18,single_bottom('shorts',[(ROYAL,WHITE)]),age=200,tags='futboll',colors='blue')
add(115,'Mesh Shorts — Black','Matchday','trenerka',18,single_bottom('shorts',[(BLACK,WHITE)]),age=200,tags='futboll',colors='black')
# ================================================================== jackets
add(201,'Circuit Racing Jacket — Black','Circuit','jakne',75,race(BLACK,BLACK,RED),age=90,tags='racing retro',colors='black red',best=True)
add(202,'Circuit Racing Jacket — Navy','Circuit','jakne',75,race(NAVY,NAVY,YELLOW,num='27',ink=WHITE),age=88,tags='racing retro',colors='navy yellow',best=True,stock=0)
add(203,'Circuit Racing Jacket — White','Circuit','jakne',75,race(WHITE,NAVY,RED,low=NAVY,num='04'),age=60,tags='racing',colors='white navy')
add(204,'Circuit Racing Jacket — Yellow','Circuit','jakne',85,race(YELLOW,BLACK,BLACK,low=BLACK,num='17',ink=YELLOW),sale=70,age=130,tags='racing retro',colors='yellow black')
add(205,'Circuit Racing Jacket — Green','Circuit','jakne',75,race(FOREST,FOREST,CREAM,num='11',ink=CREAM),age=34,tags='racing retro',colors='green cream')
add(206,'Frost Puffer — Black','Frost','jakne',80,puff(BLACK),age=5,colors='black',new=True)
add(207,'Frost Puffer — Cobalt','Frost','jakne',80,puff(ROYAL,z=('#0f1f4a','#c9ccd6')),age=28,colors='blue')
add(208,'Frost Puffer — Sand','Frost','jakne',80,puff(SAND,INK,z=('#3a3226','#d6d0c0')),age=5,aud='f',colors='sand',sizes='XS S M L',new=True)
add(209,'Frost Puffer — Burgundy','Frost','jakne',85,puff(BURG,CREAM),age=26,aud='mf',colors='burgundy',sizes=S6)
add(210,'Frost Puffer — Two-tone','Frost','jakne',85,puff(ORANGE,WHITE,yoke=INK),sale=68,age=140,colors='orange black')
add(211,'Sherpa Jacket — Cream','Frost','jakne',60,sherpa('#d9ccb2',FOREST),age=8,aud='f',colors='cream green',sizes='XS S M L',new=True)
add(212,'Sherpa Jacket — Black','Frost','jakne',60,sherpa('#1b1b1d',SAND),age=65,colors='black',stock=0)
add(213,'Sherpa Jacket — Brown','Frost','jakne',60,sherpa('#6b4a32',CREAM,panel='#3f2a1c'),age=24,aud='mf',colors='brown')
add(214,'Terrace Track Jacket — Red','Terrace','jakne',48,track(RED,None,WHITE,back='TERRACE CLUB'),age=4,tags='retro futboll',colors='red white',new=True)
add(215,'Terrace Track Jacket — Sky','Terrace','jakne',48,track(SKY,NAVY,None,ink=WHITE,band=NAVY),age=4,tags='retro futboll',colors='sky navy',new=True)
add(216,'Terrace Track Jacket — Black & Gold','Terrace','jakne',48,track(BLACK,None,GOLD,back='TERRACE CLUB'),age=4,tags='retro futboll',colors='black yellow',new=True)
# ================================================================== windbreakers
def blocks(c2,c3,ink=WHITE,back='042'):
    def f(a,v):
        a.poly([(-2.3,2.3),(2.3,2.3),(2.3,.62),(-2.3,.40)],c2).poly([(-2.3,.40),(2.3,.62),(2.3,.44),(-2.3,.22)],c3)
        a.text(back,.56 if v=='front' else 0,.92 if v=='front' else .98,.17 if v=='front' else .30,'archivo-black',ink)
    return f
def split(c2,ink):
    def f(a,v):
        a.poly([(0,2.3),(2.3,2.3),(2.3,-2.3),(0,-2.3)],c2)
        if v=='back': w=[a.width(t,.32,'anton',0)/2+.02 for t in('WIND','PROOF')]; a.text('WIND',-w[0],.55,.32,'anton',c2); a.text('PROOF',w[1],.55,.32,'anton',ink)
        else: a.mark(-.56,.86,.075,c2); a.mark(.56,.86,.075,ink)
    return f
def diag(c2,c3,ink):
    def f(a,v):
        a.poly([(-2.3,1.0),(2.3,-1.0),(2.3,-1.5),(-2.3,.5)],c2).poly([(-2.3,.42),(2.3,-1.58),(2.3,-1.72),(-2.3,.28)],c3)
        a.fit('PARACHUTE',0 if v=='back' else .56,.90,1.4 if v=='back' else .62,.22,'archivo-black',ink)
    return f
def plainw(ink,t):
    def f(a,v): 
        if v=='front': a.fit(t,.56,.86,.6,.12,'archivo-black',ink)
        else: a.fit(t,0,.88,1.5,.26,'archivo-black',ink)
    return f
add(301,'Parachute Jacket — Teal / Violet','Terrace','windbreakers',38,wind(TEAL,blocks('#5b3f92','#e9a13b')),age=45,tags='retro',colors='teal lilac')
add(302,'Parachute Jacket — Black','Core','windbreakers',34,wind(BLACK,plainw(WHITE,'CORE')),age=100,aud='mf',colors='black',sizes=S6)
add(303,'Parachute Jacket — Red / White','Terrace','windbreakers',38,wind(WHITE,diag(RED,NAVY,NAVY)),age=80,tags='retro futboll',colors='white red')
add(304,'Parachute Jacket — Royal / Yellow','Terrace','windbreakers',38,wind(ROYAL,blocks(YELLOW,WHITE,ROYAL)),sale=29,age=170,tags='retro futboll',colors='blue yellow')
add(305,'Circuit Shell — Lime','Circuit','windbreakers',42,wind('#c3d63e',split(INK,'#c3d63e'),z=('#151517','#c3d63e')),age=20,tags='racing',colors='lime black')
add(306,'Circuit Shell — Grey / Orange','Circuit','windbreakers',42,wind('#a9adb1',diag(ORANGE,INK,INK)),age=62,tags='racing',colors='grey orange')
add(307,'Parachute Jacket — Rose','Studio','windbreakers',36,wind('#dfa3b4',blocks(CREAM,BURG,BURG)),age=30,aud='f',colors='pink cream',sizes='XS S M L')
add(308,'Reversible Shell — Navy / Sky','Frost','windbreakers',45,lambda:wind(NAVY,plainw(SKY,'SHELL'))()+wind(SKY,plainw(NAVY,'SHELL'))()[:1],age=36,colors='navy sky')
add(309,'Camo Shell — Olive','Core','windbreakers',40,wind(OLIVE,lambda a,v:(a.camo(['#3c4229','#5b6340','#7c7a55','#2a2d20']),plainw(CREAM,'042')(a,v))),age=52,colors='olive')
add(310,'Parachute Jacket — Forest / Cream','Terrace','windbreakers',38,wind(CREAM,blocks(FOREST,RED,CREAM)),sale=30,age=150,tags='retro',colors='green cream',stock=0)
# ================================================================== jerseys
def hstr(c,w=.17,g=.17): return B(lambda s:s.hoops(c,w,g))
def vstr(c,w=.15,g=.15,x0=0,a=255): return B(lambda s:s.vstripes(c,w,g,x0=x0,a=a))
def sash(c,c2=None):
    def f(a,v): a.body(lambda s:s.poly([(-1.3,1.45),(-.80,1.45),(1.3,-1.0),(1.3,-1.55)],c)); (a.body(lambda s:s.line([(-.72,1.45),(1.35,-.98)],.03,c2)) if c2 else None)
    return f
def halves(c): return lambda a,v:a.poly([(0,2.3),(2.3,2.3),(2.3,-2.3),(0,-2.3)],c)
def nineties(cols,seed): 
    return lambda a,v:a.shards(cols,seed=seed,n=70,size=.42,a=170)
def chevs(c,n=3):
    def f(a,v): a.body(lambda s:[s.poly([(-1.3,.75-i*.24),(0,.25-i*.24),(1.3,.75-i*.24),(1.3,.63-i*.24),(0,.13-i*.24),(-1.3,.63-i*.24)],c) for i in range(n)])
    return f
J='S M L XL XXL'
add(401,'Matchday Home — Crimson','Matchday','dresa',33,shirt(RED,WHITE,vstr('#8f1720',.11,.11),crest=(0,NAVY,WHITE),sponsor='MATCHDAY'),age=48,tags='futboll',colors='red white',best=True,tone=RED)
add(402,'Matchday Home — Yellow','Matchday','dresa',30,shirt(YELLOW,BLACK,chevs('#c99a12',4),crest=(1,BLACK,WHITE),num='7'),age=85,aud='mf',tags='futboll',colors='yellow black',sizes=S6,tone=YELLOW)
add(403,'Matchday Away — Ice','Matchday','dresa',33,shirt(ICE,NAVY,F(lambda a:a.waves('#9fbccb',22,.07,.02,5,150)),crest=(2,NAVY,WHITE),num='11'),age=47,aud='mf',tags='futboll',colors='sky navy',sizes=S6,tone=ICE)
add(404,'Matchday Home — Navy Hoops','Matchday','dresa',33,shirt(NAVY,CREAM,hstr('#4f7fb5'),crest=(0,NAVY,CREAM),num='9',line=NAVY),age=30,tags='futboll',colors='navy sky',tone=NAVY)
add(405,'Matchday Third — Lilac','Matchday','dresa',35,shirt(LILAC,INK,nineties(['#8f78c4','#c4b6e4','#7a62b4'],4),crest=(1,INK,WHITE),num='8'),age=9,aud='mf',tags='futboll',colors='lilac black',sizes=S6,new=True,tone=LILAC)
add(406,'Matchday Home — Green Sash','Matchday','dresa',33,shirt(WHITE,FOREST,sash(FOREST,GOLD),crest=(2,FOREST,GOLD),num='10',line=WHITE),age=66,tags='futboll',colors='white green',tone=WHITE)
add(407,'Matchday Away — Black','Matchday','dresa',35,shirt(BLACK,GOLD,F(lambda a:a.shards(['#232327','#1b1b1f','#2c2c31'],8,90,.5,255)),crest=(0,BLACK,GOLD),num='10',sponsor='AFTER DARK'),age=3,tags='futboll',colors='black yellow',new=True,tone=BLACK)
add(408,'Matchday Home — Halves','Matchday','dresa',33,shirt(SKY,WHITE,halves(BURG),crest=(1,BURG,WHITE),num='6',line=INK),age=74,tags='futboll',colors='sky burgundy',tone=SKY)
add(409,'Matchday Keeper — Orange','Matchday','dresa',33,shirt(ORANGE,INK,F(lambda a:a.shards(['#e8792f','#c24a14','#f09a52'],11,60,.6,210)),crest=(2,INK,WHITE),num='1'),sale=26,age=120,tags='futboll',colors='orange black',tone=ORANGE)
add(410,'Archive 98 Jersey — Teal Stripe','Archive','dresa',45,shirt(INK,CREAM,vstr(TEAL,.20,.20,.20),crest=(0,INK,CREAM),num='9',sponsor='ARCHIVE'),age=58,tags='futboll retro',colors='black teal',tone=INK)
add(411,'Archive 07 Jersey — Cream','Archive','dresa',35,shirt(CREAM,BURG,B(lambda s:s.rect(-1.3,.42,1.3,-.02,BURG).rect(-1.3,-.07,1.3,-.11,BURG)),crest=(1,BURG,CREAM),num='14',ink=BURG,line=CREAM),age=77,tags='futboll retro',colors='cream burgundy',tone=CREAM)
add(412,'Archive 94 Jersey — Pattern','Archive','dresa',45,shirt('#24508f',WHITE,nineties(['#1b3b6d','#5fa3c9','#d95f4a','#e7c14d'],21),crest=(0,NAVY,WHITE),num='10',line=NAVY),age=22,tags='futboll retro',colors='blue',best=True,tone='#24508f')
add(413,'Archive 08 Jersey — White','Archive','dresa',0,shirt(WHITE,INK,B(lambda s:s.vstripes('#d8d4ca',.03,.17)),crest=(2,INK,WHITE),num='7'),age=140,tags='futboll retro',colors='white black',quote=True,tone=WHITE)
add(414,'Archive 88 Jersey — Diagonal','Archive','dresa',45,shirt('#e4dfd2','#b5402a',F(lambda a:[a.poly([(-2.3,1.3-i*.36),(2.3,2.3-i*.36),(2.3,2.2-i*.36),(-2.3,1.2-i*.36)],'#d98456' if i%2 else '#b5402a') for i in range(5)]),crest=(0,'#b5402a',WHITE),num='12',line='#e4dfd2'),age=125,tags='futboll retro',colors='cream orange',tone='#e4dfd2',stock=0)
add(415,'City Jersey 038 — Prishtinë','Matchday','dresa',35,shirt('#1d3f8f',GOLD,F(lambda a:a.waves('#2d55ae',26,.06,.03,4,200)),crest=(1,'#1d3f8f',GOLD),num='38',sponsor='PRISHTINË'),age=2,aud='mf',tags='futboll',colors='blue yellow',sizes=S6,new=True,tone='#1d3f8f')
add(416,'City Jersey 04 — Tiranë','Matchday','dresa',35,shirt('#8e1b24',INK,B(lambda s:s.vstripes(INK,.30,.30,.30)),crest=(0,INK,WHITE),num='4',ink=WHITE,sponsor='TIRANË'),age=16,aud='mf',tags='futboll',colors='red black',sizes=S6,tone='#8e1b24')
add(417,'Circuit Jersey — Black / Lime','Circuit','dresa',35,shirt(INK,'#c3d63e',lambda a,v:(a.body(lambda s:s.checker(-1.2,-.35,1.2,-.95,16,'#2c2c30')),a.body(lambda s:s.checker(-1.2,-.95,1.2,-1.10,32,'#c3d63e'))),crest=(2,INK,'#c3d63e'),num='42',sponsor='CIRCUIT'),age=33,tags='racing',colors='black lime',tone=INK)
add(418,'Matchday Home — Rose','Matchday','dresa',33,shirt('#e2a7b6',BURG,hstr('#d58da0',.05,.12),crest=(1,BURG,CREAM),num='10'),age=12,aud='f',tags='futboll',colors='pink burgundy',sizes='XS S M L',tone='#e2a7b6')
# ================================================================== hoodies & sweatshirts
def varsity(t,c,o=None,sub=None):
    def f(a): a.text(t,0,.42,.27,'graduate',c,outline=o,ow=.02,arch=2.4); (a.text(sub,0,.10,.085,'graduate',c) if sub else None)
    return f
add(501,'Core Hoodie','Core','duksa',38,colours('hoodie',[(NAVY,WHITE),(BLACK,WHITE),(HEATHER,INK),(CREAM,INK)]),age=60,aud='mf',colors='navy black grey cream',sizes=S6)
add(502,'Core Hoodie — Forest','Core','duksa',38,fleece(FOREST,cord=CREAM,mark=CREAM),age=59,aud='mf',colors='green',sizes=S6)
add(503,'Core Crewneck','Core','duksa',30,colours('crew',[(BLACK,WHITE),(HEATHER,INK),(SAND,INK)]),age=92,aud='mf',colors='black grey sand',sizes=S6)
add(504,'Terrace Hoodie — Red','Terrace','duksa',42,fleece(RED,front=lambda a:a.text('TERRACE',0,-.15,.24,'archivo-black',WHITE),back=lambda a:(a.ball(0,.28,.42,WHITE,RED),a.text('TERRACE CLUB',0,-.36,.12,'archivo-black',WHITE))),age=84,tags='futboll',colors='red white',stock=0)
add(505,'Afterhours Crewneck','Studio','duksa',35,crewgfx(BLACK,lambda a:(a.sun(0,.36,.40,'#f0b13c','#c0322c'),a.text('AFTER HOURS',0,-.24,.15,'anton',CREAM,track=.06)),lambda a:(a.globe(0,.28,.42,CREAM),a.text('NO SLEEP — NO SIGNAL',0,-.34,.08,'space-mono',CREAM))),age=64,colors='black',best=True)
add(506,'Varsity Crewneck — Cream','Studio','duksa',35,crewgfx(CREAM,varsity('SOUTHSIDE',FOREST,None,'ATHLETIC DEPT.'),None,rib=FOREST),age=11,aud='mf',colors='cream green',sizes=S6,new=True)
add(507,'Varsity Crewneck — Burgundy','Studio','duksa',35,crewgfx(BURG,varsity('EASTSIDE',CREAM,None,'ATHLETIC DEPT.'),None),age=37,aud='mf',colors='burgundy',sizes=S6)
add(508,'Zip Hoodie — Black','Core','duksa',42,fleece(BLACK,'ziphood',mark=WHITE,zipc=('#151517','#b5b5b8')),age=50,aud='mf',colors='black',sizes=S6)
add(509,'Zip Hoodie — Heather','Core','duksa',42,fleece(HEATHER,'ziphood',mark=INK,cord=WHITE,zipc=('#77797c','#e3e3e5')),sale=34,age=112,aud='mf',colors='grey',sizes=S6)
def czip(a): a.sleeves(lambda s:s.checker(1.0,.9,2.3,-1.0,14,ORANGE).checker(-2.3,.9,-1.0,-1.0,14,ORANGE)); a.text('GRID 07',.56,.50,.10,'archivo-black',WHITE)
add(510,'Circuit Zip Hoodie — Orange','Circuit','duksa',45,fleece(INK,'ziphood',front=czip,back=lambda a:(czip(a),a.rect(.2,.7,.95,.35,INK),a.fit('GRID 07',0,.30,1.4,.32,'archivo-black',WHITE)),zipc=('#151517',ORANGE)),age=17,tags='racing',colors='black orange')
add(511,'Wave Hoodie — Teal','Studio','duksa',40,fleece(TEAL,cord=CREAM,front=lambda a:a.text('LOW TIDE',0,-.17,.20,'yellowtail',CREAM),back=lambda a:[a.line([(x,.75-i*.09+.05*math.sin(x*6+i*.6)) for x in np.linspace(-.62,.62,60)],.022,CREAM) for i in range(11)]),age=10,aud='f',colors='teal',sizes='XS S M L',new=True)
add(512,'City Crewneck — 042','Studio','duksa',35,crewgfx(HEATHER,lambda a:(a.text('042',0,.42,.34,'anton',NAVY,worn=.35),a.text('PRISHTINË · TIRANË · SHKUP',0,.10,.065,'space-mono',NAVY)),None),age=27,aud='mf',colors='grey',sizes=S6)
add(513,'Flower Hoodie — Lilac','Studio','duksa',40,fleece('#b7a6d8',cord=WHITE,front=lambda a:a.flower(.5,.6,.13,CREAM,YELLOW),back=lambda a:a.flower(0,.25,.50,CREAM,YELLOW)),age=9,aud='f',colors='lilac',sizes='XS S M L',new=True)
add(514,'Heavy Hoodie — Brown','Core','duksa',42,fleece(BROWN,cord=CREAM,mark=CREAM),age=43,colors='brown')
# ================================================================== tees & polos
def goal(a): a.ball(0,.14,.42,CREAM,INK); a.text('GOLDEN GOAL',0,.70,.13,'graduate','#e0b04a',arch=1.9,worn=.3); a.text('SUNDAY LEAGUE SINCE FOREVER',0,-.46,.06,'space-mono',CREAM)
add(601,'Golden Goal Washed Tee','Studio','maica',22,teeart('#2b2b2e',goal,wash=.16),age=68,tags='futboll retro',colors='black',best=True)
add(602,'Terrace Club Tee — White','Terrace','maica',20,teeart(WHITE,lambda a:(a.text('TERRACE CLUB',0,.52,.17,'graduate',RED,arch=1.8),a.crest(0,.16,.17,RED,WHITE,None,0)),wash=.03,neck=RED),age=75,tags='futboll',colors='white red')
add(603,'After Hours Tee — Black','Studio','maica',22,teeart(BLACK,lambda a:(a.sun(0,.25,.52,'#f0b13c','#c0322c'),a.text('AFTER HOURS',0,-.52,.17,'anton',CREAM,track=.06,worn=.35),a.text('42.66°N 21.16°E',0,-.72,.06,'space-mono',CREAM))),age=18,aud='mf',colors='black',sizes=S6)
add(604,'World Tour Tee — Sand','Studio','maica',22,teeart('#d8c9a6',lambda a:a.mark(.5,.72,.07,INK),lambda a:(a.globe(0,.28,.46,INK),a.text('WORLD TOUR',0,.98,.15,'anton',INK,track=.05),*[a.text(t,0,-.40-i*.11,.055,'space-mono',INK) for i,t in enumerate(['PRISHTINË — TIRANË — SHKUP','PRIZREN — DURRËS — TETOVË','PEJË — VLORË — GOSTIVAR'])]),wash=.04,flip=True),age=13,aud='mf',colors='sand',sizes=S6,new=True)
add(605,'Core Heavy Tee','Core','maica',16,colours('tee',[(BLACK,WHITE),(WHITE,INK),(OLIVE,CREAM),(NAVY,WHITE)],lambda a,i:a.mark(.5,.74,.06,i)),age=210,aud='mf',colors='black white olive navy',sizes=S6)
add(606,'Pit Lane Tee — White','Circuit','maica',20,teeart(WHITE,lambda a:(a.checker(-.62,.62,.62,.46,16,INK),a.text('PIT LANE',0,.20,.28,'anton',RED,track=.03),a.checker(-.62,-.06,.62,-.22,16,INK),a.text('KEEP IT UNDER 80',0,-.36,.065,'archivo-black',INK)),wash=.03),age=42,tags='racing',colors='white')
add(607,'Lightning Tee — Washed Green','Circuit','maica',22,teeart('#4d6a55',lambda a:(a.bolt(0,.26,1.05,YELLOW),a.text('HIGH VOLTAGE',0,-.48,.13,'archivo-black',CREAM,worn=.3)),wash=.17),sale=15,age=190,tags='racing',colors='green')
add(608,'Flower Tee — Pink','Studio','maica',20,teeart('#e6b3bf',lambda a:a.flower(0,.35,.36,CREAM,BURG),wash=.06),age=29,aud='f',colors='pink',sizes='XS S M L')
add(609,'Classic Polo — White','Core','maica',25,polo(WHITE,WHITE,ink=NAVY),age=220,colors='white',stock=0)
add(610,'Classic Polo — Black','Core','maica',25,polo(BLACK,BLACK,ink=WHITE,buttons='#2c2c2e'),age=221,colors='black',stock=0)
add(611,'Terrace Polo — Oversized','Terrace','maica',30,polo(CREAM,BURG,F(lambda a:a.hoops(BURG,.13,.27,top=.42)),ink=BURG),age=96,tags='retro futboll',colors='cream burgundy',stock=0,sizes='M L XL')
add(612,'Circuit Team Polo — White','Circuit','maica',0,polo(WHITE,NAVY,lambda a,v:(a.sleeves(NAVY),a.body(lambda s:s.rect(-1.3,-.2,1.3,-.26,RED)),a.fit('PIT CREW',-.48,.70,.5,.12,'archivo-black',NAVY) if v=='front' else a.fit('PIT CREW',0,.78,1.2,.26,'archivo-black',NAVY)),ink=RED),age=105,tags='racing',colors='white navy',quote=True)
add(613,'Circuit Team Polo — Black','Circuit','maica',0,polo(BLACK,RED,lambda a,v:(a.body(lambda s:s.rect(-1.3,-.2,1.3,-.26,RED)),a.fit('PIT CREW',-.48,.70,.5,.12,'archivo-black',WHITE) if v=='front' else a.fit('PIT CREW',0,.78,1.2,.26,'archivo-black',WHITE)),ink=RED,buttons='#2c2c2e'),age=104,tags='racing',colors='black red',quote=True)
add(614,'Circuit Team Polo — Red','Circuit','maica',35,polo(RED,INK,lambda a,v:(a.sleeves(INK),a.fit('PIT CREW',-.48,.70,.5,.12,'archivo-black',WHITE) if v=='front' else a.fit('PIT CREW',0,.78,1.2,.26,'archivo-black',WHITE)),ink=WHITE,buttons='#2c2c2e'),age=46,tags='racing',colors='red black')
add(615,'Knit Polo — Green Stripe','Studio','maica',28,polo(CREAM,FOREST,F(lambda a:a.vstripes(FOREST,.045,.20)),ink=GOLD,placket=CREAM),age=14,colors='cream green',new=True)
add(616,'Colour Block Tee','Terrace','maica',20,None,age=1,tags='retro',colors='blue red')
if __name__=='__main__':
    names={i['id'] for i in ITEMS}; assert len(names)==len(ITEMS)
    out=[]
    for i in ITEMS:
        g=i['shots']; d={k:v for k,v in i.items() if k not in('shots','tone') and v is not None and v is not False and v!=[]}
        d['images']=len(g()) if g else 0
        if getattr(g,'at',None): assert len(g.at)==len(i['colors']),i['id']; d['swatches']=dict(zip(i['colors'],g.at))
        if getattr(g,'print',None): d['print']=g.print
        out.append(d)
    print(len(out)); open('products.json','w').write('[\n'+',\n'.join('  '+json.dumps(d,ensure_ascii=False) for d in out)+'\n]\n')
