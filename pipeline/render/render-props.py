# Desert scenery props for the SIDES night-desert aftermath scene.
# Same render conventions as the cast sprites (Freestyle ink, flat sun,
# ortho 25°/6°, transparent 400px) so props match the characters exactly.
# Geometry is primitive-built (cylinders/spheres/icospheres, flat-shaded)
# for the chunky toy look — no sculpting, no textures.
import math
import os
import random

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(os.path.dirname(HERE), 'assets-anim-chars')
OUT = os.path.join(
    os.path.dirname(os.path.dirname(HERE)),
    'src/client/assets/kenney/desert',
)
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.render.film_transparent = True
scene.render.resolution_x = 400
scene.render.resolution_y = 400
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'

# Freestyle ink — identical to the cast pipeline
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
ls.linestyle.color = (0.02, 0.015, 0.055)
ls.linestyle.thickness = 3.0

world = bpy.data.worlds.new('w')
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

GREEN = (0.09, 0.42, 0.15, 1.0)   # deep desert green (compensates the bright sun rig)
ROCK = (0.30, 0.23, 0.33, 1.0)    # dark purple-grey night rock
BUSH = (0.45, 0.30, 0.15, 1.0)    # dry tan brush


def material(name, color):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = color
    bsdf.inputs['Roughness'].default_value = 1.0
    return mat


def clear_objects():
    for o in list(bpy.data.objects):
        if o.type == 'MESH':
            bpy.data.objects.remove(o, do_unlink=True)


def cylinder(r, depth, loc, rot=(0, 0, 0), verts=12):
    bpy.ops.mesh.primitive_cylinder_add(
        radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    return bpy.context.active_object


def sphere(r, loc):
    bpy.ops.mesh.primitive_uv_sphere_add(
        radius=r, location=loc, segments=12, ring_count=8)
    return bpy.context.active_object


def join(objs, mat):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    merged = bpy.context.active_object
    merged.data.materials.clear()
    merged.data.materials.append(mat)
    return merged


def cactus(mat, trunk_h, arms):
    """Saguaro: trunk + rounded cap + optional arms (each: out, up)."""
    r = 0.30
    parts = [cylinder(r, trunk_h, (0, 0, trunk_h / 2)),
             sphere(r, (0, 0, trunk_h))]
    for side, z0, reach, rise in arms:
        parts.append(cylinder(0.16, reach, (side * (r + reach / 2 - 0.06), 0, z0),
                              rot=(0, math.pi / 2, 0)))
        parts.append(sphere(0.16, (side * (r + reach - 0.06), 0, z0)))
        parts.append(cylinder(0.16, rise, (side * (r + reach - 0.06), 0, z0 + rise / 2)))
        parts.append(sphere(0.16, (side * (r + reach - 0.06), 0, z0 + rise)))
    return join(parts, mat)


def rock(mat, seed, sx=1.0, sy=1.0, sz=0.62, loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=1.0, subdivisions=2, location=loc)
    obj = bpy.context.active_object
    rng = random.Random(seed)
    for v in obj.data.vertices:
        v.co += v.co.normalized() * rng.uniform(-0.16, 0.16)
    obj.scale = (sx, sy, sz)
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj


def rock_stack(mat):
    """Desert formation: three boulders balanced on top of each other."""
    base = rock(mat, seed=11, sx=1.15, sy=0.95, sz=0.62, loc=(0, 0, 0.55))
    mid = rock(mat, seed=23, sx=0.72, sy=0.68, sz=0.58, loc=(0.14, 0.05, 1.5))
    top = rock(mat, seed=37, sx=0.42, sy=0.40, sz=0.40, loc=(-0.08, -0.02, 2.3))
    return join([base, mid, top], mat)


def bush(mat):
    """Dry brush: thin stems radiating from a base point, leaning outward."""
    from mathutils import Matrix
    rng = random.Random(7)
    parts = []
    for i in range(7):
        ang = i * (2 * math.pi / 7) + rng.uniform(-0.25, 0.25)
        tilt = rng.uniform(0.45, 0.85)  # radians from vertical
        length = rng.uniform(0.8, 1.2)
        obj = cylinder(0.035, length, (0, 0, 0), verts=6)
        # move the stem's origin to its base, then tilt outward around local Y
        obj.data.transform(Matrix.Translation((0, 0, length / 2)))
        obj.rotation_euler = (0, tilt, ang)
        parts.append(obj)
    return join(parts, mat)


def frame_and_render(objs, name):
    mins, maxs = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for o in objs:
        for c in o.bound_box:
            wc = o.matrix_world @ Vector(c)
            mins = Vector(map(min, mins, wc))
            maxs = Vector(map(max, maxs, wc))
    span = max(maxs.z - mins.z, maxs.x - mins.x, maxs.y - mins.y)
    cam_data.ortho_scale = span * 1.24
    # bottom-anchor: the object's feet sit ~3% above the canvas bottom, so
    # CSS `bottom` placement grounds it instead of leaving it floating in a
    # centered transparent canvas
    target = Vector(((mins.x + maxs.x) / 2, (mins.y + maxs.y) / 2,
                     mins.z + (maxs.z - mins.z) / 2 + 0.03 * span * 1.24))
    dist = span * 3
    ang, elev = math.radians(25), math.radians(6)
    cam.location = (target.x + dist * math.sin(ang), target.y - dist * math.cos(ang),
                    target.z + dist * math.sin(elev))
    cam.rotation_euler = (target - Vector(cam.location)).to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = os.path.join(OUT, f'{name}.png')
    bpy.ops.render.render(write_still=True)
    print('OK', name)


mat_green = material('cactus', GREEN)
mat_rock = material('rock', ROCK)
mat_bush = material('bush', BUSH)

# tall saguaro: two arms at different heights
clear_objects()
o = cactus(mat_green, 3.0, [(-1, 1.9, 0.55, 0.9), (1, 1.4, 0.45, 0.6)])
frame_and_render([o], 'desert-cactus-tall')

# mid saguaro: one arm
clear_objects()
o = cactus(mat_green, 2.1, [(1, 1.2, 0.5, 0.7)])
frame_and_render([o], 'desert-cactus-mid')

# baby cactus: stubby, no arms
clear_objects()
o = cactus(mat_green, 1.1, [])
frame_and_render([o], 'desert-cactus-baby')

# desert rock formation: three balanced boulders
clear_objects()
o = rock_stack(mat_rock)
frame_and_render([o], 'desert-rock-stack')

# dry brush
clear_objects()
o = bush(mat_bush)
frame_and_render([o], 'desert-bush')

print('DONE')