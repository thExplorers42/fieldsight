"""Raised timber bed for the Leaf Scout row (written for this project).

  nice -n 10 Blender -b -t 4 --python tools/build_raised_bed.py -- <soil dir> <timber dir> <out dir>

A 4.6 m x 0.72 m bed edged with two courses of bevelled planks and corner posts, filled with
CC0 soil that crowns gently to the plants' base height (0.27 m) along the centre line, and a
drip line with emitters running along the far side of the soil. Same footprint and origin as
the old soil ridge: centred on x = 0, running from glTF z = 0 to z = -4.6, y = 0 on the floor,
so the plants, map bands and stakes keep their places.

Timber texture: Poly Haven "Weathered Brown Planks" (CC0), lifted for the additive display.
"""
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SOIL, TIMBER, OUT = Path(argv[0]), Path(argv[1]), Path(argv[2])
OUT.mkdir(parents=True, exist_ok=True)

LENGTH, OUTER_HW, BOARD_T = 4.6, 0.36, 0.04
INNER_HW = OUTER_HW - BOARD_T
BOARD_H, COURSES = 0.13, 2           # two courses: rim at 0.26 m
CROWN, EDGE = 0.27, 0.235            # soil height on the centre line and at the boards
POST = 0.07

bpy.ops.wm.read_factory_settings(use_empty=True)
rnd = random.Random(9)


def lifted_image(path, name, gain=1.35, lift=0.05):
    """Load a texture and brighten it: the additive SPECS display drops dark values."""
    img = bpy.data.images.load(str(path))
    w, h = img.size
    px = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(-1, 4)
    px[:, :3] = np.clip(px[:, :3] * gain + lift, 0, 1)
    out = bpy.data.images.new(name, w, h, alpha=False)
    out.pixels.foreach_set(px.ravel())
    out.pack()
    return out


def material(name, base, normal=None, rough=None, roughness=0.8):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Specular IOR Level"].default_value = 0.3
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = base
    nt.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
    if normal:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = bpy.data.images.load(str(normal))
        n.image.colorspace_settings.name = "Non-Color"
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(n.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    if rough:
        r = nt.nodes.new("ShaderNodeTexImage")
        r.image = bpy.data.images.load(str(rough))
        r.image.colorspace_settings.name = "Non-Color"
        nt.links.new(r.outputs["Color"], bsdf.inputs["Roughness"])
    return m


timber = material("Timber", lifted_image(TIMBER / "weathered_brown_planks_diff_1k.png", "timber_lifted"),
                  TIMBER / "weathered_brown_planks_nor_gl_1k.png", TIMBER / "weathered_brown_planks_rough_1k.png")
soil = material("BedSoil", lifted_image(SOIL / "brown_mud_dry_diff_1k.png", "soil_lifted", 1.1, 0.02),
                SOIL / "brown_mud_dry_nor_gl_1k.png", SOIL / "brown_mud_dry_rough_1k.png", 0.95)
drip = bpy.data.materials.new("DripLine")
drip.use_nodes = True
db = drip.node_tree.nodes["Principled BSDF"]
db.inputs["Base Color"].default_value = (0.20, 0.22, 0.22, 1)  # black poly pipe, lifted so it still reads
db.inputs["Roughness"].default_value = 0.45


def box_uv(obj, scale=2.0, v_offset=0.0):
    """Box-project UVs so the plank grain runs along each board's length."""
    me = obj.data
    while me.uv_layers:  # the cube primitive brings its own map; keep exactly one "UVMap" so the join lines up
        me.uv_layers.remove(me.uv_layers[0])
    uv = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        n = poly.normal
        for li in poly.loop_indices:
            co = obj.matrix_world @ me.vertices[me.loops[li].vertex_index].co
            if abs(n.x) >= max(abs(n.y), abs(n.z)):
                u, v = co.y, co.z
            elif abs(n.y) >= abs(n.z):
                u, v = co.x, co.z
            else:
                u, v = (co.y, co.x) if abs(co.x) > INNER_HW - 0.01 else (co.x, co.y)
            uv.data[li].uv = (u / scale, v / scale + v_offset)


def board(name, size, centre, v_offset):
    bpy.ops.mesh.primitive_cube_add(size=1, location=centre)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    bev = o.modifiers.new("bevel", "BEVEL")
    bev.width, bev.segments, bev.limit_method = 0.006, 2, "ANGLE"
    bpy.ops.object.modifier_apply(modifier="bevel")
    box_uv(o, 2.0, v_offset)
    o.data.materials.append(timber)
    for p in o.data.polygons:
        p.use_smooth = False
    return o


# Blender axes: +Y runs down the row (glTF -Z), +Z up.
parts = []
for c in range(COURSES):
    z = BOARD_H * (c + 0.5)
    for side in (-1, 1):
        parts.append(board(f"Side{c}{side}", (BOARD_T, LENGTH, BOARD_H - 0.004),
                           (side * (OUTER_HW - BOARD_T / 2), LENGTH / 2, z), rnd.random()))
    for end in (0, 1):
        y = BOARD_T / 2 if end == 0 else LENGTH - BOARD_T / 2
        parts.append(board(f"End{c}{end}", (2 * INNER_HW, BOARD_T, BOARD_H - 0.004), (0, y, z), rnd.random()))
for sx in (-1, 1):
    for y in (POST / 2 - 0.01, LENGTH / 2, LENGTH - POST / 2 + 0.01):
        parts.append(board("Post", (POST, POST, COURSES * BOARD_H + 0.02),
                           (sx * (OUTER_HW - POST / 2 + 0.008), y, (COURSES * BOARD_H + 0.02) / 2), rnd.random()))

# soil fill: flat crown across the plant line, easing down to the boards, with a little tilth
bm = bmesh.new()
uvl = bm.loops.layers.uv.new("UVMap")
nx, ny = 16, 92
rows = []
for j in range(ny + 1):
    y = BOARD_T + (LENGTH - 2 * BOARD_T) * j / ny
    row = []
    for i in range(nx + 1):
        x = -INNER_HW + 2 * INNER_HW * i / nx
        t = max(0.0, (abs(x) - 0.20) / (INNER_HW - 0.20))
        h = CROWN - (CROWN - EDGE) * (t * t * (3 - 2 * t))
        h += 0.004 * math.sin(9.1 * y + 2.0 * x) + 0.003 * math.sin(23.3 * y - 7.7 * x) + rnd.uniform(-0.002, 0.002)
        row.append(bm.verts.new((x, y, h)))
    rows.append(row)
for j in range(ny):
    for i in range(nx):
        f = bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
        for loop in f.loops:
            co = loop.vert.co
            loop[uvl].uv = (co.x / 0.7 + 0.5, co.y / 0.7)
me = bpy.data.meshes.new("BedSoil")
bm.to_mesh(me)
bm.free()
fill = bpy.data.objects.new("BedSoil", me)
fill.data.materials.append(soil)
bpy.context.scene.collection.objects.link(fill)
for p in me.polygons:
    p.use_smooth = True
parts.append(fill)

# drip line with emitters along the far side of the soil (where the map's drip glow sits)
bm = bmesh.new()
x = 0.13
pipe_pts = [Vector((x, y, CROWN - 0.002 + 0.009)) for y in np.linspace(0.02, LENGTH - 0.02, 2)]
ring = 8
r = 0.008
prev = None
for k, p in enumerate(pipe_pts):
    cur = [bm.verts.new(p + Vector((r * math.cos(2 * math.pi * a / ring), 0, r * math.sin(2 * math.pi * a / ring))))
           for a in range(ring)]
    if prev:
        for a in range(ring):
            bm.faces.new((prev[a], prev[(a + 1) % ring], cur[(a + 1) % ring], cur[a]))
    prev = cur
for y in np.arange(0.15, LENGTH - 0.1, 0.30):  # emitters every 30 cm
    c = Vector((x, y, CROWN + 0.007))
    bmesh.ops.create_cube(bm, size=0.018, matrix=Matrix.Translation(c))
me = bpy.data.meshes.new("DripLine")
bm.to_mesh(me)
bm.free()
pipe = bpy.data.objects.new("DripLine", me)
pipe.data.materials.append(drip)
bpy.context.scene.collection.objects.link(pipe)
parts.append(pipe)

bpy.ops.object.select_all(action="DESELECT")
for o in parts:
    o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
bed = bpy.context.view_layer.objects.active
bed.name = "RaisedBed"
tris = sum(len(p.vertices) - 2 for p in bed.data.polygons)
bpy.ops.export_scene.gltf(filepath=str(OUT / "RaisedBed.glb"), export_format="GLB", use_selection=True,
                          export_yup=True, export_apply=True, export_image_format="JPEG")
sys.path.insert(0, str(Path(__file__).parent))
from glb_utils import strip_specular  # noqa: E402

strip_specular(OUT / "RaisedBed.glb")
print(f"exported RaisedBed: {tris} triangles")
