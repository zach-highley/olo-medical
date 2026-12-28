"""Exterior-only camera move and real joints using the Olo Blender film rig."""
from pathlib import Path
import argparse
import math
import sys
from types import SimpleNamespace
from time import monotonic

import bpy
import numpy as np
from mathutils import Vector

cli = argparse.ArgumentParser()
for pos in ("root", "cad", "out"):
    cli.add_argument(pos, type=Path)
cli.add_argument("--size", type=int, default=1280)
cli.add_argument("--samples", type=int, default=64)
cli.add_argument("--indices", type=int, nargs="+", default=range(127))
cli.add_argument("--only", nargs="+", default=["band", "scale", "pillbox", "mirror"])
cli.add_argument("--font", default="/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf")
cli.add_argument("--device", default="OPTIX", choices=["CPU", "OPTIX", "CUDA"])
cli.add_argument("--folder", default="take")
args = cli.parse_args(sys.argv[sys.argv.index("--")+1:])
sys.path.insert(0, str(args.root.resolve() / "renders/web"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import film
from finish import set_finish, displays, studio
from timeline import ease, pose


def assembly(code):
    objects, move = film.single(code, args.cad)
    if code == "band":
        info = film.DEV[code]
        straps = [p for p in info["parts"] if p["stl"].startswith("strap_")]
        _, extra = film.family.load_device(str(film.DEVICES), dict(info, parts=straps), "straps")
        for part in extra:
            part.parent.parent = objects[0].parent.parent
        objects += extra

    def position(u):
        state = pose(code, u * {"pillbox": .65, "mirror": .33}.get(code, 0))
        if "cutaway" in state:
            state["cutaway"] = 0
        move(state)
        bpy.context.view_layer.update()

    position(0)
    set_finish(code, objects)
    update = displays(code, objects, args.font)
    return objects, position, update


def setup():
    ns = SimpleNamespace(width=args.size, height=args.size, azimuth=None, elevation=None,
                         zoom=1, fstop=-1, exposure=0, samples=args.samples, time_limit=0,
                         threads=6, out=str(args.out))
    film.rs.setup_render(ns)
    film.backend(args.device)
    scene = bpy.context.scene
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.compression = 18
    scene.render.use_persistent_data = True
    scene.cycles.use_denoising = True
    scene.cycles.adaptive_threshold = .015
    scene.cycles.max_bounces = 8
    scene.cycles.transparent_max_bounces = 20
    scene.view_settings.exposure = .05
    scene.view_settings.look = "AgX - Medium High Contrast"
    return scene


def compose(code):
    film.rs.clear_scene()
    meshes, move, display = assembly(code)
    scene = setup()
    lo, hi = film.rs.world_bbox(meshes)
    center = (lo+hi)/2
    radius = (hi-lo).length/2
    studio(center, radius)
    bpy.ops.object.camera_add()
    cam = scene.camera = bpy.context.object
    cam.data.lens = 82
    cam.data.clip_start = .0005
    positions = []
    for obj in meshes:
        xyz = np.empty(len(obj.data.vertices)*3, dtype=np.float32)
        obj.data.vertices.foreach_get('co', xyz)
        positions.append((obj, xyz.reshape(-1, 3)))

    def animate(u):
        move(u)
        display(u)
        t = .7*ease(u, 0, 1)+.3*u
        arc = math.sin(math.pi*t)
        az, el = {
            "band": (40-61*t, 34+35*t-18*arc),
            "scale": (-38+47*t, 41+32*t-15*arc),
            "pillbox": (32-42*t, 32-10*t+20*arc),
            "mirror": (-34+54*t, 14-11*t-4*arc),
        }[code]
        a, b = math.radians(az), math.radians(el)
        axis = Vector((math.sin(a)*math.cos(b), -math.cos(a)*math.cos(b), math.sin(b)))
        cam.rotation_euler = (-axis).to_track_quat("-Z", "Y").to_euler()
        world = np.array(cam.rotation_euler.to_matrix())
        projected = []
        for obj, vertices in positions:
            matrix = np.array(obj.matrix_world)
            projected.append(vertices @ (world.T @ matrix[:3, :3]).T + matrix[:3, 3] @ world)
        xyz = np.concatenate(projected)
        center = (xyz.min(axis=0)+xyz.max(axis=0))/2
        fill = .86 + .045*t
        # Perspective bounds in camera space. Recenter along both image axes.
        for _ in range(3):
            local = xyz - center
            distance = max(np.abs(local[:, :2]).max(axis=1)*cam.data.lens/(18*fill)+local[:, 2])
            xy = local[:, :2] * (distance / (distance-local[:, 2]))[:, None]
            center[:2] += (xy.min(axis=0)+xy.max(axis=0))/2
        cam.location = Vector(world @ center) + axis*distance
        bpy.context.view_layer.update()
    return animate


for name in args.only:
    output = args.out / args.folder / name
    output.mkdir(parents=True, exist_ok=True)
    animate = compose(name)
    for index in args.indices:
        path = output / f"{index:03d}.png"
        if path.is_file():
            continue
        start = monotonic()
        animate(index/126)
        temp = path.with_suffix(".tmp.png")
        bpy.context.scene.render.filepath = str(temp)
        if "FINISHED" not in bpy.ops.render.render(write_still=True):
            raise RuntimeError(str(path))
        temp.replace(path)
        print("FRAME", name, index, round(monotonic()-start, 2), flush=True)
print("COMPLETE", flush=True)
