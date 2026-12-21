import bpy, sys, math, random, time, os
import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt, barycentric_transform, intersect_point_tri_2d
from mathutils.bvhtree import BVHTree
from pat import *
SPAN=4.6   # pattern raster covers [-2.3,2.3]^2
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
key=lambda x,y:(round(x,4),round(y,4))
def inside(poly,Q):
    x,y=Q[:,0:1],Q[:,1:2]; xi,yi=poly[:,0],poly[:,1]; xj,yj=np.roll(xi,1),np.roll(yi,1)
    c=((yi>y)!=(yj>y))&(x<(xj-xi)*(y-yi)/(yj-yi+1e-12)+xi)
    return c.sum(1)%2==1
def dist(poly,Q,closed=True):
    a=poly if closed else poly[:-1]; b=np.roll(poly,-1,0) if closed else poly[1:]; d=b-a; L2=(d**2).sum(1)+1e-12
    out=np.empty(len(Q))
    for s in range(0,len(Q),4000):
        q=Q[s:s+4000,None,:]; t=np.clip(((q-a)*d).sum(2)/L2,0,1); out[s:s+4000]=np.sqrt(((a+d*t[...,None]-q)**2).sum(2)).min(1)
    return out
def panel(outline,h,lines,seed):
    P=np.array([(x,y) for x,y,_ in outline]); n=len(P); rng=np.random.default_rng(seed)
    xs=np.arange(P[:,0].min(),P[:,0].max()+h,h); ys=np.arange(P[:,1].min()+h*.5,P[:,1].max(),h*.866)
    X,Y=np.meshgrid(xs,ys); X=X+(np.arange(len(ys))%2)[:,None]*h/2
    Q=np.stack([X.ravel(),Y.ravel()],1)+rng.uniform(-.12,.12,(X.size,2))*h
    Q=Q[inside(P,Q)]; Q=Q[dist(P,Q)>h*.62]
    for l in lines: Q=Q[dist(np.array(l),Q,False)>h*.62]
    ext=[Vector(p) for l in lines for p in l]
    E=[(i,(i+1)%n) for i in range(n)]
    v,e,f,_,_,_=delaunay_2d_cdt([Vector(p) for p in P]+ext+[Vector(q) for q in Q],E,[],1,1e-6)
    return v,f
def weldlines(front,lines,h):
    """sample quilt lines, keep the part inside the outline"""
    P=np.array([(x,y) for x,y,_ in front]); out=[]
    for a,b in lines:
        L=math.dist(a,b); n=max(2,round(L/h)); q=np.array([(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)])
        k=inside(P,q)&(dist(P,q)>h*1.3); run=[]
        for p,o in zip(q,k):
            if o: run.append(tuple(p))
            elif len(run)>2: out.append(run); run=[]
            else: run=[]
        if len(run)>2: out.append(run)
    return out
def garment(name,front,back,h=.035,dome=.05,quilt=(),ids=(1,2)):
    ql=weldlines(front,quilt,h)
    fv,ff=panel(front,h,ql,3); bv,bf=panel(back,h,ql,4)
    def seamset(o):
        s=set()
        for i,(x,y,t) in enumerate(o):
            if t=='s':
                j=(i+1)%len(o); s.add(key(x,y)); s.add(key(o[j][0],o[j][1]))
        return s
    S=seamset(front)&seamset(back); W={key(*p) for l in ql for p in l}; S|=W
    seam={};V=[];F=[];side=[]
    def add(vs,fs,o,sg):
        B=np.array([(x,y) for x,y,_ in o]); q=np.array([(p.x,p.y) for p in vs]); d=dist(B,q)
        for l in ql: d=np.minimum(d,dist(np.array(l),q,False))
        m={}
        for i,p in enumerate(vs):
            k=key(p.x,p.y)
            if k in S and k in seam: m[i]=seam[k]; continue
            z=0 if k in S else sg*(.006+dome*(1-math.exp(-d[i]*5)))
            V.append((p.x,p.y,z)); m[i]=len(V)-1
            if k in S: seam[k]=m[i]
        for f in fs:
            t=[m[i] for i in f]; F.append(t if sg>0 else t[::-1]); side.append(sg)
    add(fv,ff,front,1); add(bv,bf,back,-1)
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.update()
    ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob)
    at=me.attributes.new('part','FLOAT','FACE'); at.data.foreach_set('value',[ids[0] if s>0 else ids[1] for s in side])
    setuv(ob); ob['rest']=np.array(V).ravel().tolist(); ob['side']=side
    return ob
def setuv(ob,off=(0,0)):
    me=ob.data; uv=me.uv_layers.get('uv') or me.uv_layers.new(name='uv')
    co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    vi=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',vi)
    uv.data.foreach_set('uv',(np.stack([co[vi,0]+off[0],co[vi,1]+off[1]],1)/SPAN+.5).ravel())
def floor():
    bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,-.02)); o=bpy.context.object; o.name='floor'
    o.modifiers.new('c','COLLISION'); o.collision.thickness_outer=.012; o.collision.cloth_friction=30
    return o
def simulate(ob,frames=40,pressure=1.4,grow=.05,mass=.25,bend=.1,tension=12,quality=6,gravity=1,selfc=False,damp=2):
    sc=bpy.context.scene; sc.frame_start=1; sc.frame_end=frames; sc.gravity=(0,0,-9.8*gravity)
    m=ob.modifiers.new('cloth','CLOTH'); s=m.settings
    s.quality=quality; s.mass=mass; s.air_damping=damp
    s.tension_stiffness=s.compression_stiffness=s.shear_stiffness=tension; s.bending_stiffness=bend; s.bending_model='ANGULAR'
    s.tension_damping=s.compression_damping=s.shear_damping=5; s.bending_damping=.5
    s.use_pressure=pressure>0; s.uniform_pressure_force=pressure; s.shrink_min=-grow
    c=m.collision_settings; c.use_collision=True; c.distance_min=.008; c.collision_quality=3; c.use_self_collision=selfc; c.self_distance_min=.006
    m.point_cache.frame_start=1; m.point_cache.frame_end=frames
    for f in range(1,frames+1): sc.frame_set(f)
    ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    co=np.empty(len(ob.data.vertices)*3); ev.data.vertices.foreach_get('co',co)
    ob.modifiers.remove(m); ob.data.vertices.foreach_set('co',co); ob.data.update(); sc.frame_set(1)
    return ob
class Skin:
    """maps pattern (x,y) on the upper panel to the simulated surface"""
    def __init__(s,ob,sg=1):
        me=ob.data; s.R=np.array(ob['rest']).reshape(-1,3); s.co=np.array([v.co[:] for v in me.vertices]); side=list(ob['side'])
        s.F=[tuple(p.vertices) for p,q in zip(me.polygons,side) if q==sg]
        flat=[Vector((x,y,0)) for x,y,_ in s.R]; s.t=BVHTree.FromPolygons(flat,s.F); s.flat=flat
        s.N=np.array([v.normal[:] for v in me.vertices])
    def __call__(s,x,y,off=0):
        p,_,i,_=s.t.find_nearest(Vector((x,y,0))); f=s.F[i]
        a,b,c=[s.flat[k] for k in f]; A,B,C=[Vector(s.co[k]) for k in f]
        q=barycentric_transform(p,a,b,c,A,B,C); n=(Vector(s.N[f[0]])+Vector(s.N[f[1]])+Vector(s.N[f[2]])).normalized()
        if n.z<.2: n=Vector((n.x,n.y,.2)).normalized()
        return q+n*off
def patch(name,poly,skin,off,part,h=.04,puff=0,thick=.016):
    """a flat cloth piece (pocket, placket, patch) laid on the simulated surface"""
    o=[(x,y,'o') for x,y in poly]; dens=[]
    for i,(x,y,_) in enumerate(o):
        dens+=[p for p in seg('l',[(x,y),o[(i+1)%len(o)][:2]],h,'o')]
    v,f=panel(dens,h,[],5); B=np.array([(x,y) for x,y,_ in dens]); d=dist(B,np.array([(p.x,p.y) for p in v]))
    V=[skin(p.x,p.y,off+puff*(1-math.exp(-dd*14))) for p,dd in zip(v,d)]
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],f); ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob)
    at=me.attributes.new('part','FLOAT','FACE'); at.data.foreach_set('value',[part]*len(f))
    uv=me.uv_layers.new(name='uv')
    for l in me.loops: q=v[l.vertex_index]; uv.data[l.index].uv=(q.x/SPAN+.5,q.y/SPAN+.5)
    finish(ob,thick); return ob
def finish(ob,thick=.012,sub=1,offset=0):
    for p in ob.data.polygons: p.use_smooth=True
    if sub: s=ob.modifiers.new('sub','SUBSURF'); s.levels=s.render_levels=sub
    if thick: so=ob.modifiers.new('sol','SOLIDIFY'); so.thickness=thick; so.offset=offset
def tube(name,pts,r,part,caps=True):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; c.use_fill_caps=caps
    s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=4
    for p,q in zip(s.points,pts): p.co=(*q,1)
    ob=bpy.data.objects.new(name,c); bpy.context.scene.collection.objects.link(ob)
    me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob)
    ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob)
    at=me.attributes.new('part','FLOAT','FACE'); at.data.foreach_set('value',[part]*len(me.polygons))
    for p in me.polygons: p.use_smooth=True
    return ob
