# Showing the devices in use

The four products are concepts. The turn, door movement and tilt use earlier Olo design geometry in Blender. The Band icon and weight are examples. There are no measurements from a patient.

The at-home illustrations are fictional scenes created with OpenAI image generation, using a product rendering as a design reference for each one. The [prompts](../../reports/at-home-prompts.json) are included. Details may differ from the models. The site crossfades to the still illustrations. The animations use rendered geometry throughout.

The scale plays a synthetic reading of 163.5 pounds on request. The Sound recording was trimmed, boosted and given a short transition into the last word. It illustrates a spoken display. It does not come from a working scale. The films have no audio.

## Public input models

The [original web models](https://github.com/zach-highley/olo-medical/tree/3ecb4ded15e5efb34d7347a8bcab68938b28a8e7/site/public/devices/media/models) contain the underlying mesh buffers. From this directory, with that earlier revision present in Git history, use a new output directory and Blender 5.3.1.

```sh
OUT=$(mktemp -d)
mkdir "$OUT/original"
for product in band scale pillbox mirror
do
  file="site/public/devices/media/models/$product.glb"
  git show "3ecb4ded15e5efb34d7347a8bcab68938b28a8e7:$file" > "$OUT/original/$product.glb"
done
blender -b --factory-startup --threads 3 --python-exit-code 1 -P screens.py -- "$OUT/original" "$OUT/models"
```

`screens.py` preserves the original buffers and adds the display artwork where needed. The default font is Noto Sans Regular on Linux. An optional third argument can specify the font file.

## Studio process

The published [films](../public/devices/media/film) and [scroll frames](../public/devices/media/motion) are ready to use. Re-rendering the source frames requires the earlier Olo Blender rig, its layout and prepared CAD files. Those inputs are outside this repository. `DEVICE_ROOT` contains `renders/web/film.py` and `timeline.py`. `CAD` points to the prepared geometry. The commands below used Cycles with OptiX. Pass `--device CPU` to use a CPU instead.

```sh
blender -b --factory-startup --threads 6 --python-exit-code 1 -P make.py -- "$DEVICE_ROOT" "$CAD" "$OUT" --samples 64 --size 1280 --folder take
blender -b --factory-startup --threads 6 --python-exit-code 1 -P group.py -- "$DEVICE_ROOT" "$CAD" "$OUT" --samples 48 --width 1600 --folder take
python3 encode.py "$OUT/take" "$OUT" band scale pillbox mirror family
```

The encoder uses FFmpeg, FFprobe and Python. It packs 64 transparent views of each product into eight WebP files for reversible scrolling. The 30 fps films are 8 seconds each and 12 seconds for the group. A still image is available for each.
