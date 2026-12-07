"""Leaf Scout row assets, built from scratch in Blender (written for this project).

  Blender -b --python tools/build_row_assets.py -- <assets-src dir> <out dir>

Everything is modelled in metres at real scale and exported as one GLB per object:
  ChilliPlantA/B/C   seeded young chilli plants: tapered stems that fork, alpha-card leaves
                     cut from a CC0 leaf scan, petioles and a few hanging chillies
  TargetHealthy/Spots/Yellowing
                     the leaf under scrutiny (stalk end at the origin, tip +Y, face +Z in glTF)
  SoilRow            a planted soil ridge with CC0 PBR soil, drip line and a contact shadow

The plants leave an empty slot on the aisle side (−X) between 0.66 m and 0.94 m: the
Lens puts the target leaf there, so nothing hides the leaf the grower is checking.
Colours stay mid-to-bright because the SPECS display is additive (dark = transparent).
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
SRC, OUT = Path(argv[0]), Path(argv[1])
OUT.mkdir(parents=True, exist_ok=True)
TEX = SRC / "textures"
SOIL = SRC / "cc0" / "brown_mud_dry"
LEAF_NORMAL = SRC / "cc0" / "Leaf001" / "Leaf001_1K-PNG_NormalGL.png"

# ----------------------------------------------------------------------------- scene helpers


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def image(path):
    return bpy.data.images.load(str(path), check_existing=True)


def principled(name, color=None, rough=0.6, metal=0.0, tex=None, normal=None, rough_tex=None,
               alpha_clip=False, tex_scale=None, spec=0.4):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Specular IOR Level"].default_value = spec
    if color is not None:
        bsdf.inputs["Base Color"].default_value = (*color, 1)
    if tex is not None:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = image(tex)
        nt.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
        if alpha_clip:
            # glTF exporter reads "alpha > 0.5" as alphaMode MASK with cutoff 0.5
            gt = nt.nodes.new("ShaderNodeMath")
            gt.operation = "GREATER_THAN"
            gt.inputs[1].default_value = 0.5
            nt.links.new(t.outputs["Alpha"], gt.inputs[0])
            nt.links.new(gt.outputs[0], bsdf.inputs["Alpha"])
            m.blend_method = "CLIP" if hasattr(m, "blend_method") else None
    if rough_tex is not None:
        r = nt.nodes.new("ShaderNodeTexImage")
        r.image = image(rough_tex)
        r.image.colorspace_settings.name = "Non-Color"
        nt.links.new(r.outputs["Color"], bsdf.inputs["Roughness"])
    if normal is not None:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = image(normal)
        n.image.colorspace_settings.name = "Non-Color"
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(n.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    m.use_backface_culling = False
    return m


def new_object(name, bm, materials, smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for mat in materials:
        mesh.materials.append(mat)
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def export(name, objects, image_format="AUTO"):
    """One GLB per call. Several objects stay separate nodes and share their textures."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    tris = sum(len(p.vertices) - 2 for o in objects for p in o.data.polygons)
    bpy.ops.export_scene.gltf(filepath=str(OUT / f"{name}.glb"), export_format="GLB", use_selection=True,
                              export_yup=True, export_apply=True, export_image_format=image_format)
    strip_specular(OUT / f"{name}.glb")
    print(f"exported {name}: {len(objects)} node(s), {tris} triangles")


def strip_specular(path):
    """Drop KHR_materials_specular: Lens Studio rendered its >1 colour factors as magenta."""
    import json
    import struct
    b = path.read_bytes()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    for m in j.get("materials", []):
        m.pop("extensions", None)
    used = [e for e in j.get("extensionsUsed", []) if e != "KHR_materials_specular"]
    j.pop("extensionsUsed", None)
    if used:
        j["extensionsUsed"] = used
    s = json.dumps(j, separators=(",", ":")).encode()
    s += b" " * ((4 - len(s) % 4) % 4)
    out = b[:12] + struct.pack("<I", len(s)) + b"JSON" + s + b[20 + n:]
    path.write_bytes(out[:8] + struct.pack("<I", len(out)) + out[12:])


# ----------------------------------------------------------------------------- geometry


def tube(bm, points, radii, segments=8, uv_v=None):
    """Smooth tube through points (Blender Z-up), radius per point, capped at the top."""
    rings = []
    prev_side = None
    for i, p in enumerate(points):
        t = (points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]).normalized()
        if prev_side is None:
            ref = Vector((1, 0, 0)) if abs(t.x) < 0.9 else Vector((0, 1, 0))
            side = t.cross(ref).normalized()
        else:  # parallel transport keeps the rings from twisting
            side = (prev_side - t * prev_side.dot(t)).normalized()
        prev_side = side
        up = t.cross(side)
        ring = []
        for k in range(segments):
            a = 2 * math.pi * k / segments
            ring.append(bm.verts.new(p + (side * math.cos(a) + up * math.sin(a)) * radii[i]))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for k in range(segments):
            bm.faces.new((a[k], a[(k + 1) % segments], b[(k + 1) % segments], b[k]))
    bm.faces.new(rings[-1])


def leaf_card(bm, origin, tip_dir, normal, blade_len, u0, u1, droop=0.25, fold=0.18, mat_index=0,
              uv_layer=None):
    """A bent quad-grid leaf. The texture column [u0,u1] x [0,1] holds one leaf whose stalk
    end sits at v=0.13 and tip at v=0.90; the card is placed so the stalk end is at origin."""
    tip_dir = tip_dir.normalized()
    side = tip_dir.cross(normal).normalized()
    normal = side.cross(tip_dir).normalized()
    total = blade_len / 0.77
    width = total * (u1 - u0)  # texture columns are 512 x 1024 per leaf
    nx, ny = 4, 8
    grid = []
    for j in range(ny + 1):
        v = j / ny
        along = (v - 0.13) * total
        row = []
        for i in range(nx + 1):
            u = i / nx
            across = (u - 0.5) * width
            t = max(0.0, along / blade_len)
            lift = fold * abs(across) - droop * blade_len * t * t   # V fold along the midrib, arched blade
            p = origin + tip_dir * along + side * across + normal * lift
            row.append((bm.verts.new(p), (u0 + (u1 - u0) * u, v)))
        grid.append(row)
    uv = bm.loops.layers.uv.verify()
    for j in range(ny):
        for i in range(nx):
            quad = (grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i])
            f = bm.faces.new([q[0] for q in quad])
            f.material_index = mat_index
            for loop, q in zip(f.loops, quad):
                loop[uv].uv = q[1]


def chilli(bm, at, hang_dir, length, radius, mat_index):
    pts, rads = [], []
    for k in range(9):
        t = k / 8
        bend = hang_dir * (0.25 * length * t * t)
        pts.append(at + Vector((0, 0, -length * t)) + bend)
        rads.append(radius * (0.55 + 0.6 * math.sin(math.pi * min(1.0, t * 1.4) * 0.5)) * (1 - t * 0.85) + 0.0008)
    start = len(bm.faces)
    tube(bm, pts, rads, segments=8)
    bm.faces.ensure_lookup_table()
    for f in bm.faces[start:]:
        f.material_index = mat_index


def chilli_plant(name, seed, mats):
    """Young chilli plant ~1 m tall. Material slots: 0 stem, 1 leaf, 2 green chilli, 3 red chilli."""
    rnd = random.Random(seed)
    bm = bmesh.new()
    height = rnd.uniform(0.96, 1.02)
    fork = rnd.uniform(0.38, 0.46)
    # main stem up to the fork, then 2-3 branches that rise and spread
    base = Vector((0, 0, 0))
    stem = [base + Vector((rnd.uniform(-0.01, 0.01), rnd.uniform(-0.01, 0.01), fork * k / 6)) for k in range(7)]
    branches = [stem]
    n_br = rnd.choice([2, 3, 3])
    for b in range(n_br):
        yaw = rnd.uniform(0, 2 * math.pi) if b == 0 else branches_yaw + 2 * math.pi * b / n_br + rnd.uniform(-0.4, 0.4)
        if b == 0:
            branches_yaw = yaw
        top = height * rnd.uniform(0.9, 1.0)
        spread = rnd.uniform(0.10, 0.17)
        pts = [stem[-1]]
        for k in range(1, 9):
            t = k / 8
            out = spread * math.sin(t * math.pi * 0.55)
            pts.append(stem[-1] + Vector((math.cos(yaw) * out, math.sin(yaw) * out, (top - fork) * t)))
        branches.append(pts)
        # one or two side shoots from the middle of each branch make the plant bushy
        for s in range(rnd.choice([1, 2])):
            k0 = rnd.randint(2, 5)
            sy = yaw + rnd.choice([-1, 1]) * rnd.uniform(0.6, 1.2)
            sl = rnd.uniform(0.16, 0.26)
            shoot = [pts[k0]]
            for k in range(1, 6):
                t = k / 5
                shoot.append(pts[k0] + Vector((math.cos(sy) * sl * 0.8 * t, math.sin(sy) * sl * 0.8 * t, sl * 0.75 * t - 0.03 * t * t)))
            branches.append(shoot)
    # stem material slot 0
    tube(bm, stem, [0.011 - 0.003 * k / 6 for k in range(7)], segments=10)
    for br in branches[1:]:
        n = len(br)
        tube(bm, br, [(0.0075 if n == 9 else 0.005) * (1 - 0.6 * k / (n - 1)) for k in range(n)], segments=8)
    leaf_faces_start = len(bm.faces)

    # leaves alternate up each branch (and the upper main stem)
    def in_aisle_slot(p, d, size=0.0):
        """True if the leaf's attachment, middle or tip enters the target leaf's window:
        aisle side (-X), 0.60-1.02 m high, within 0.22 m either side of the row line."""
        for f in (0.0, 0.5, 1.0):
            q = p + d * (size * f + 0.03 * (f > 0))
            if q.x < 0.02 and 0.60 < q.z < 1.02 and abs(q.y) < 0.22:
                return True
        return False

    leaf_specs = []
    golden = math.radians(137.5)
    for bi, br in enumerate(branches):
        z0 = 0.12 if bi == 0 else fork + 0.02
        n = 7 if bi == 0 else (rnd.randint(14, 18) if len(br) == 9 else rnd.randint(6, 9))
        phase = rnd.uniform(0, 2 * math.pi)
        for k in range(n):
            t = (k + 0.5) / n
            idx = t * (len(br) - 1)
            i0 = int(idx)
            i1 = min(i0 + 1, len(br) - 1)
            p = br[i0].lerp(br[i1], idx - i0)
            if p.z < z0:
                continue
            yaw = phase + golden * k + rnd.uniform(-0.25, 0.25)
            el = math.radians(rnd.uniform(18, 42) + 18 * (p.z / height))
            d = Vector((math.cos(yaw) * math.cos(el), math.sin(yaw) * math.cos(el), math.sin(el)))
            size = rnd.uniform(0.13, 0.19) * (1.15 - 0.4 * (p.z / height) ** 2)
            if in_aisle_slot(p, d, size):
                continue
            leaf_specs.append((p, d, size))
    # a crown of small young leaves at each branch tip
    for br in branches[1:]:
        for k in range(4):
            yaw = rnd.uniform(0, 2 * math.pi)
            el = math.radians(rnd.uniform(45, 65))
            d = Vector((math.cos(yaw) * math.cos(el), math.sin(yaw) * math.cos(el), math.sin(el)))
            size = rnd.uniform(0.06, 0.09)
            if not in_aisle_slot(br[-1], d, size):
                leaf_specs.append((br[-1], d, size))

    for p, d, size in leaf_specs:
        petiole = rnd.uniform(0.025, 0.04)
        flat = Vector((d.x, d.y, 0)).normalized()
        pet_end = p + flat * petiole + Vector((0, 0, petiole * 0.35))
        start = len(bm.faces)
        tube(bm, [p, p.lerp(pet_end, 0.5) + Vector((0, 0, 0.004)), pet_end], [0.0028, 0.0022, 0.0018], segments=5)
        bm.faces.ensure_lookup_table()
        for f in bm.faces[start:]:
            f.material_index = 0
        up = Vector((0, 0, 1))
        normal = (up - d * up.dot(d)).normalized()
        roll = rnd.uniform(-0.35, 0.35)
        normal = (Matrix.Rotation(roll, 3, d) @ normal).normalized()
        column = rnd.choice([(0.0, 0.5), (0.5, 1.0)])
        leaf_card(bm, pet_end, d, normal, size, *column, droop=rnd.uniform(0.15, 0.35),
                  fold=rnd.uniform(0.10, 0.22), mat_index=1)

    # a few chillies hanging under the canopy (never in the aisle slot)
    for k in range(rnd.randint(2, 4)):
        br = branches[1 + k % (len(branches) - 1)]
        if len(br) < 9:
            continue
        p = br[rnd.randint(2, 5)]
        out = Vector((p.x, p.y, 0))
        if out.length < 1e-3 or math.degrees(math.atan2(p.y, p.x)) % 360 > 120 and math.degrees(math.atan2(p.y, p.x)) % 360 < 240:
            continue
        stalk_end = p + out.normalized() * 0.02 + Vector((0, 0, -0.015))
        start = len(bm.faces)
        tube(bm, [p, stalk_end], [0.002, 0.002], segments=5)
        bm.faces.ensure_lookup_table()
        for f in bm.faces[start:]:
            f.material_index = 0
        red = rnd.random() < 0.3
        chilli(bm, stalk_end, out.normalized(), rnd.uniform(0.06, 0.09), rnd.uniform(0.009, 0.012), 3 if red else 2)
    return new_object(name, bm, mats)


def target_leaf(name, mat):
    """Stalk end at origin, tip toward Blender +Z (glTF +Y), face toward Blender -Y (glTF +Z)."""
    bm = bmesh.new()
    # glTF face +Z = Blender -Y. Card: tip +Z, normal -Y.
    leaf_card(bm, Vector((0, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0)), 0.19, 0.0, 1.0,
              droop=0.10, fold=0.12)
    return new_object(name, bm, [mat])


def soil_row(name, mats, length=4.6, width=0.56, height=0.27):
    """Soil ridge from y=0 to y=+length (glTF z 0..-length), centred on x=0, top at `height`.
    Slots: 0 soil, 1 drip line, 2 contact shadow."""
    rnd = random.Random(5)
    bm = bmesh.new()
    uv = bm.loops.layers.uv.verify()
    nx, ny = 18, 120
    hw = width / 2
    foot = hw + 0.10
    verts = []
    for j in range(ny + 1):
        y = -0.12 + (length + 0.24) * j / ny
        end = min(1.0, (y + 0.12) / 0.2, (length + 0.12 - y) / 0.2)  # rounded ends
        row = []
        for i in range(nx + 1):
            s = -1 + 2 * i / nx
            x = s * foot
            prof = max(0.0, 1 - (abs(s) ** 3.2))  # flat top, sloped sides
            noise = 0.006 * math.sin(7.1 * y + 3.3 * s) + 0.004 * math.sin(19.7 * y - 8.1 * s) + rnd.uniform(-0.002, 0.002)
            z = height * prof ** 0.6 * max(0.0, end) ** 0.5 + noise * prof
            row.append(bm.verts.new((x, y, max(0.0, z))))
        verts.append(row)
    for j in range(ny):
        for i in range(nx):
            vs = (verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i])
            f = bm.faces.new(vs)
            for loop in f.loops:
                co = loop.vert.co
                loop[uv].uv = (co.x / 0.7 + 0.5, co.y / 0.7 + co.z * 0.6)
    # drip line along the far side of the ridge top, with emitters
    start = len(bm.faces)
    line = [Vector((0.13, y, height + 0.004)) for y in np.linspace(-0.05, length + 0.05, 24)]
    tube(bm, line, [0.008] * len(line), segments=8)
    bm.faces.ensure_lookup_table()
    for f in bm.faces[start:]:
        f.material_index = 1
    # contact shadow: one soft quad just above the floor
    start = len(bm.faces)
    pad = 0.28
    corners = [Vector((-foot - pad, -0.12 - pad, 0.002)), Vector((foot + pad, -0.12 - pad, 0.002)),
               Vector((foot + pad, length + 0.12 + pad, 0.002)), Vector((-foot - pad, length + 0.12 + pad, 0.002))]
    f = bm.faces.new([bm.verts.new(c) for c in corners])
    f.material_index = 2
    for loop, c in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        loop[uv].uv = c
    return new_object(name, bm, mats)


def shadow_texture(path, w=128, h=512):
    yy, xx = np.mgrid[0:h, 0:w]
    dx = np.clip((np.abs(xx / (w - 1) - 0.5) * 2 - 0.55) / 0.45, 0, 1)
    dy = np.clip((np.abs(yy / (h - 1) - 0.5) * 2 - 0.86) / 0.14, 0, 1)
    a = (1 - np.clip(np.sqrt(dx ** 2 + dy ** 2), 0, 1)) ** 1.6 * 0.55
    px = np.zeros((h, w, 4), np.float32)
    px[..., 3] = a
    img = bpy.data.images.new("contact_shadow", w, h, alpha=True)
    img.pixels.foreach_set(px.ravel())
    img.filepath_raw = str(path)
    img.file_format = "PNG"
    img.save()


# ----------------------------------------------------------------------------- build

reset()
stem = principled("ChilliStem", color=(0.42, 0.62, 0.26), rough=0.55)
leaf = principled("ChilliLeaf", tex=TEX / "leaf_row.png", normal=LEAF_NORMAL, rough=0.45, alpha_clip=True, spec=0.5)
green = principled("ChilliGreen", color=(0.30, 0.55, 0.16), rough=0.22, spec=0.7)
red = principled("ChilliRed", color=(0.86, 0.17, 0.10), rough=0.22, spec=0.7)
plants = [chilli_plant(label, seed, [stem, leaf, green, red])
          for label, seed in (("ChilliA", 11), ("ChilliB", 23), ("ChilliC", 37))]
export("ChilliPlants", plants)  # the Lens shows one child per plant instance
for obj in plants:
    bpy.data.objects.remove(obj)

for label, texture in (("TargetHealthy", "leaf_healthy.png"), ("TargetSpots", "leaf_spots.png"),
                       ("TargetYellowing", "leaf_yellowing.png")):
    mat = principled(label + "Mat", tex=TEX / texture, rough=0.45, alpha_clip=True, spec=0.5)
    obj = target_leaf(label, mat)
    export(label, [obj])
    bpy.data.objects.remove(obj)

shadow_texture(TEX / "contact_shadow.png")
soil = principled("Soil", tex=SOIL / "brown_mud_dry_diff_1k.png", normal=SOIL / "brown_mud_dry_nor_gl_1k.png",
                  rough_tex=SOIL / "brown_mud_dry_rough_1k.png")
drip = principled("DripLine", color=(0.62, 0.64, 0.62), rough=0.4)
shade = bpy.data.materials.new("ContactShadow")
shade.use_nodes = True
sb = shade.node_tree.nodes["Principled BSDF"]
st = shade.node_tree.nodes.new("ShaderNodeTexImage")
st.image = image(TEX / "contact_shadow.png")
sb.inputs["Base Color"].default_value = (0, 0, 0, 1)
shade.node_tree.links.new(st.outputs["Alpha"], sb.inputs["Alpha"])
obj = soil_row("SoilRow", [soil, drip, shade])
# the contact shadow needs alpha: split it into its own small PNG asset, soil goes JPEG
bpy.ops.object.select_all(action="DESELECT")
obj.select_set(True)
bpy.context.view_layer.objects.active = obj
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="DESELECT")
obj.active_material_index = 2
bpy.ops.object.material_slot_select()
bpy.ops.mesh.separate(type="SELECTED")
bpy.ops.object.mode_set(mode="OBJECT")
shadow_obj = next(o for o in bpy.context.selected_objects if o is not obj)
shadow_obj.name = "RowShadow"
export("SoilRow", [obj], image_format="JPEG")
export("RowShadow", [shadow_obj])
