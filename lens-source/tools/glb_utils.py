"""Small GLB fix-ups shared by the build scripts."""
import json
import struct


def strip_specular(path):
    """Drop KHR_materials_specular from every material (Lens Studio import is cleaner without it)."""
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
