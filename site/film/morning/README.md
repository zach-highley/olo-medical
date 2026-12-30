# The morning call

This is an earlier film. [The current story, opening and request clip](../coffee/) use new recordings. The instructions below describe the original edit.

[Landscape](../../public/devices/media/film/their-call.mp4) · [Portrait](../../public/devices/media/film/their-call-phone.mp4) · [English captions](../../public/devices/media/film/their-call.vtt)

At 5:15 am a daughter in San Francisco calls her dad in North Carolina. They work out who will drive him home after heart bypass surgery and who will call in the morning. Four days home, he asks her to help write down the next step.

## What’s on screen

The family and their dialogue are fictional. Olo Heart is in private testing. We recorded the working iPhone app in the iOS 26.5 Simulator on a simulated iPhone 17 Pro, using the app’s built-in sample. The screens are from the patient’s side. No real patient, physical iPhone, remote monitoring, family inbox, appointment, sent message or completed call is shown.

The main film is an edit. We matched the captured app to filmed phone gestures, reframed the actual display to make small text readable and cut between separate sample sessions. The close camera tracks the moving check-in card. The daughter’s view of a text and her replies are story elements. The [six-second app clip](https://github.com/zach-highley/olo-medical/blob/d60997ce5c73b8ac7771eff766647d4a9fb5c208/site/public/devices/media/film/his-request.mp4) is a continuous, uncropped display recording. It shows the selected request change. Sample mode disables sending. Outside sample mode, Dad controls the handoff to Messages and decides whether to send.

| Time | Image |
| --- | --- |
| 0–10 s | The two mornings and the call |
| 10–19 s | Open the plan, review home support and check it off |
| 19–28 s | Back home, trace the dial and select “Tired” |
| 28–36 s | Ask family or a friend, then select “Help me follow up” |
| 36–45 s | His daughter reaches for a pen |

The film illustrates an experience. It makes no claims about treatment, outcomes or what to do about symptoms. For general background, see [MedlinePlus on going home after heart bypass](https://medlineplus.gov/ency/patientinstructions/000102.htm).

## Credits

We used selected live-action shots and composited them into this film. The people filmed doing everyday activities are illustrative. No endorsement or medical condition is implied. Locations and times are part of the story. The Golden Gate footage was filmed at dusk.

- Asad Mehmood filmed the [Golden Gate Bridge](https://www.pexels.com/video/golden-gate-bridge-at-dusk-aerial-view-34024355/). Jaxon Matthew Willis filmed the [mountain sunrise](https://www.pexels.com/video/drone-footage-of-a-mountain-landscape-at-sunrise-12742745/).
- Taryn Elliott filmed the [morning pour](https://www.pexels.com/video/a-woman-pouring-coffee-7301093/). Ron Lach filmed the [hand lowering a phone](https://www.pexels.com/video/elderly-man-using-cellphone-while-sitting-on-sofa-10224032/).
- KoolShooters filmed the two phones used for the [plan](https://www.pexels.com/video/video-of-a-person-using-a-smartphone-6620395/) and [check-in](https://www.pexels.com/video/video-of-a-person-using-a-phone-6620404/).
- Hanna Pad filmed [moving shadows](https://www.pexels.com/video/a-shadow-of-leaves-swaying-in-the-wind-8516625/) and yudith djo filmed [morning leaves](https://www.pexels.com/video/morning-sunlight-shining-through-tree-branches-17082576/).
- Ivan S filmed the [window scene](https://www.pexels.com/video/woman-using-a-smartphone-by-the-window-7670136/) and cottonbro studio filmed the [notepad](https://www.pexels.com/video/close-up-of-a-person-writing-on-a-notepad-9391663/).

See the [Pexels license](https://www.pexels.com/license/), [terms](https://www.pexels.com/terms-of-service/) and [source manifest](sources.json). No stock audio is included. The original score, ambient effects and synthetic narration were made with Sound. The edit and the [finished soundtrack](morning.flac) are included here. The site wordmark and fonts come from this repository.

## Edit and verify

The site builds directly from the finished files. A re-edit also needs separately licensed source videos, a cleared app capture and FFmpeg. The private app, original stock files, raw simulator sessions and audio generation data are excluded.

For a picture edit, work from this directory in a separate copy. Supply `source/<clip number>.mp4`, `app/take1.mov` and `sound/morning.flac`. The last is a copy of the finished soundtrack in this directory. The camera paths assume the source editions listed in the manifest. Supply the site’s `public/devices/brand` directory as `brand`. Use Python 3.11 with [these packages](requirements.txt).

```sh
mkdir -p scratch out
ffmpeg -i app/take1.mov -vf 'fps=25,format=yuv420p' -an -map_metadata -1 \
  -c:v libx264 -preset ultrafast -qp 0 -g 25 scratch/app.mkv
python3 tracking.py 6620395 6620404
python3 organize.py
python3 encode.py wide phone
python3 preview.py
bash finish.sh wide
bash finish.sh phone
bash finish.sh inserts
bash finish.sh pairs
```

An updated capture requires new gesture times, card positions, framing and review of every visible screen. The audio mix recipe in `soundtrack.py` documents the edit of the original takes. A picture edit only needs the supplied mix. Update the captions, transcript, tests and poster frames with any story changes.
