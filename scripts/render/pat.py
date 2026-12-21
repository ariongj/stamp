"""2D garment patterns: outlines sampled at spacing h, right half given, mirrored. Units: 1 = 25 cm."""
import math
def bez(p0,p1,p2,p3,n):
    out=[]
    for i in range(n):
        t=i/n; u=1-t
        out.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0], u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    return out
def seg(kind,pts,h,tag):
    """kind line|curve → samples without the end point, tagged"""
    if kind=='l':
        (a,b)=pts; L=math.dist(a,b); n=max(2,round(L/h))
        s=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    else:
        q=bez(*pts,60)+[pts[3]]; L=sum(math.dist(q[i],q[i+1]) for i in range(60)); n=max(2,round(L/h))
        # arc-length resample
        cum=[0]
        for i in range(60): cum.append(cum[-1]+math.dist(q[i],q[i+1]))
        s=[]; j=0
        for k in range(n):
            d=L*k/n
            while cum[j+1]<d: j+=1
            t=(d-cum[j])/max(1e-9,cum[j+1]-cum[j])
            s.append((q[j][0]+(q[j+1][0]-q[j][0])*t,q[j][1]+(q[j+1][1]-q[j][1])*t))
    return [(x,y,tag) for x,y in s]
def closed(half,h):
    """half: list of segs on x>=0 from top centre to bottom centre (clockwise). Mirror for x<0."""
    r=[]
    for k,p,t in half: r+=seg(k,p,h,t)
    end=half[-1][1][-1]
    pts=r+[(end[0],end[1],half[-1][2])]
    # mirrored: walk back, edge tag of point i (mirror) = tag of edge between i-1 and i
    m=[]
    for i in range(len(pts)-1,0,-1):
        x,y,_=pts[i]; tag=pts[i-1][2]
        m.append((-x,y,tag))
    return r+m   # first of m is bottom centre mirrored = same point
