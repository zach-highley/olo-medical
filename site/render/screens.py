"""Finish the public GLBs, adding the same illustrative screens as the films.

Run in Blender with -- input-model-dir output-model-dir [font.ttf]. No CAD
files are needed. Original inputs live in the earlier website revision.
Preserve each existing geometry buffer and add only the display marks.
"""
from pathlib import Path
from types import SimpleNamespace
import json
import struct
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from finish import displays

root, destination, *args = sys.argv[sys.argv.index("--")+1:]
font = args[0] if args else "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
Path(destination).mkdir(exist_ok=True, parents=True)


def marks(device, holder):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    parent = bpy.data.objects.new("Anchor", None)
    bpy.context.scene.collection.objects.link(parent)
    draw = displays(device, [SimpleNamespace(name=token, parent=parent) for token in {holder, "display"}], font)
    draw(0)
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    for obj in list(bpy.context.scene.objects):
        if obj == parent:
            continue
        evaluated = obj.evaluated_get(graph)
        mesh = evaluated.to_mesh()
        mesh.transform(obj.matrix_world)
        mesh.calc_loop_triangles()
        positions = [(v.co.x, v.co.z, -v.co.y) for v in mesh.vertices]
        normals = [(v.normal.x, v.normal.z, -v.normal.y) for v in mesh.vertices]
        indices = [(i,) for triangle in mesh.loop_triangles for i in triangle.vertices]
        yield obj.active_material.name.startswith("Mint"), positions, normals, indices
        evaluated.to_mesh_clear()


def apply_palette(doc, device):
    ink = ([.003, .006, .010], .28, .04)
    palette = {
        "web #2E3A4A": ([.023, .042, .083], .30, .22),
        "web #3A4656": ([.015, .022, .041], .37, .08),
        "web #C8452C@0.31": ([.92, .083, .018], .35, .04),
        "web #e8742a@0.31": ([.89, .22, .048], .35, .04),
        "web silicone_grey": ([.115, .142, .175], .54, 0),
        "web matte_blue": ([.016, .118, .56], .33, .04),
        "web matte_white": ([.78, .80, .79], .33, .03),
        "web glass_black": ink,
    }
    if device == "band":
        palette["web glass_smoke"] = ink
    if device == "scale":
        palette["web clear cover"] = ([.029, .041, .054], .26, .25)
    for mat in doc["materials"]:
        if mat["name"] in palette:
            color, rough, metal = palette[mat["name"]]
            mat.pop("extensions", None)
            mat["pbrMetallicRoughness"] = {
                "baseColorFactor": color + [1], "metallicFactor": metal, "roughnessFactor": rough,
            }
    if not any("extensions" in m for m in doc["materials"]):
        doc.pop("extensionsUsed", None)


def write_model(device, holder):
    raw = (Path(root)/(device+".glb")).read_bytes()
    magic, version, length, size, tag = struct.unpack("<4sIII4s", raw[:20])
    assert (magic, version, length, tag) == (b"glTF", 2, len(raw), b"JSON")
    doc = json.loads(raw[20:20+size])
    assert len(doc["buffers"]) == 1 and "uri" not in doc["buffers"][0]
    assert all(n.get("name") != "Example display" for n in doc["nodes"])
    payload = bytearray(raw[28+size:])
    assert raw[24+size:28+size] == b"BIN\0"
    apply_palette(doc, device)

    def stream(rows, *, floats=True):
        target = 34962 if floats else 34963
        stride = 3 if floats else 1
        fmt = "<fff" if floats else "<H"
        start = len(payload)
        for row in rows:
            payload.extend(struct.pack(fmt, *row))
        size = len(payload)-start
        payload.extend(b"\0" * (-len(payload) % 4))
        doc["bufferViews"].append(dict(buffer=0, byteOffset=start, byteLength=size, target=target))
        info = dict(bufferView=len(doc["bufferViews"])-1, componentType=5126 if floats else 5123,
                    count=len(rows), type="VEC3" if floats else "SCALAR")
        info["min"] = [min(v[i] for v in rows) for i in range(stride)]
        info["max"] = [max(v[i] for v in rows) for i in range(stride)]
        doc["accessors"].append(info)
        return len(doc["accessors"])-1

    first = len(doc["materials"])
    for color in [[.92, .97, 1.0], [.14, .88, .64]]:
        doc["materials"].append({
            "name": "Example pixels", "doubleSided": True, "emissiveFactor": color,
            "pbrMetallicRoughness": {"baseColorFactor": [*color, 1], "metallicFactor": 0, "roughnessFactor": .44},
        })
    primitives = []
    for mint, xyz, normals, indices in marks(device, holder):
        primitives.append(dict(attributes=dict(POSITION=stream(xyz), NORMAL=stream(normals)),
                               indices=stream(indices, floats=False), material=first+int(mint)))
    assert primitives
    doc["meshes"].append({"primitives": primitives})
    doc["nodes"].append(dict(name="Example display", mesh=len(doc["meshes"])-1))
    doc["scenes"][doc["scene"]]["nodes"].append(len(doc["nodes"])-1)
    doc["buffers"][0]["byteLength"] = len(payload)
    info = json.dumps(doc, separators=(",", ":"), allow_nan=False).encode()
    info += b' ' * (-len(info) % 4)
    header = struct.pack("<4sIII4s", magic, version, 28+len(info)+len(payload), len(info), tag)
    out = header + info + struct.pack("<I4s", len(payload), b"BIN\0") + payload
    assert out[28+len(info):28+len(info)+len(raw)-28-size] == raw[28+size:]
    (Path(destination)/(device+".glb")).write_bytes(out)
    print("MODEL", device, "new bytes", len(out)-len(raw))


for code, attachment in [("band", "lens"), ("scale", "glass"), ("pillbox", "display"), ("mirror", "window")]:
    write_model(code, attachment)
