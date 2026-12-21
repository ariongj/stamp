import sys; sys.path.insert(0,'.')
from shapes import *
shape,view=sys.argv[1:3]; RES=int(sys.argv[3]) if len(sys.argv)>3 else 1000; SPP=int(sys.argv[4]) if len(sys.argv)>4 else 48
OUT=os.environ.get('OUT','cache'); t0=time.time(); objs=build(shape,view); print('built',shape,view,round(time.time()-t0,1))
sc=bpy.context.scene; vl=bpy.context.view_layer
b=bump(shape,view); im=bpy.data.images.new('bump',R,R,float_buffer=True,is_data=True); buf=np.ones((R,R,4),np.float32); buf[...,:3]=b[::-1,:,None]; im.pixels.foreach_set(buf.ravel()); im.update()
def mat(kind):
    m=bpy.data.materials.new(kind); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']
    p.inputs['Roughness'].default_value={'cloth':.92,'shell':.42,'metal':.32}[kind]
    if kind=='cloth': p.inputs['Sheen Weight'].default_value=.07; p.inputs['Sheen Roughness'].default_value=.6
    if kind=='shell': p.inputs['Specular IOR Level'].default_value=.45
    uv=n.new('ShaderNodeUVMap'); uv.uv_map='uv'
    if kind!='metal':
        tx=n.new('ShaderNodeTexImage'); tx.image=im; l.new(uv.outputs[0],tx.inputs[0]); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=.045; l.new(tx.outputs[0],bp.inputs['Height']); last=bp
        if shape=='sherpa':
            vo=n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=26; tc=n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'],vo.inputs['Vector']); b2=n.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=.9; b2.inputs['Distance'].default_value=.05; b2.invert=True; l.new(vo.outputs[0],b2.inputs['Height']); l.new(bp.outputs[0],b2.inputs['Normal']); last=b2
        l.new(last.outputs[0],p.inputs['Normal'])
    a=n.new('ShaderNodeOutputAOV'); a.aov_name='puv'; l.new(uv.outputs[0],a.inputs[0])
    at=n.new('ShaderNodeAttribute'); at.attribute_name='part'
    for i in range(1,9):
        c=n.new('ShaderNodeMath'); c.operation='COMPARE'; c.inputs[1].default_value=i; c.inputs[2].default_value=.3; l.new(at.outputs['Fac'],c.inputs[0]); o=n.new('ShaderNodeOutputAOV'); o.aov_name=f'm{i}'; l.new(c.outputs[0],o.inputs[1])
    return m
M={k:mat(k) for k in('cloth','shell','metal')}; main=M['shell'] if shape in('wind','puffer') else M['cloth']
for o in objs: o.data.materials.clear(); o.data.materials.append(M['metal'] if o.name.startswith(('tip','pull')) else M['cloth'] if o.name.startswith('zip') else main)
if shape=='sherpa':
    g=objs[0]; tx=bpy.data.textures.new('n','CLOUDS'); tx.noise_scale=.055; d=g.modifiers.new('d','DISPLACE'); d.texture=tx; d.strength=.055; d.mid_level=.5
fm=bpy.data.materials.new('floor'); fm.use_nodes=True; p=fm.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.80,.785,.75,1); p.inputs['Roughness'].default_value=1; p.inputs['Specular IOR Level'].default_value=0; bpy.data.objects['floor'].data.materials.append(fm)
al=vl.aovs.add(); al.name='puv'; al.type='COLOR'
for i in range(1,9): a=vl.aovs.add(); a.name=f'm{i}'; a.type='VALUE'
xs=[];ys=[]
for o in objs:
    for v in o.data.vertices: xs.append(v.co.x); ys.append(v.co.y)
cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; sp=max(max(xs)-min(xs),max(ys)-min(ys))*1.13
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); cam.location=(cx+.02,cy-.03,8); cam.data.type='ORTHO'; cam.data.ortho_scale=sp; sc.camera=cam
def area(loc,size,e):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-6,6,6.4),3.0,1350); area((5,-3,7),5,170)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
sc.render.engine='CYCLES'; c=sc.cycles; c.samples=SPP; c.use_denoising=True; c.max_bounces=4; c.diffuse_bounces=2; c.glossy_bounces=1; c.caustics_reflective=c.caustics_refractive=False; sc.render.use_persistent_data=True
sc.render.resolution_x=sc.render.resolution_y=RES; sc.view_settings.view_transform='Raw'; sc.render.image_settings.media_type='MULTI_LAYER_IMAGE'; sc.render.image_settings.file_format='OPEN_EXR_MULTILAYER'; sc.render.image_settings.color_depth='32'
for tag,al in(('b',.02),('w',.78)):
    for m in M.values(): m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(al,al,al,1)
    sc.render.filepath=os.path.abspath(f'{OUT}/{shape}-{view}-{tag}.exr'); t=time.time(); bpy.ops.render.render(write_still=True); print('render',tag,round(time.time()-t,1))
print('done',shape,view,round(time.time()-t0,1))
