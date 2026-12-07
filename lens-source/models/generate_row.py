"""Generate the synthetic crop-row fixtures for Leaf Scout.

Units are meters (Lens Studio converts glTF meters to centimeters on import).
+Y is up, +Z faces the viewer at the row head, the aisle is on the -X side.
All materials are unlit and fairly bright, because black renders transparent
on Spectacles' additive display.
"""
import base64
import json
import math
import random
import struct
from pathlib import Path

OUT = Path(__file__).parent


class Mesh:
    def __init__(self):
        self.parts = {}

    def tri(self, color, a, b, c):
        self.parts.setdefault(tuple(round(v, 4) for v in color), []).extend((a, b, c))

    def quad(self, color, a, b, c, d):
        self.tri(color, a, b, c)
        self.tri(color, a, c, d)

    def write(self, name):
        data = bytearray()
        views, accessors, materials, primitives = [], [], [], []
        for color, verts in self.parts.items():
            clean = []
            for i in range(0, len(verts), 3):
                a, b, c = verts[i:i + 3]
                ab = [b[k] - a[k] for k in range(3)]
                ac = [c[k] - a[k] for k in range(3)]
                cross = (ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2],
                         ab[0] * ac[1] - ab[1] * ac[0])
                if sum(x * x for x in cross) > 1e-14:
                    clean.extend((a, b, c))
            if not clean:
                continue
            packed = b"".join(struct.pack("<3f", *v) for v in clean)
            axes = tuple(zip(*clean))
            views.append({"buffer": 0, "byteOffset": len(data), "byteLength": len(packed), "target": 34962})
            data.extend(packed)
            accessors.append({"bufferView": len(views) - 1, "componentType": 5126, "count": len(clean),
                              "type": "VEC3", "min": [min(a) for a in axes], "max": [max(a) for a in axes]})
            rgba = list(color) if len(color) == 4 else [*color, 1]
            material = {"doubleSided": True, "extensions": {"KHR_materials_unlit": {}},
                        "pbrMetallicRoughness": {"baseColorFactor": rgba}}
            if rgba[3] < 1:
                material["alphaMode"] = "BLEND"
            materials.append(material)
            primitives.append({"attributes": {"POSITION": len(accessors) - 1}, "material": len(materials) - 1})
        gltf = {
            "asset": {"version": "2.0", "generator": "Leaf Scout row fixture generator"},
            "extensionsUsed": ["KHR_materials_unlit"],
            "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": name}],
            "meshes": [{"primitives": primitives}], "materials": materials,
            "accessors": accessors, "bufferViews": views,
            "buffers": [{"byteLength": len(data),
                         "uri": "data:application/octet-stream;base64," + base64.b64encode(data).decode("ascii")}],
        }
        (OUT / f"{name}.gltf").write_text(json.dumps(gltf, separators=(",", ":")) + "\n")
        return sum(len(v) for v in self.parts.values()) // 3


def rot_x(p, a):
    x, y, z = p
    return (x, y * math.cos(a) - z * math.sin(a), y * math.sin(a) + z * math.cos(a))


def rot_y(p, a):
    x, y, z = p
    return (x * math.cos(a) + z * math.sin(a), y, -x * math.sin(a) + z * math.cos(a))


def rot_z(p, a):
    x, y, z = p
    return (x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), z)


def add(p, q):
    return (p[0] + q[0], p[1] + q[1], p[2] + q[2])


def cylinder(mesh, color, a, b, r0, r1, seg=10, caps=False):
    """Tapered tube between points a and b (any direction)."""
    axis = [b[i] - a[i] for i in range(3)]
    length = math.sqrt(sum(v * v for v in axis))
    d = [v / length for v in axis]
    ref = (0, 0, 1) if abs(d[1]) > 0.9 or abs(d[0]) > 0.9 else (1, 0, 0)
    if abs(d[1]) > 0.9:
        ref = (1, 0, 0)
    u = (d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0])
    un = math.sqrt(sum(v * v for v in u))
    u = tuple(v / un for v in u)
    w = (d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0])

    def ring(center, r):
        return [tuple(center[k] + r * (math.cos(t) * u[k] + math.sin(t) * w[k]) for k in range(3))
                for t in (i * math.tau / seg for i in range(seg))]

    ra, rb = ring(a, r0), ring(b, r1)
    for i in range(seg):
        j = (i + 1) % seg
        mesh.quad(color, ra[i], ra[j], rb[j], rb[i])
    if caps:
        for i in range(seg):
            j = (i + 1) % seg
            mesh.tri(color, b, rb[i], rb[j])
            mesh.tri(color, a, ra[j], ra[i])


def box(mesh, color_top, color_side, x0, x1, y0, y1, z0, z1):
    p = lambda x, y, z: (x, y, z)
    mesh.quad(color_top, p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1))
    mesh.quad(color_side, p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1))
    mesh.quad(color_side, p(x0, y0, z0), p(x0, y1, z0), p(x1, y1, z0), p(x1, y0, z0))
    mesh.quad(color_side, p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0))
    mesh.quad(color_side, p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1))


def annulus(mesh, color, r0, r1, seg=40, y=None, z=0.0):
    """Flat ring; in the XY plane facing +Z, or on the floor (XZ plane) if y is given."""
    for i in range(seg):
        a, b = i * math.tau / seg, (i + 1) * math.tau / seg
        if y is None:
            pts = [(r0 * math.cos(a), r0 * math.sin(a), z), (r1 * math.cos(a), r1 * math.sin(a), z),
                   (r1 * math.cos(b), r1 * math.sin(b), z), (r0 * math.cos(b), r0 * math.sin(b), z)]
        else:
            pts = [(r0 * math.cos(a), y, r0 * math.sin(a)), (r1 * math.cos(a), y, r1 * math.sin(a)),
                   (r1 * math.cos(b), y, r1 * math.sin(b)), (r0 * math.cos(b), y, r0 * math.sin(b))]
        mesh.quad(color, *pts)


# ---------------------------------------------------------------- leaves
LEAF_LEN = 0.15


def leaf_width(t):
    return 0.042 * math.sin(math.pi * t) ** 0.78 * (1.1 - 0.22 * t)


def leaf_point(t, cross, lift=0.0, curl=0.010):
    return (cross * leaf_width(t), t * LEAF_LEN,
            curl * math.sin(math.pi * t) * (1 - 0.8 * cross ** 2) + lift)


HEALTHY = [(0.20, 0.62, 0.30), (0.17, 0.56, 0.27), (0.22, 0.66, 0.32),
           (0.25, 0.70, 0.34), (0.20, 0.61, 0.30), (0.18, 0.58, 0.28)]
VEIN = (0.52, 0.82, 0.42)


def leaf(mesh, transform, kind="healthy", tint=1.0):
    """Leaf blade in local coords (stem end at origin, tip +Y, face +Z) mapped by transform."""
    rows = [i / 24 for i in range(25)]
    cols = [-1, -0.79, -0.40, 0, 0.40, 0.79, 1]
    for ci, (c0, c1) in enumerate(zip(cols, cols[1:])):
        for r0, r1 in zip(rows, rows[1:]):
            base = HEALTHY[ci]
            if kind == "yellowing":
                # interveinal chlorosis: pale yellow away from the midrib, worse toward the tip
                if ci in (0, 1, 4, 5):
                    base = (0.93, 0.86, 0.30) if r0 > 0.25 else (0.70, 0.78, 0.30)
                else:
                    base = (0.62, 0.78, 0.30) if r0 > 0.45 else base
            color = tuple(min(1.0, v * tint) for v in base)
            mesh.quad(color, *(transform(leaf_point(t, c)) for t, c in
                               ((r0, c0), (r0, c1), (r1, c1), (r1, c0))))
    # midrib and a few side veins
    for r0, r1 in zip(rows, rows[1:]):
        mesh.quad(VEIN, *(transform(leaf_point(t, c, 0.0006)) for t, c in
                          ((r0, -0.035), (r0, 0.035), (r1, 0.035), (r1, -0.035))))
    for start in (0.18, 0.34, 0.50, 0.66):
        for side in (-1, 1):
            line = [(start + i * 0.02, side * i * 0.15) for i in range(6)]
            for (t0, x0), (t1, x1) in zip(line, line[1:]):
                mesh.quad(VEIN, *(transform(leaf_point(t, c, 0.0007)) for t, c in
                                  ((t0, x0 - 0.012), (t0, x0 + 0.012), (t1, x1 + 0.012), (t1, x1 - 0.012))))
    if kind == "spots":
        spots = ((0.30, 0.45, 0.0060), (0.47, -0.42, 0.0072), (0.62, 0.30, 0.0058),
                 (0.40, -0.70, 0.0045), (0.73, -0.25, 0.0050), (0.55, 0.65, 0.0042))
        for t, cross, radius in spots:
            # pale halo, then a dark-brown center (kept mid-brown so it still renders)
            for rad, color, lift in ((radius * 1.7, (0.86, 0.80, 0.36), 0.0012),
                                     (radius, (0.45, 0.25, 0.10), 0.0016)):
                center = transform(leaf_point(t, cross, lift))
                ring_pts = [transform(leaf_point(t + rad * math.sin(a) / LEAF_LEN,
                                                 cross + rad * math.cos(a) / max(leaf_width(t), 1e-3), lift))
                            for a in (i * math.tau / 14 for i in range(14))]
                for i in range(14):
                    mesh.tri(color, center, ring_pts[i], ring_pts[(i + 1) % 14])


def target_leaf(name, kind):
    mesh = Mesh()
    # short petiole so the leaf reads as attached
    cylinder(mesh, (0.34, 0.66, 0.30), (0, -0.03, 0), (0, 0.0, 0), 0.0035, 0.003, seg=8)
    leaf(mesh, lambda p: p, kind)
    return mesh.write(name)


# ---------------------------------------------------------------- plant
STEM = (0.30, 0.60, 0.26)
STEM_TOP = 1.0


def crop_plant(name, seed):
    rnd = random.Random(seed)
    mesh = Mesh()
    cylinder(mesh, STEM, (0, 0, 0), (0.01, STEM_TOP, -0.005), 0.012, 0.006, seg=12)
    # leaves in a spiral; skip the aisle-facing (-X) slot near 0.62 m where the target leaf goes
    n = 11
    for i in range(n):
        h = 0.14 + i * (STEM_TOP - 0.18) / (n - 1)
        yaw = (i * 137.5 + rnd.uniform(-12, 12)) % 360
        if 0.68 < h < 0.92 and 135 < yaw < 225:
            yaw = (yaw + 90) % 360
        size = (1.45 - 0.45 * (h / STEM_TOP)) * rnd.uniform(0.9, 1.1)
        droop = math.radians(rnd.uniform(14, 34))  # elevation above horizontal
        a_yaw = math.radians(yaw)
        attach = (0.0, h, 0.0)
        tip_dir = rot_y((1, 0, 0), a_yaw)
        petiole_end = add(attach, (tip_dir[0] * 0.05, 0.02, tip_dir[2] * 0.05))
        cylinder(mesh, STEM, attach, petiole_end, 0.004, 0.003, seg=6)

        def tf(p, s=size, droop=droop, a_yaw=a_yaw, base=petiole_end):
            q = (p[0] * s, p[1] * s, p[2] * s)
            q = rot_x(q, -(math.pi / 2 - droop))  # tip from +Y down to -Z at the given elevation, face up
            q = rot_y(q, a_yaw - math.pi / 2)  # tip along the petiole direction
            return add(q, base)

        leaf(mesh, tf, "healthy", tint=rnd.uniform(0.95, 1.08))
    # a few small top leaves
    for k in range(3):
        a_yaw = math.radians(k * 120 + 30)

        def tf(p, a_yaw=a_yaw):
            q = (p[0] * 0.7, p[1] * 0.7, p[2] * 0.7)
            q = rot_x(q, -0.5)
            q = rot_y(q, a_yaw)
            return add(q, (0.01, STEM_TOP, -0.005))

        leaf(mesh, tf, "healthy", tint=1.08)
    return mesh.write(name)


# ---------------------------------------------------------------- bed and floor
def row_bed(name, length=4.6, width=0.5, height=0.30):
    mesh = Mesh()
    wood, wood_top = (0.72, 0.53, 0.33), (0.82, 0.63, 0.42)
    soil = (0.46, 0.33, 0.22)
    t = 0.04
    x0, x1 = -width / 2, width / 2
    box(mesh, wood_top, wood, x0, x0 + t, 0, height, -length, 0)
    box(mesh, wood_top, wood, x1 - t, x1, 0, height, -length, 0)
    box(mesh, wood_top, wood, x0, x1, 0, height, -t, 0)
    box(mesh, wood_top, wood, x0, x1, 0, height, -length, -length + t)
    mesh.quad(soil, (x0 + t, height - 0.03, -length + t), (x1 - t, height - 0.03, -length + t),
              (x1 - t, height - 0.03, -t), (x0 + t, height - 0.03, -t))
    # light straw mulch flecks so the soil reads as a surface
    rnd = random.Random(7)
    for _ in range(260):
        cx, cz = rnd.uniform(x0 + 0.06, x1 - 0.06), rnd.uniform(-length + 0.06, -0.06)
        a = rnd.uniform(0, math.pi)
        dx, dz = 0.022 * math.cos(a), 0.022 * math.sin(a)
        nx, nz = -0.003 * math.sin(a), 0.003 * math.cos(a)
        y = height - 0.028
        mesh.quad((0.86, 0.76, 0.52), (cx - dx - nx, y, cz - dz - nz), (cx + dx - nx, y, cz + dz - nz),
                  (cx + dx + nx, y, cz + dz + nz), (cx - dx + nx, y, cz - dz + nz))
    return mesh.write(name)


def aisle_dots(name, length=4.4, step=0.35):
    mesh = Mesh()
    z = -0.2
    while z > -length:
        for i in range(10):
            a, b = i * math.tau / 10, (i + 1) * math.tau / 10
            mesh.tri((0.55, 0.78, 0.62), (0, 0.004, z), (0.025 * math.cos(b), 0.004, z + 0.025 * math.sin(b)),
                     (0.025 * math.cos(a), 0.004, z + 0.025 * math.sin(a)))
        z -= step
    return mesh.write(name)


def row_end_ring(name):
    mesh = Mesh()
    annulus(mesh, (0.85, 0.95, 0.88), 0.34, 0.38, seg=48, y=0.005)
    annulus(mesh, (0.85, 0.95, 0.88), 0.05, 0.075, seg=24, y=0.005)
    return mesh.write(name)


# ---------------------------------------------------------------- marks
MARK_COLORS = {
    "Spots": (1.00, 0.50, 0.14),
    "Yellowing": (1.00, 0.86, 0.18),
    "Healthy": (0.40, 0.96, 0.66),
}


def stem_tape(name, color):
    """Flagging tape tied around the stem: collar plus two short tails. Origin at stem centre."""
    mesh = Mesh()
    cylinder(mesh, color, (0, -0.014, 0), (0, 0.014, 0), 0.017, 0.017, seg=14, caps=False)
    for side in (-1, 1):
        x = side * 0.012
        mesh.quad(color, (x - 0.008, 0.0, -0.016), (x + 0.008, 0.0, -0.016),
                  (x + 0.012 + side * 0.02, -0.11, -0.03), (x - 0.004 + side * 0.02, -0.11, -0.03))
    return mesh.write(name)


def stake(name, color, shape):
    """Scouting stake for the bed edge: white rod with a shaped flag. Origin at soil."""
    mesh = Mesh()
    pole = (0.95, 0.95, 0.92)
    top = 0.56
    cylinder(mesh, pole, (0, 0, 0), (0, top, 0), 0.0045, 0.0045, seg=8, caps=True)
    y0 = top - 0.11
    if shape == "triangle":
        mesh.tri(color, (0.0, top, 0), (0.0, y0, 0), (0.15, (top + y0) / 2, 0))
    elif shape == "square":
        mesh.quad(color, (0.0, y0, 0), (0.12, y0, 0), (0.12, top, 0), (0.0, top, 0))
    else:
        cx, cy, r = 0.065, (top + y0) / 2, 0.055
        for i in range(24):
            a, b = i * math.tau / 24, (i + 1) * math.tau / 24
            mesh.tri(color, (cx, cy, 0), (cx + r * math.cos(a), cy + r * math.sin(a), 0),
                     (cx + r * math.cos(b), cy + r * math.sin(b), 0))
    return mesh.write(name)


def beacon(name, color):
    """Tall hotspot column, origin at its base. Scaled in Y by the controller to 'rise'."""
    mesh = Mesh()
    cylinder(mesh, color, (0, 0, 0), (0, 1.5, 0), 0.016, 0.016, seg=12)
    for y in (0.5, 1.0, 1.5):
        cylinder(mesh, color, (0, y - 0.012, 0), (0, y + 0.012, 0), 0.05, 0.05, seg=20, caps=True)
    # diamond cap
    for i in range(4):
        a, b = i * math.tau / 4, (i + 1) * math.tau / 4
        p0 = (0.06 * math.cos(a), 1.6, 0.06 * math.sin(a))
        p1 = (0.06 * math.cos(b), 1.6, 0.06 * math.sin(b))
        mesh.tri(color, (0, 1.72, 0), p0, p1)
        mesh.tri(color, (0, 1.48, 0), p1, p0)
    return mesh.write(name)


def leaf_halo(name):
    mesh = Mesh()
    annulus(mesh, (0.55, 0.96, 1.0), 0.150, 0.162, seg=48)
    # four short ticks
    for i in range(4):
        a = i * math.tau / 4 + math.pi / 4
        c, s = math.cos(a), math.sin(a)
        n = (-s * 0.005, c * 0.005)
        p0, p1 = (0.168 * c, 0.168 * s), (0.20 * c, 0.20 * s)
        mesh.quad((0.55, 0.96, 1.0), (p0[0] - n[0], p0[1] - n[1], 0), (p1[0] - n[0], p1[1] - n[1], 0),
                  (p1[0] + n[0], p1[1] + n[1], 0), (p0[0] + n[0], p0[1] + n[1], 0))
    return mesh.write(name)


def frame(name, w, h, line=0.0035, radius=0.02, color=(0.70, 0.86, 0.92)):
    """Rounded-rectangle outline centred on the origin, facing +Z."""
    mesh = Mesh()
    pts = []
    for cx, cy, a0 in ((w / 2 - radius, h / 2 - radius, 0), (-w / 2 + radius, h / 2 - radius, 90),
                       (-w / 2 + radius, -h / 2 + radius, 180), (w / 2 - radius, -h / 2 + radius, 270)):
        for k in range(7):
            a = math.radians(a0 + k * 15)
            pts.append((cx, cy, math.cos(a), math.sin(a)))
    for i in range(len(pts)):
        cx, cy, c, s = pts[i]
        dx, dy, d, e = pts[(i + 1) % len(pts)]
        r0, r1 = radius - line / 2, radius + line / 2
        mesh.quad(color, (cx + r0 * c, cy + r0 * s, 0), (cx + r1 * c, cy + r1 * s, 0),
                  (dx + r1 * d, dy + r1 * e, 0), (dx + r0 * d, dy + r0 * e, 0))
    return mesh.write(name)


def leader(name, color=(0.55, 0.96, 1.0)):
    """Unit-length dashed line along +X, origin at start; scaled/rotated by the controller."""
    mesh = Mesh()
    x = 0.0
    while x < 1.0:
        x1 = min(1.0, x + 0.06)
        mesh.quad(color, (x, -0.006, 0), (x1, -0.006, 0), (x1, 0.006, 0), (x, 0.006, 0))
        x += 0.1
    return mesh.write(name)


if __name__ == "__main__":
    counts = {
        "LeafHealthy": target_leaf("LeafHealthy", "healthy"),
        "LeafSpots": target_leaf("LeafSpots", "spots"),
        "LeafYellowing": target_leaf("LeafYellowing", "yellowing"),
        "CropPlantA": crop_plant("CropPlantA", 11),
        "CropPlantB": crop_plant("CropPlantB", 29),
        "RowBed": row_bed("RowBed"),
        "AisleDots": aisle_dots("AisleDots"),
        "RowEndRing": row_end_ring("RowEndRing"),
        "LeafHalo": leaf_halo("LeafHalo"),
        "CardFrame": frame("CardFrame", 0.44, 0.36),
        "PanelFrame": frame("PanelFrame", 0.50, 0.40),
        "Leader": leader("Leader"),
    }
    for key, color in MARK_COLORS.items():
        counts[f"Tape{key}"] = stem_tape(f"Tape{key}", color)
    counts["StakeSpots"] = stake("StakeSpots", MARK_COLORS["Spots"], "triangle")
    counts["StakeYellowing"] = stake("StakeYellowing", MARK_COLORS["Yellowing"], "square")
    counts["StakeHealthy"] = stake("StakeHealthy", MARK_COLORS["Healthy"], "circle")
    counts["BeaconSpots"] = beacon("BeaconSpots", MARK_COLORS["Spots"])
    counts["BeaconYellowing"] = beacon("BeaconYellowing", MARK_COLORS["Yellowing"])
    for k, v in counts.items():
        print(f"{k}: {v} triangles")
