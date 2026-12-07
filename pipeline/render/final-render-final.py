# Final sprite batch for SIDES Toy Arena cast — v2 variety roster.
# Renders posed, Freestyle-inked, transparent PNGs into the app's assets dir.
import sys, math, os
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))    # sides/pipeline/render
ROOT = os.path.dirname(os.path.dirname(HERE))        # sides/
OUT = os.path.join(ROOT, 'src/client/assets/kenney/characters')
os.makedirs(OUT, exist_ok=True)
ASSETS = os.path.join(os.path.dirname(HERE), 'assets-anim-chars')
PROTO = os.path.join(ASSETS, 'protagonists')
SURV = os.path.join(ASSETS, 'survivors')
ADIR = PROTO + '/Animations/GLB format'
ZOMBIE = SURV + '/Skins/zombieA.png'
SURVM = SURV + '/Skins/survivorMaleB.png'
SURVF = SURV + '/Skins/survivorFemaleA.png'
SURVZ = SURV + '/Skins/zombieC.png'

# character -> (mesh, skin, tint(r,g,b) or None)
# One base mesh for the whole cast (character-large) so head-to-body
# proportions stay consistent; characters are told apart by painted skins.
CAST = {
    'ember':   ('character-large.glb', PROTO + '/Skins/skater-warm.png', None),
    'tide':    ('character-large.glb', PROTO + '/Skins/adventurer-camp.png', None),
    'wildling': ('character-large.glb', ZOMBIE, (0.55, 0.95, 0.55)),
    'ember-b': ('character-large.glb', PROTO + '/Skins/criminal-ember.png', None),
    'ember-c': ('character-large.glb', SURV + '/Skins/survivorMaleB-ember.png', None),
    'ember-d': ('character-large.glb', SURV + '/Skins/survivorFemale-ember.png', None),
    'tide-b':  ('character-large.glb', PROTO + '/Skins/skater-tide.png', None),
    'tide-c':  ('character-large.glb', SURVZ, (0.62, 0.45, 1.0)),
    'tide-d':  ('character-large.glb', PROTO + '/Skins/cyborg-feminine.png', None),
}
# game action -> (animation, frame)
ALL9 = {
    'idle':    ('idle.glb', 0),
    'strike':  ('punch.glb', 10),
    'guard':   ('crouch.glb', 8),
    'trick':   ('kick.glb', 12),
    'victory': ('attack.glb', 6),
    'defeat':  ('death.glb', 16),
    'flex':    ('punch.glb', 16),
    'flee':    ('run.glb', 8),
    'stagger': ('death.glb', 8),
}
ROSTER9 = ['idle', 'victory', 'flex', 'defeat', 'guard']
LOSER5 = ['idle', 'defeat', 'stagger', 'flee', 'guard']
POSE_SETS = {
    'ember': ALL9, 'tide': ALL9, 'wildling': ALL9,
    'ember-b': ROSTER9, 'ember-c': ROSTER9, 'ember-d': ROSTER9,
    'tide-b': ROSTER9, 'tide-c': ROSTER9, 'tide-d': ROSTER9,
}

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.render.film_transparent = True
scene.render.resolution_x = 400
scene.render.resolution_y = 400
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'

# Freestyle ink
scene.render.use_freestyle = True
scene.render.line_thickness_mode = 'ABSOLUTE'
vl = scene.view_layers[0]
vl.use_freestyle = True
fs = vl.freestyle_settings
for ls in list(fs.linesets):
    fs.linesets.remove(ls)
ls = fs.linesets.new('ink')
ls.select_silhouette = True
ls.select_border = True
style = ls.linestyle
style.color = (0.02, 0.015, 0.055)
style.thickness = 3.0

world = bpy.data.worlds.new('w')
world.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.65
scene.world = world

sun_data = bpy.data.lights.new('sun', 'SUN')
sun_data.energy = 3.2
sun_data.angle = math.radians(15)
sun = bpy.data.objects.new('sun', sun_data)
scene.collection.objects.link(sun)
sun.rotation_euler = (math.radians(50), math.radians(15), math.radians(5))

cam_data = bpy.data.cameras.new('cam')
cam_data.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

def clear_scene():
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'ARMATURE'):
            bpy.data.objects.remove(o, do_unlink=True)
    for blk in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.actions, bpy.data.armatures):
        for item in list(blk):
            try:
                blk.remove(item)
            except ReferenceError:
                pass

def load_character(mesh_file, skin_file, tint):
    bpy.ops.import_scene.gltf(filepath=f'{PROTO}/Models/GLB format/{mesh_file}')
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.materials) == 0]:
        bpy.data.objects.remove(o, do_unlink=True)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.materials) > 0]
    img = bpy.data.images.load(skin_file)
    for m in meshes[0].data.materials:
        nt = m.node_tree
        bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = img
        tex.interpolation = 'Closest'
        color_out = tex.outputs['Color']
        if tint:
            hsv = nt.nodes.new('ShaderNodeHueSaturation')
            hsv.inputs['Saturation'].default_value = 0.55
            hsv.inputs['Value'].default_value = 0.9
            nt.links.new(color_out, hsv.inputs['Color'])
            mix = nt.nodes.new('ShaderNodeMixRGB')
            mix.blend_type = 'MULTIPLY'
            mix.inputs['Fac'].default_value = 1.0
            mix.inputs['Color2'].default_value = (*tint, 1)
            nt.links.new(hsv.outputs['Color'], mix.inputs['Color1'])
            color_out = mix.outputs['Color']
        nt.links.new(color_out, bsdf.inputs['Base Color'])
    return arm, meshes

def frame_scene(meshes):
    mins, maxs = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for o in meshes:
        for c in o.bound_box:
            wc = o.matrix_world @ Vector(c)
            mins = Vector(map(min, mins, wc)); maxs = Vector(map(max, maxs, wc))
    center = (mins + maxs) / 2
    height = maxs.z - mins.z
    cam_data.ortho_scale = height * 1.22
    dist = height * 3
    ang, elev = math.radians(25), math.radians(6)
    cam.location = (center.x + dist * math.sin(ang), center.y - dist * math.cos(ang), center.z + dist * math.sin(elev))
    cam.rotation_euler = (center - Vector(cam.location)).to_track_quat('-Z', 'Y').to_euler()

def bind_action(arm, action_name):
    before_acts = set(bpy.data.actions)
    before_objs = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f'{ADIR}/{action_name}')
    want = [a for a in bpy.data.actions if a not in before_acts and a.frame_range[1] - a.frame_range[0] > 0.5]
    if not want:
        raise RuntimeError(f'no action in {action_name}')
    arm.animation_data_create()
    arm.animation_data.action = want[0]
    if hasattr(arm.animation_data, 'action_slot') and len(want[0].slots):
        arm.animation_data.action_slot = want[0].slots[0]
    # remove EVERY object the anim GLB import created — keep only our model
    for o in set(bpy.data.objects) - before_objs:
        bpy.data.objects.remove(o, do_unlink=True)

only = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
for char, (mesh_f, skin_f, tint) in CAST.items():
    if only and char not in only:
        continue
    clear_scene()
    arm, meshes = load_character(mesh_f, skin_f, tint)
    frame_scene(meshes)
    for pose in POSE_SETS[char]:
        anim, frame = ALL9[pose]
        bind_action(arm, anim)
        scene.frame_set(frame)
        scene.render.filepath = f'{OUT}/{char}-{pose}.png'
        bpy.ops.render.render(write_still=True)
        print('OK', char, pose)
print('DONE')