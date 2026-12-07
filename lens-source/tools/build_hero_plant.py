"""Clean the TRELLIS hero chilli plant and pot it (written for this project).

  Blender -b --python tools/build_hero_plant.py -- <hero-chilli-raw.glb> <soil dir> <out.glb>

Steps: cut away the generated soil clump, brighten the base colour for the additive SPECS
display, set metallic 0 / roughness 0.55 (TRELLIS GLBs otherwise read as dull metal),
scale to a real 0.80 m plant, and seat it in a bevelled terracotta pot topped with CC0 soil.
Origin = centre of the pot's base, +Y up in glTF.
"""
import math
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
RAW, SOIL, OUT = argv[0], argv[1], argv[2]
PLANT_H, POT_H, POT_R = 0.80, 0.24, 0.16

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=RAW)
meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
plant = bpy.context.view_layer.objects.active
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
plant.parent = None

# --- cut the generated soil clump (bottom of the model) -------------------------------
zs = [v.co.z for v in plant.data.vertices]
zmin, zmax = min(zs), max(zs)
cut = zmin + 0.11 * (zmax - zmin)
bm = bmesh.new()
bm.from_mesh(plant.data)
doomed = [f for f in bm.faces if max(v.co.z for v in f.verts) < cut]
bmesh.ops.delete(bm, geom=doomed, context="FACES")
loose = [v for v in bm.verts if not v.link_faces]
bmesh.ops.delete(bm, geom=loose, context="VERTS")
bm.to_mesh(plant.data)
bm.free()

# --- scale to a real plant, stem base at the pot's soil line ---------------------------
s = PLANT_H / (zmax - cut)
xs = [v.co.x for v in plant.data.vertices]
ys = [v.co.y for v in plant.data.vertices]
cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
for v in plant.data.vertices:
    v.co = Vector(((v.co.x - cx) * s, (v.co.y - cy) * s, (v.co.z - cut) * s + POT_H - 0.03))

# --- brighten and de-metal the material -------------------------------------------------
for mat in plant.data.materials:
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Metallic"].default_value = 0.0
    for link in list(nt.links):
        if link.to_socket in (bsdf.inputs["Metallic"], bsdf.inputs["Roughness"]):
            nt.links.remove(link)
    bsdf.inputs["Roughness"].default_value = 0.55
    for node in nt.nodes:
        if node.type == "TEX_IMAGE" and node.image and any(l.to_socket == bsdf.inputs["Base Color"] for l in node.outputs["Color"].links):
            img = node.image
            w, h = img.size
            px = np.empty(w * h * 4, np.float32)
            img.pixels.foreach_get(px)
            px = px.reshape(-1, 4)
            rgb = px[:, :3]
            lum = rgb @ np.array([0.3, 0.59, 0.11], np.float32)
            lifted = np.clip(rgb * 1.45 + 0.04, 0, 1)
            # keep some saturation: pull toward a leafy green rather than toward grey
            px[:, :3] = np.clip(lifted * 0.9 + (lum[:, None] * 0.0 + np.array([0.06, 0.10, 0.03])), 0, 1)
            new = bpy.data.images.new("hero_albedo", w, h, alpha=True)
            new.pixels.foreach_set(px.ravel())
            new.pack()
            node.image = new


# --- terracotta pot with a bevelled rim, CC0 soil on top --------------------------------
def pot_mesh():
    bm = bmesh.new()
    uv = bm.loops.layers.uv.verify()
    seg = 40
    profile = [  # (radius, z) from the base up, outside then over the rim and down inside
        (POT_R * 0.72, 0.0), (POT_R * 0.74, 0.01), (POT_R * 0.92, POT_H - 0.035), (POT_R * 1.04, POT_H - 0.03),
        (POT_R * 1.06, POT_H - 0.012), (POT_R * 1.04, POT_H), (POT_R * 0.96, POT_H), (POT_R * 0.93, POT_H - 0.02),
    ]
    rings = []
    for r, z in profile:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z))
                      for k in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    bm.faces.new(list(reversed(rings[0])))
    soil = bm.faces.new(rings[-1])
    soil.material_index = 1
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            loop[uv].uv = (co.x / 0.4 + 0.5, co.y / 0.4 + 0.5) if f.material_index == 1 else \
                (math.atan2(co.y, co.x) / (2 * math.pi) + 0.5, co.z / 0.3)
    mesh = bpy.data.meshes.new("Pot")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = p.material_index == 0
    return mesh


terracotta = bpy.data.materials.new("Terracotta")
terracotta.use_nodes = True
tb = terracotta.node_tree.nodes["Principled BSDF"]
tb.inputs["Base Color"].default_value = (0.80, 0.45, 0.30, 1)
tb.inputs["Roughness"].default_value = 0.8
soil = bpy.data.materials.new("PotSoil")
soil.use_nodes = True
sb = soil.node_tree.nodes["Principled BSDF"]
st = soil.node_tree.nodes.new("ShaderNodeTexImage")
st.image = bpy.data.images.load(SOIL + "/brown_mud_dry_diff_1k.png")
soil.node_tree.links.new(st.outputs["Color"], sb.inputs["Base Color"])
sb.inputs["Roughness"].default_value = 0.95
pot = bpy.data.objects.new("Pot", pot_mesh())
pot.data.materials.append(terracotta)
pot.data.materials.append(soil)
bpy.context.scene.collection.objects.link(pot)

bpy.ops.object.select_all(action="DESELECT")
plant.select_set(True)
pot.select_set(True)
bpy.context.view_layer.objects.active = plant
bpy.ops.object.join()
plant.name = "HeroChilli"
tris = sum(len(p.vertices) - 2 for p in plant.data.polygons)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_yup=True, export_apply=True,
                          export_image_format="JPEG")
print(f"exported HeroChilli: {tris} triangles, plant scale {s:.3f}")
