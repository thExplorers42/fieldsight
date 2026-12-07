"""Field-map and row-plan fixtures for Leaf Scout (unlit, bright, additive-display safe).

Run: python3 generate_map.py   (writes .gltf next to this file)
Units are metres, +Y up, the row runs toward -Z, the aisle is on -X.
  MapStrip{Dry,Ok,Wet,LowN,Even}  pill-shaped band laid on the soil ridge (0.80 x 0.40 m)
  DripGlow                        0.80 m glowing sleeve for the drip line (along -Z, centred)
  PlanPin                         a slim post with a diamond cap: one item of the row plan
"""
import math

from generate_row import Mesh, cylinder

COLORS = {  # fill rgba, edge rgb
    "Dry": ((1.00, 0.70, 0.28, 0.42), (1.00, 0.78, 0.40)),
    "Ok": ((0.45, 0.92, 0.78, 0.30), (0.55, 0.98, 0.85)),
    "Wet": ((0.45, 0.68, 1.00, 0.42), (0.60, 0.78, 1.00)),
    "LowN": ((1.00, 0.90, 0.35, 0.45), (1.00, 0.94, 0.50)),
    "Even": ((0.80, 0.88, 0.90, 0.16), (0.85, 0.92, 0.95)),
}


def pill(name, fill, edge, length=0.80, width=0.40, y=0.0, seg=12):
    mesh = Mesh()
    r = width / 2
    half = length / 2 - r
    outline = []
    for cz, a0 in ((-half, 180), (half, 0)):  # two semicircular ends along Z
        for k in range(seg + 1):
            a = math.radians(a0 + 180 * k / seg)
            outline.append((r * math.cos(a), cz + r * math.sin(a) * (1 if cz > 0 else 1)))
    # order points around the shape
    outline = [(x, z) for x, z in outline]
    cx, cz = 0.0, 0.0
    n = len(outline)
    for i in range(n):
        x0, z0 = outline[i]
        x1, z1 = outline[(i + 1) % n]
        mesh.tri(fill, (cx, y, cz), (x0, y, z0), (x1, y, z1))
        # edge band, slightly inset
        k0, k1 = 0.93, 1.0
        mesh.quad(edge, (x0 * k0, y + 0.002, z0 * (k0 + (1 - k0) * 0.3)), (x0 * k1, y + 0.002, z0),
                  (x1 * k1, y + 0.002, z1), (x1 * k0, y + 0.002, z1 * (k0 + (1 - k0) * 0.3)))
    return mesh.write(name)


def drip_glow(name, length=0.80):
    mesh = Mesh()
    color = (0.50, 0.95, 1.00)
    cylinder(mesh, color, (0, 0, length / 2), (0, 0, -length / 2), 0.016, 0.016, seg=12, caps=True)
    # emitter beads every 0.2 m
    for k in range(4):
        z = length / 2 - 0.1 - 0.2 * k
        cylinder(mesh, (0.85, 1.0, 1.0), (0, 0, z + 0.012), (0, 0, z - 0.012), 0.026, 0.026, seg=12, caps=True)
    return mesh.write(name)


def plan_pin(name, color=(0.55, 0.96, 1.0)):
    mesh = Mesh()
    cylinder(mesh, (0.95, 0.97, 0.95), (0, 0, 0), (0, 0.62, 0), 0.006, 0.006, seg=8, caps=True)
    for i in range(4):
        a, b = i * math.tau / 4, (i + 1) * math.tau / 4
        p0 = (0.045 * math.cos(a), 0.68, 0.045 * math.sin(a))
        p1 = (0.045 * math.cos(b), 0.68, 0.045 * math.sin(b))
        mesh.tri(color, (0, 0.76, 0), p0, p1)
        mesh.tri(color, (0, 0.62, 0), p1, p0)
    return mesh.write(name)


if __name__ == "__main__":
    for key, (fill, edge) in COLORS.items():
        print(f"MapStrip{key}", pill(f"MapStrip{key}", fill, edge))
    print("DripGlow", drip_glow("DripGlow"))
    print("PlanPin", plan_pin("PlanPin"))
