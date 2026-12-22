"""Dye and print real photographed garments: light & folds come from the photo, colour & print from art.py (pattern space)."""
import cv2,numpy as np,os,functools
from kit import *

V=np.array
BASES={
 'jfront':dict(gc=True,neck=[(541,612),(545,632),(566,667),(609,690),(678,701),(738,691),(781,672),(809,645),(817,615),(800,560),(560,560)],
  body=[(513,640),(440,668),(372,712),(300,780),(290,800),(168,1166),(369,1218),(362,1500),(335,1700),(328,1760),(350,1838),(420,1852),(500,1863),(620,1873),(700,1878),(800,1875),(900,1866),(945,1855),(962,1820),(980,1600),(966,1400),(966,1217),(1194,1164),(1120,930),(1077,794),(1020,715),(930,660),(849,622),(812,603),(818,620),(811,646),(781,672),(738,690),(678,700),(609,690),(566,667),(540,620)],
  sl=[[(290,790),(343,868),(366,905),(369,1000),(369,1225),(150,1175)],[(1080,790),(1015,873),(1005,938),(988,1060),(972,1187),(964,1225),(1210,1170)]],
  slmap=[[(300,770),(165,1168),(372,1220),(366,930)],[(1068,775),(1196,1166),(964,1218),(1002,940)]],
  collar=[(540,620),(566,667),(609,690),(678,700),(738,690),(781,672),(811,646),(818,620),(806,605),(849,622),(851,641),(835,675),(800,705),(755,728),(695,740),(640,736),(577,715),(528,680),(507,636),(515,622)],
  c=(684,700),hem=1872,s=(292,352),bow=.90),
 'jback':dict(gc=True,
  body=[(600,493),(520,540),(440,590),(385,635),(362,670),(350,704),(330,800),(300,960),(279,1096),(370,1130),(460,1157),(475,1120),(470,1250),(440,1450),(400,1600),(385,1700),(420,1725),(500,1755),(600,1778),(680,1783),(800,1778),(900,1765),(968,1745),(980,1600),(1005,1400),(1018,1200),(1024,1104),(1080,1092),(1154,1052),(1166,1035),(1140,900),(1115,770),(1093,695),(1070,650),(1010,600),(930,545),(849,492),(793,500),(735,506),(660,504)],
  sl=[[(345,690),(377,731),(432,802),(469,869),(487,937),(490,992),(484,1072),(462,1165),(260,1110)],[(1096,690),(1083,728),(1058,782),(1036,836),(1034,1000),(1025,1112),(1180,1070)]],
  slmap=[[(350,690),(276,1100),(462,1160),(486,900)],[(1090,690),(1168,1042),(1024,1106),(1036,840)]],
  collar=[(596,480),(630,488),(735,494),(820,488),(852,482),(868,506),(850,520),(823,527),(749,538),(675,536),(625,526),(591,517),(582,505)],ccrisp=True,
  c=(728,560),hem=1780,s=(288,352),bow=.90,cy=1.28),
 'tee':dict(gc=True,k=7,grow=7,neck=[(953,160),(956,185),(977,223),(1051,266),(1125,285),(1211,294),(1309,288),(1395,261),(1438,217),(1446,170),(1440,100),(960,100)],
  body=[(945,160),(900,185),(780,240),(640,300),(485,371),(440,440),(400,620),(375,780),(357,924),(420,955),(520,985),(628,995),(688,975),(692,1200),(698,1380),(700,1480),(683,1550),(670,1600),(657,1650),(642,1705),(600,1735),(586,1760),(590,1780),(600,1800),(595,1825),(585,1860),(568,1900),(520,2030),(560,2080),(760,2160),(1000,2225),(1200,2253),(1400,2255),(1600,2215),(1700,2170),(1770,2120),(1745,1980),(1716,1880),(1712,1840),(1702,1815),(1692,1790),(1705,1750),(1713,1722),(1711,1695),(1702,1660),(1695,1610),(1685,1560),(1673,1505),(1674,1440),(1682,1400),(1690,1340),(1697,1300),(1701,1240),(1706,1190),(1711,1140),(1709,1100),(1706,1050),(1700,1004),(1744,1010),(1900,965),(2026,913),(2010,800),(1980,578),(1918,400),(1850,340),(1700,280),(1560,205),(1480,140),(1444,161),(1438,217),(1395,260),(1309,287),(1211,293),(1125,284),(1051,266),(977,223),(953,174)],
  sl=[[(300,850),(330,560),(430,372),(478,358),(500,437),(526,468),(556,652),(597,801),(669,929),(689,985),(640,1010),(300,960)],[(1922,395),(1895,451),(1819,616),(1777,729),(1744,833),(1702,955),(1696,1015),(2040,930)]],
  slmap=[[(470,375),(350,930),(690,995),(610,820)],[(1920,385),(2032,915),(1698,1010),(1765,760)]],
  collar=[(953,174),(977,223),(1051,266),(1125,284),(1211,293),(1309,287),(1395,260),(1438,217),(1444,161),(1480,130),(1498,175),(1470,250),(1410,303),(1320,335),(1211,343),(1100,331),(1000,297),(930,240),(903,180),(945,150)],
  c=(1205,300),hem=2250,s=(470,600),bow=.92),
 'hoodie':dict(alpha=True,
  keep=[(560,460),(880,440),(892,548),(925,524),(1010,508),(1110,503),(1215,508),(1295,524),(1330,540),(1345,430),(1680,470),(1960,760),(2140,2300),(2140,3040),(1800,3060),(1690,2500),(1680,2900),(500,2960),(440,2600),(380,3040),(60,3060),(60,2600),(300,800)],
  cord=[[(900,736),(905,800),(902,904),(909,998),(907,1100),(910,1135),(903,1223),(931,1223),(927,1157),(922,1100),(928,998),(931,904),(938,838),(938,778),(931,742)],
        [(1258,683),(1237,711),(1218,764),(1221,844),(1227,919),(1224,1012),(1218,1086),(1203,1197),(1201,1352),(1209,1378),(1220,1378),(1227,1309),(1234,1166),(1238,1086),(1237,1012),(1248,950),(1249,844),(1243,751),(1261,720),(1280,699),(1274,685)]],
  metal=[[(885,715),(935,715),(945,738),(938,752),(890,752)],[(1240,660),(1290,662),(1296,690),(1280,705),(1245,705)],[(890,1220),(940,1220),(940,1292),(888,1292)],[(1193,1377),(1236,1377),(1236,1450),(1193,1450)]],
  sl=[[(300,860),(430,900),(425,1500),(440,2760),(330,3060),(60,3060),(60,2000)],[(1950,840),(1790,980),(1800,1500),(1700,2500),(1830,3060),(2140,3060),(2140,2000)]],
  slmap=[[(330,800),(70,2990),(330,3010),(425,1350)],[(1930,790),(2120,2990),(1840,3010),(1790,1350)]],
  ribs=[[(520,2660),(700,2620),(1100,2560),(1500,2610),(1700,2640),(1700,2900),(500,2960)],[(60,2780),(370,2780),(370,3060),(60,3060)],[(1820,2780),(2120,2760),(2140,3060),(1820,3060)]],
  c=(1118,860),hem=2860,s=(590,620),bow=.6),
 'bomber':dict(alpha=True,disp=.3,
  keep=[(700,560),(735,543),(752,548),(775,580),(830,598),(890,603),(950,598),(1005,580),(1030,548),(1048,543),(1080,570),(1340,640),(1460,800),(1520,1450),(1640,2100),(1640,2260),(1420,2320),(1360,2100),(460,2110),(450,2210),(250,2270),(220,1850),(150,1480),(380,740),(420,680)],
  solid=[[(817,657),(982,657),(982,730),(955,800),(830,795),(817,740)]],
  metal=[[(872,865),(905,865),(905,950),(872,950)],[(878,940),(902,940),(884,2090),(860,2090)],[(1350,1055),(1375,1055),(1415,1320),(1390,1325),(1352,1150)]],
  hard=[[(740,530),(1040,515),(1030,590),(890,480),(750,590)]],
  sl=[[(430,690),(423,707),(451,752),(469,814),(478,877),(440,950),(425,1100),(413,1210),(410,1400),(425,1900),(452,2230),(200,2300),(120,1480)],[(1320,650),(1325,718),(1333,925),(1337,1049),(1333,1173),(1337,1396),(1350,1700),(1365,1900),(1390,2190),(1420,2330),(1680,2280),(1500,700)]],
  slmap=[[(430,690),(235,2245),(445,2205),(425,1180)],[(1345,650),(1625,2235),(1430,2290),(1335,1180)]],
  ribs=[[(430,1998),(700,2002),(1330,2002),(1330,2100),(430,2100)],[(230,2130),(445,2110),(455,2230),(240,2290)],[(1390,2195),(1500,2180),(1620,2140),(1650,2270),(1420,2330)]],
  collar=[(690,560),(693,594),(706,677),(743,759),(800,817),(866,850),(908,858),(957,839),(1015,784),(1065,710),(1098,594),(1060,520),(1032,537),(999,627),(955,720),(924,770),(880,805),(817,745),(759,627),(751,545),(700,540)],
  c=(882,870),hem=2085,s=(412,432),bow=.6,ref=.62),
 'crew':dict(alpha=True,
  keep=[(480,400),(700,240),(980,170),(1030,140),(1390,160),(1700,190),(1790,240),(1950,600),(2100,1100),(2160,1400),(2190,1620),(2060,1670),(1990,1520),(1780,1210),(1620,1500),(1630,1660),(860,1670),(700,1230),(480,1010)],
  sl=[[(480,380),(700,270),(700,660),(870,900),(1000,1080),(1090,1200),(1094,1254),(1161,1399),(1017,1485),(940,1379),(800,1280),(690,1190),(480,1010)],[(1790,200),(1760,250),(1730,450),(1790,700),(1805,1000),(1780,1220),(2000,1520),(2012,1660),(2200,1640),(2100,900)]],
  slmap=[[(560,330),(1030,1480),(1165,1390),(700,640)],[(1770,240),(2180,1625),(2010,1640),(1790,900)]],
  ribs=[[(780,1510),(863,1476),(930,1466),(1027,1456),(1100,1450),(1161,1399),(1190,1452),(1400,1462),(1590,1500),(1660,1500),(1660,1680),(820,1680)],[(940,1379),(1036,1264),(1094,1254),(1161,1399),(1017,1485)],[(2000,1520),(2125,1452),(2200,1640),(2103,1660),(2000,1660)]],
  collar=[(979,188),(1002,268),(1082,358),(1195,408),(1286,404),(1388,336),(1445,245),(1463,188),(1400,150),(1030,130)],
  c=(1240,400),hem=1640,s=(480,510),bow=.6),
}

def pmask(shape,pts,soft=1.2):
    m=np.zeros(shape,np.uint8); cv2.fillPoly(m,[V(pts,np.int32)],255,cv2.LINE_AA); return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)/255 if soft else m.astype(np.float32)/255
def smooth_poly(pts,n=6):
    """Catmull-Rom through the hand-placed points"""
    p=V(pts,float); N=len(p); out=[]
    for i in range(N):
        a,b,c,d=p[(i-1)%N],p[i],p[(i+1)%N],p[(i+2)%N]
        # keep real corners
        u,v=c-b,b-a; cb=np.dot(u,v)/(np.linalg.norm(u)*np.linalg.norm(v)+1e-6)
        w,z=d-c,c-b; cc=np.dot(w,z)/(np.linalg.norm(w)*np.linalg.norm(z)+1e-6)
        m0=(c-a)/2 if cb>.55 else (c-b)*.5; m1=(d-b)/2 if cc>.55 else (c-b)*.5
        for k in range(n):
            t=k/n; out.append((2*t**3-3*t**2+1)*b+(t**3-2*t**2+t)*m0+(-2*t**3+3*t**2)*c+(t**3-t**2)*m1)
    return V(out)
@functools.lru_cache(None)
def base(n):
    B=BASES[n]; a=cv2.imread(f'in/{n}.png'); H,W=a.shape[:2]; f=f'cache_{n}.npz'
    if os.path.exists(f): z=np.load(f); return dict(B,img=a,**{k:z[k] for k in z.files})
    al=cv2.imread(f'out/{n}.png',cv2.IMREAD_UNCHANGED)[...,3]; al=cv2.resize(al,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    if B.get('gc'):
        poly=pmask((H,W),smooth_poly(B['body']),0)>.5; P=poly.astype(np.uint8)
        k=B.get('k',13); er=cv2.erode(P,np.ones((k,k),np.uint8)); di=cv2.dilate(P,np.ones((k,k),np.uint8))
        m=np.full((H,W),cv2.GC_BGD,np.uint8); m[di>0]=cv2.GC_PR_BGD; m[P>0]=cv2.GC_PR_FGD; m[er>0]=cv2.GC_FGD
        lab=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(int); chroma=np.hypot(lab[...,1]-128,lab[...,2]-128)
        m[(m==cv2.GC_PR_FGD)&(chroma>17)]=cv2.GC_PR_BGD; m[(m==cv2.GC_PR_BGD)&(chroma>22)]=cv2.GC_BGD
        cv2.grabCut(a,m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
        g=((m==1)|(m==3)).astype(np.uint8)*255; g=cv2.morphologyEx(cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); g=cv2.medianBlur(g,9)
        M=cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),1.1)
        # silhouette against the pale studio wall: trust the matting model
        outer=cv2.GaussianBlur((cv2.dilate((chroma>17).astype(np.uint8),np.ones((25,25),np.uint8))==0).astype(np.float32),(0,0),4)
        M=M*(1-outer)+outer*np.minimum(np.clip(al*1.25-.12,0,1),cv2.GaussianBlur(di.astype(np.float32),(0,0),2))
        if B.get('bright'):
            nr=cv2.dilate(P,np.ones((15,15),np.uint8)); add=((nr>0)&(lab[...,0]>B['bright'])&(chroma<16)&(cv2.GaussianBlur(M,(0,0),9)>.12)).astype(np.uint8); zone=np.zeros((H,W),np.uint8); cv2.rectangle(zone,(540,760),(1860,1900),1,-1); add=add*zone; add=cv2.morphologyEx(add,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); M=np.maximum(M,cv2.GaussianBlur(add.astype(np.float32),(0,0),1.))
        M=np.maximum(M,cv2.GaussianBlur(cv2.erode(P,np.ones((21,21),np.uint8)).astype(np.float32),(0,0),1.5))
        M=cv2.dilate(M,np.ones((B.get('grow',3),)*2,np.uint8)); M=cv2.GaussianBlur(M,(0,0),.7)
        if B.get('neck'): M=M*(1-pmask((H,W),smooth_poly(B['neck'],8),1.)); 
        if B.get('neck'): M=np.maximum(M,pmask((H,W),smooth_poly(B['collar'],8),1.)*(1-pmask((H,W),smooth_poly(B['neck'],8),1.)))
    else:
        kp=pmask((H,W),B['keep'],2.); hole=(al>.35).astype(np.uint8); num,lb,st,_=cv2.connectedComponentsWithStats(1-hole); 
        for i in range(1,num):
            if st[i,4]<4000: hole[lb==i]=1
        inner=cv2.erode(hole,np.ones((11,11),np.uint8)).astype(np.float32); M=np.maximum(np.clip(al*1.15-.08,0,1),cv2.GaussianBlur(inner,(0,0),2))*kp
    L=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32); skip=np.zeros((H,W),np.float32)
    for q in B.get('metal',[])+B.get('solid',[])+B.get('cord',[]): skip=np.maximum(skip,pmask((H,W),q,0))
    core=(M>.98)&(skip<.01); ref=np.median(L[core]); S=L/ref
    np.savez_compressed(f,M=M.astype(np.float16),S=S.astype(np.float16)); return dict(B,img=a,M=M,S=S)
def tex(a): return np.asarray(a.done())[...,::-1].astype(np.float32) if isinstance(a,Art) else a
def hexbgr(c): r=hx(c); return V([r[2],r[1],r[0]],np.float32)
def maps(b,H,W,disp=1.):
    """photo pixel → texture pixel, for the body and both sleeves"""
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); cx,ny=b['c']; sx,sy=b['s']; k=b['bow']; y0=b.get('cy',1.02)
    S=cv2.GaussianBlur(b['S'].astype(np.float32),(0,0),W/130); gx=cv2.Sobel(S,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(S,cv2.CV_32F,0,1,ksize=3); d=W/5*disp; X2=X+np.clip(gx*d,-W/200,W/200); Y2=Y+np.clip(gy*d,-W/200,W/200)
    u=(X2-cx)/sx; u=np.arcsin(np.clip(u/1.12*k,-.999,.999))/np.arcsin(k)*1.12*.985; v=y0-(Y2-ny)/sy
    T=lambda x,y:((np.clip(x,-2.29,2.29)/SPAN+.5)*N,(.5-np.clip(y,-2.29,2.29)/SPAN)*N)
    out=[T(u,v)]
    long=b.get('ribs') is not None
    src=[(1.02,1.22),(2.16,-1.30),(1.70,-1.44),(1.05,.35)] if long else [(1.0,1.18),(1.73,.545),(1.31,.20),(.95,.60)]
    for sgn,q in zip((-1,1),b['slmap']):
        Hm=cv2.getPerspectiveTransform(V(q,np.float32),V([(sgn*x,y) for x,y in src],np.float32)); p=Hm@np.stack([X2.ravel(),Y2.ravel(),np.ones(H*W)]); out.append(T((p[0]/p[2]).reshape(H,W).astype(np.float32),(p[1]/p[2]).reshape(H,W).astype(np.float32)))
    return out
_maps={}
def dye(n,art,collar=None,sleeve=None,ribs=None,cord=None,label=None,gloss=.0,depth=None,inner=None,bg=None):
    """→ (bgr float image of the photo with the garment coloured, garment alpha)"""
    b=base(n); a=b['img'].astype(np.float32); H,W=a.shape[:2]
    if n not in _maps: _maps[n]=maps(b,H,W,b.get('disp',1.))
    t=tex(art); g=lambda m:cv2.remap(t,m[0].astype(np.float32),m[1].astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    C=g(_maps[n][0])
    for m,q in zip(_maps[n][1:],b['sl']): w=pmask((H,W),q,1.6)[...,None]; C=C*(1-w)+g(m)*w
    def flat(polys,c,crisp=False):
        nonlocal C
        for q in polys: w=pmask((H,W),q if crisp else smooth_poly(q),1.4)[...,None]; C=C*(1-w)+hexbgr(c)*w
    if sleeve: flat(b['sl'],sleeve,True)
    if ribs and b.get('ribs'): flat(b['ribs'],ribs)
    if collar and b.get('collar'): flat([b['collar']],collar,b.get('ccrisp'))
    S=b['S'].astype(np.float32); lum=(C@V([.114,.587,.299],np.float32))/255
    dk=np.clip(1-lum*1.25,0,1)                                    # dark cloth: folds need more contrast and a soft sheen
    G=(depth or 1.0)*(1+.55*dk); Sh=np.power(np.clip(S,.02,1.6),G)
    hi=np.clip(S-1.0,0,.6); wide=cv2.GaussianBlur(S,(0,0),W/60); det=S-wide
    out=C*Sh[...,None]+(255-C)*(hi*(.35+gloss))[...,None]*.8+(dk*(np.clip(wide,.55,1.15)-.55)*34+dk*det*150+dk*4)[...,None]
    M=b['M'].astype(np.float32)[...,None]
    if cord:
        for q in b.get('cord',[]): w=pmask((H,W),q,.9)[...,None]; cs=np.clip(S/np.percentile(S[w[...,0]>.9],70),.3,1.2)[...,None]; out=out*(1-w)+(hexbgr(cord)*cs+6)*w
    for q in b.get('metal',[]): w=pmask((H,W),q,1.)[...,None]; out=out*(1-w)+(a@V([.114,.587,.299],np.float32))[...,None]*w
    for q in b.get('solid',[]):
        w=pmask((H,W),q,1.2)[...,None]; lab=hexbgr(label or '#17171a'); L=cv2.GaussianBlur(cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_BGR2GRAY),(0,0),9).astype(np.float32)[...,None]; tag=lab+(L-30)*.25
        white=(np.min(a,2)>140).astype(np.float32); white[(np.indices((H,W))[0]>750)&(np.indices((H,W))[0]<782)]=0; white=cv2.GaussianBlur(white,(0,0),1.)[...,None]; out=out*(1-w)+(tag*(1-white)+a*white)*w
    return np.clip(out,0,255),M[...,0]
def on_photo(n,art,**k):
    o,M=dye(n,art,**k); a=base(n)['img'].astype(np.float32); return np.clip(a*(1-M[...,None])+o*M[...,None],0,255).astype(np.uint8)
