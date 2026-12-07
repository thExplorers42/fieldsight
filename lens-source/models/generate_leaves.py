"""Generate three glTF leaf fixtures. Units are meters and +Z faces the viewer."""
from base64 import b64encode
from json import dumps
from math import cos, pi, sin
from pathlib import Path
from struct import iter_unpack, pack


def width(t):
    return 0.042 * sin(pi * t) ** 0.78 * (1.1 - 0.22 * t)


def leaf_point(t, cross, lift=0):
    return (
        cross * width(t),
        t * 0.15,
        0.010 * sin(pi * t) * (1 - 0.8 * cross**2) + lift,
    )


def generate(name, edge=False, spots=False):
    payload = bytearray()
    views, accessors, primitives, materials = [], [], [], []

    def accessor(data, count, kind, component, target, bounds=None):
        offset = len(payload)
        payload.extend(data)
        payload.extend(bytes((-len(payload)) % 4))
        views.append({"buffer": 0, "byteOffset": offset, "byteLength": len(data), "target": target})
        entry = {
            "bufferView": len(views) - 1, "componentType": component,
            "count": count, "type": kind,
        }
        if bounds:
            entry["min"], entry["max"] = bounds
        accessors.append(entry)
        return len(accessors) - 1

    def primitive(vertices, triangles, color):
        def has_area(triangle):
            (ax, ay, _), (bx, by, _), (cx, cy, _) = (vertices[i] for i in triangle)
            return abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) > 1e-12

        indices = [i for tri in triangles if has_area(tri) for i in tri]
        points = b"".join(pack("<3f", *vertex) for vertex in vertices)
        axes = list(zip(*iter_unpack("<3f", points)))
        position = accessor(points, len(vertices), "VEC3", 5126, 34962,
                            ([min(axis) for axis in axes], [max(axis) for axis in axes]))
        index = accessor(pack(f"<{len(indices)}H", *indices), len(indices), "SCALAR", 5123, 34963)
        materials.append({
            "doubleSided": True,
            "extensions": {"KHR_materials_unlit": {}},
            "pbrMetallicRoughness": {"baseColorFactor": [*color, 1]},
        })
        primitives.append({"attributes": {"POSITION": position}, "indices": index, "material": len(materials) - 1})

    def strip(left, right, color):
        vertices = [point for row in zip(left, right) for point in row]
        faces = []
        for i in range(0, len(vertices) - 2, 2):
            faces.extend(((i, i + 1, i + 2), (i + 1, i + 3, i + 2)))
        primitive(vertices, faces, color)

    rows = [i / 32 for i in range(33)]
    columns = [-1, -0.79, -0.40, 0, 0.40, 0.79, 1]
    colors = [(0.09, 0.43, 0.18), (0.07, 0.36, 0.16), (0.10, 0.46, 0.20),
              (0.12, 0.49, 0.22), (0.09, 0.42, 0.19), (0.08, 0.39, 0.17)]
    for i, (left, right) in enumerate(zip(columns, columns[1:])):
        color = (0.67, 0.76, 0.25) if edge and i in (0, 5) else colors[i]
        strip([leaf_point(t, left) for t in rows], [leaf_point(t, right) for t in rows], color)

    vein = (0.31, 0.59, 0.22)
    strip([leaf_point(t, -0.034, 0.0005) for t in rows],
          [leaf_point(t, 0.034, 0.0005) for t in rows], vein)
    for start in (0.15, 0.29, 0.43, 0.57, 0.71):
        for side in (-1, 1):
            line = [(start + i * 0.022, side * i * 0.15) for i in range(6)]
            strip([leaf_point(t, cross - 0.012, 0.00055) for t, cross in line],
                  [leaf_point(t, cross + 0.012, 0.00055) for t, cross in line], vein)

    if spots:
        for t, cross, radius in ((0.35, 0.48, 0.0037), (0.56, -0.43, 0.0046),
                                 (0.72, 0.35, 0.003), (0.43, -0.62, 0.0026)):
            vertices = [leaf_point(t, cross, 0.0014)]
            for i in range(12):
                angle = 2 * pi * i / 12
                vertices.append(leaf_point(t + radius * sin(angle) / 0.15,
                                           cross + radius * cos(angle) / width(t), 0.0014))
            primitive(vertices, [(0, 1 + i, 1 + (i + 1) % 12) for i in range(12)],
                      (0.16, 0.12, 0.035))

    gltf = {
        "asset": {"version": "2.0", "generator": "Leaf Scout fixture generator"},
        "extensionsUsed": ["KHR_materials_unlit"],
        "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": name}],
        "meshes": [{"primitives": primitives}], "materials": materials,
        "accessors": accessors, "bufferViews": views,
        "buffers": [{
            "byteLength": len(payload),
            "uri": "data:application/octet-stream;base64," + b64encode(payload).decode("ascii"),
        }],
    }
    Path(__file__).with_name(name + ".gltf").write_text(dumps(gltf, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    generate("Reference")
    generate("SampleA", edge=True)
    generate("SampleB", spots=True)
