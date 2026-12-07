"""Generate the tabletop, planter, and stems in meters, with +Z facing the viewer."""
import base64
import json
import math
from pathlib import Path
import struct

PALETTE = {
    "bench": (0.09, 0.16, 0.17),
    "edge": (0.24, 0.37, 0.34),
    "pot": (0.50, 0.22, 0.13),
    "rim": (0.71, 0.36, 0.19),
    "soil": (0.18, 0.12, 0.08),
    "stem": (0.25, 0.55, 0.22),
}
meshes = {name: [] for name in PALETTE}


def face(material, a, b, c, d):
    meshes[material].extend((a, b, c, a, c, d))


def tray():
    a, b, c, d = [(-0.23, -0.126, -0.16), (0.23, -0.126, -0.16),
                  (0.23, -0.126, 0.13), (-0.23, -0.126, 0.13)]
    face("bench", a, b, c, d)
    for first, second in ((a, b), (b, c), (c, d), (d, a)):
        e, f = ((point[0], point[1] - 0.017, point[2]) for point in (first, second))
        face("edge", first, second, f, e)


def ring(radius, y, x=0, z=0):
    return [(x + radius * math.cos(i * math.tau / 20), y,
             z + radius * math.sin(i * math.tau / 20)) for i in range(20)]


def join(material, bottom, top):
    for i in range(len(bottom)):
        j = (i + 1) % len(bottom)
        face(material, bottom[i], bottom[j], top[j], top[i])


tray()
foot = ring(0.052, -0.126)
body = ring(0.071, -0.041)
rim = ring(0.076, -0.032)
lip = ring(0.064, -0.030)
join("pot", foot, body)
join("rim", body, rim)
join("rim", rim, lip)
for i in range(len(lip)):
    meshes["soil"].extend(((0, -0.031, 0), lip[i], lip[(i + 1) % len(lip)]))
join("stem", ring(0.0045, -0.031), ring(0.0032, 0.039))
join("stem", ring(0.0034, 0.012), ring(0.0025, 0.027, -0.032, 0.014))
join("stem", ring(0.0034, 0.017), ring(0.0025, 0.049, 0.032, 0.014))

data = bytearray()
views, accessors, materials, primitives = [], [], [], []
for material, color in PALETTE.items():
    vertices = meshes[material]
    packed = b"".join(struct.pack("<3f", *v) for v in vertices)
    pts = tuple(struct.iter_unpack("<3f", packed))
    axes = tuple(zip(*pts))
    views.append({"buffer": 0, "byteOffset": len(data), "byteLength": len(packed), "target": 34962})
    data.extend(packed)
    accessors.append({"bufferView": len(views) - 1, "componentType": 5126,
                      "count": len(pts), "type": "VEC3", "min": [min(a) for a in axes],
                      "max": [max(a) for a in axes]})
    materials.append({"doubleSided": True, "extensions": {"KHR_materials_unlit": {}},
                      "pbrMetallicRoughness": {"baseColorFactor": [*color, 1]}})
    primitives.append({"attributes": {"POSITION": len(accessors) - 1}, "material": len(materials) - 1})

gltf = {
    "asset": {"version": "2.0", "generator": "Leaf Scout fixture generator"},
    "extensionsUsed": ["KHR_materials_unlit"],
    "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": "ScoutBench"}],
    "meshes": [{"primitives": primitives}], "materials": materials,
    "accessors": accessors, "bufferViews": views,
    "buffers": [{"byteLength": len(data),
                 "uri": "data:application/octet-stream;base64," + base64.b64encode(data).decode("ascii")}],
}
Path(__file__).with_name("ScoutBench.gltf").write_text(json.dumps(gltf, separators=(",", ":")) + "\n")
