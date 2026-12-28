"""Assemble the four exterior models at true scale using the original layout."""
from pathlib import Path
import argparse
import math
import sys
from types import SimpleNamespace

import bpy
from mathutils import Matrix, Vector

arg = argparse.ArgumentParser()
for pos in ("root", "cad", "out"):
    arg.add_argument(pos, type=Path)
arg.add_argument("--samples", type=int, default=50)
arg.add_argument("--width", type=int, default=1600)
arg.add_argument("--indices", type=int, nargs="+", default=range(181))
arg.add_argument("--folder", default="take")
arg.add_argument("--device", default="OPTIX", choices=["CPU", "OPTIX", "CUDA"])
arg.add_argument("--font", default="/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf")
args = arg.parse_args(sys.argv[sys.argv.index("--")+1:])
sys.path[:0] = [str(args.root.resolve() / "renders/web"), str(Path(__file__).resolve().parent)]
import film
from finish import set_finish, displays, studio
from timeline import pose

film.rs.clear_scene()
parts = []
boxes = {}
for item in film.FAMILY["items"]:
    name = item["device"]
    objects, move = film.single(name, args.cad)
    if name == "band":
        info = film.DEV[name]
        straps = [p for p in info["parts"] if p["stl"].startswith("strap_")]
        _, extra = film.family.load_device(str(film.DEVICES), dict(info, parts=straps), "straps")
        for part in extra:
            part.parent.parent = objects[0].parent.parent
        objects += extra
    move(pose(name, 0))
    bpy.context.view_layer.update()
    set_finish(name, objects)
    displays(name, objects, args.font)(0)
    group = objects[0].parent.parent
    pivot = bpy.data.objects.new(name+" stand", None)
    bpy.context.scene.collection.objects.link(pivot)
    group.parent = pivot
    pivot.rotation_euler.z = math.radians(item["rot_deg"])
    pivot.location = Vector(item["at_mm"])*.001
    bpy.context.view_layer.update()
    if "beside" in item:
        other, side, gap = item["beside"]
        a, b = boxes[other]
        lo, hi = film.rs.world_bbox(objects)
        if side == "left":
            pivot.location.x += a.x - gap*.001 - hi.x
        elif side == "right":
            pivot.location.x += b.x + gap*.001 - lo.x
        elif side == "front":
            pivot.location.y += a.y - gap*.001 - hi.y
        bpy.context.view_layer.update()
    boxes[name] = film.rs.world_bbox(objects)
    parts += objects

config = film.FAMILY["camera"].copy()
config["fill"] = .85
config["azimuth"] = 0
config["elevation"] = 23
film.rs.PRESETS["family_view"] = config
ns = SimpleNamespace(width=args.width, height=round(args.width * .625), azimuth=None, elevation=None,
                     zoom=1, fstop=-1, exposure=0, samples=args.samples, time_limit=0,
                     threads=4, out=str(args.out))
film.rs.setup_render(ns)
film.backend(args.device)
scene = bpy.context.scene
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "8"
scene.render.image_settings.compression = 20
scene.render.use_persistent_data = True
scene.cycles.use_denoising = True
scene.cycles.adaptive_threshold = .018
scene.cycles.transparent_max_bounces = 20
scene.view_settings.exposure = .05
scene.view_settings.look = "AgX - Medium High Contrast"
lo, hi = film.rs.world_bbox(parts)
center = (lo+hi)/2
studio(center, (hi-lo).length*.5)
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, -.0002))
bpy.context.object.is_shadow_catcher = True
cam, _ = film.rs.add_camera(center, lo, hi, "family_view", ns)
film.studio.frame(cam, parts, center, ns, config, Vector((0, 0, 0)))
location = cam.location.copy()
rotation = cam.rotation_euler.to_matrix()

output = args.out / args.folder / "family"
output.mkdir(exist_ok=True, parents=True)
for i in args.indices:
    path = output / f"{i:03d}.png"
    if path.exists():
        continue
    angle = -math.cos(math.pi*i/180)*14
    orbit = Matrix.Rotation(math.radians(angle), 3, "Z")
    cam.location = center + orbit @ (location-center)
    cam.rotation_euler = (orbit @ rotation).to_euler()
    bpy.context.view_layer.update()
    temp = path.with_suffix(".tmp.png")
    scene.render.filepath = str(temp)
    if "FINISHED" not in bpy.ops.render.render(write_still=True):
        raise RuntimeError(str(path))
    temp.replace(path)
    print("FRAME", i, flush=True)
print("COMPLETE", flush=True)
