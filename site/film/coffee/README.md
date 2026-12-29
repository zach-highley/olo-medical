# Coffee’s on me

[Watch with captions](https://olomedical.com/devices) · [Landscape](../../public/devices/media/film/coffee.mp4) · [Portrait](../../public/devices/media/film/coffee-phone.mp4) · [English captions](../../public/devices/media/film/coffee.vtt) · [Read it](https://olomedical.com/devices#transcript)

Before her dad’s heart bypass, Mia asks him to call her every morning. He’s in North Carolina. She’s in San Francisco, where that’s 5:15 am. Four days home, he feels worn out, shows her his check-in and she calls his surgery team. A nurse calls him back and he goes in that day.

## What’s on screen

Tom, Mia and Jo are fictional. Their faces are AI-generated illustrations and their voices are synthetic. No real patient, clinician or family appears.

Three scenes show the working app. We recorded Olo Heart in the iOS 26.5 Simulator on a simulated iPhone 17 Pro with the app’s built-in sample. They carry the label “Olo Heart · Sample data”. The plan screen is matched onto a filmed phone. In the check-in and call log, the camera moves closer to the relevant controls. A small circle marks each tap. We shortened the pauses between taps.

The scale, the wristband, the shared check-in and Mia’s view of it are future concepts. They’re drawn for this film and labeled “Future concept”. They aren’t in the app. Olo Heart is in private testing, and sample mode can’t send a message. The phone call, the visit and the medicine change are part of the story.

| Time | Image |
| --- | --- |
| 0–10 s | Mia’s request, the plan in Olo Heart, San Francisco at 5:15 am, coffee |
| 10–17 s | A future scale and wristband show his weight and pulse are up |
| 17–24 s | He taps the dial for “Somewhat worse,” selects “Tired” and saves it |
| 24–31 s | He taps “Share once” and Mia reads his check-in, a future concept |
| 31–42 s | Mia calls his surgery team and writes it down. His phone rings |
| 42–45 s | Jo calls from his surgery team |
| 45–49 s | Jo asks him to come in. He records that they spoke in Olo Heart |
| 49–60 s | After his visit, he’s back home and coffee’s on him tomorrow |

The film shows one invented family. It makes no claims about treatment or outcomes, and it isn’t advice about symptoms. For general background, see [MedlinePlus on going home after heart bypass](https://medlineplus.gov/ency/patientinstructions/000102.htm).

The [eight-second app clip](../../public/devices/media/film/his-request.mp4) on the page is a continuous, uncropped display recording of the family request screen in sample mode.

## Credits

We used selected live-action shots and composited them into this film. The people filmed doing everyday activities are illustrative. No endorsement or medical condition is implied. Locations and times are part of the story. The Golden Gate footage was filmed at dusk.

- Asad Mehmood filmed the [Golden Gate Bridge](https://www.pexels.com/video/golden-gate-bridge-at-dusk-aerial-view-34024355/). Jaxon Matthew Willis filmed the [mountain sunrise](https://www.pexels.com/video/drone-footage-of-a-mountain-landscape-at-sunrise-12742745/).
- Taryn Elliott filmed the [morning pour](https://www.pexels.com/video/a-woman-pouring-coffee-7301093/). Milko Robles filmed the [hand writing a note](https://www.pexels.com/video/close-up-video-of-a-person-writing-on-a-paper-8631661/).
- KoolShooters filmed the two phones used for the [plan](https://www.pexels.com/video/video-of-a-person-using-a-smartphone-6620395/) and the [incoming call](https://www.pexels.com/video/video-of-a-person-using-a-phone-6620404/).
- Hanna Pad filmed [moving shadows](https://www.pexels.com/video/a-shadow-of-leaves-swaying-in-the-wind-8516625/) and yudith djo filmed [morning leaves](https://www.pexels.com/video/morning-sunlight-shining-through-tree-branches-17082576/).
- Ivan S filmed the [window scene](https://www.pexels.com/video/woman-using-a-smartphone-by-the-window-7670136/).

See the [Pexels license](https://www.pexels.com/license/), [terms](https://www.pexels.com/terms-of-service/) and [source manifest](sources.json). No stock audio is included. The music and room sound are original. The edit and the [finished soundtrack](coffee.flac) are included here. The site wordmark and fonts come from this repository.

## Edit and verify

The site builds directly from the finished files. A re-edit also needs separately licensed source videos, the character illustrations, cleared app captures and FFmpeg. The private app, original stock files, character illustrations, raw simulator sessions and voice takes are excluded.

For a picture edit, work from this directory in a separate copy. Supply `source/<clip number>.mp4`, the eight illustrations as `source/<name>.png`, and the app captures as `raw/testAPlan.mov`, `raw/checkin.mov` and `raw/call.mov`. The camera paths assume the source editions listed in the manifest. Supply the site’s `public/devices/brand` directory as `brand`. Use Python 3.11 with [these packages](requirements.txt).

```sh
mkdir -p scratch out
cp coffee.flac out/coffee.flac
for take in testAPlan checkin call; do
  ffmpeg -i raw/$take.mov -vf 'fps=25,format=yuv420p' -an -map_metadata -1 \
    -c:v libx264 -preset ultrafast -qp 0 -g 25 scratch/$take.mkv
done
python3 tracking.py 6620395 6620404
python3 meter.py
python3 encode.py wide phone
python3 captions.py
bash finish.sh
```

`cut.py` holds the timeline and the spoken lines. `captions.py` writes the caption file from those lines, and the page builds its transcript from the caption file. `soundtrack.py` and `levels.py` document the mix of the voice takes. A picture edit only needs the supplied mix. Update the tests and poster frames with any story changes.
