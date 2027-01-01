# Coffee at eight

[Watch with captions](https://olomedical.com/devices) · [Portrait](../../public/devices/media/film/coffee-phone.mp4) · [Landscape](../../public/devices/media/film/coffee.mp4) · [Transcript](https://olomedical.com/devices#transcript)

“Eight, your time.” That’s five in the morning for Mia in San Francisco. Her dad is in North Carolina, and they have a standing date for coffee by phone.

| Time | What happens |
| --- | --- |
| 0–6 s | Before his bypass, Tom makes sure their coffee date is still on. |
| 6–14 s | Tom enters Mia’s code. He checks her email and allows family alerts. Mia checks his email and accepts. |
| 14–21 s | Four days home. He weighs himself. His band shows a change in pulse. |
| 21–26 s | Mia’s phone lights up. “Time to check in.” She opens Olo Family, sees “A pulse change” and taps “Call Dad.” |
| 26–38 s | Tom had to sit down on the way to the kitchen. Mia asks if she can call his nurse. |
| 38–50 s | Mia calls. Jo calls Tom back and asks him to come in. He records the call in Olo Heart. |
| 50–60 s | The next morning, Mia calls again. Tom tells her how the visit went. They have coffee together. |

## What comes from Olo

The [17-second walkthrough](../../public/devices/media/film/family-setup.mp4) starts with the helper’s test notification step. The [short opening](../../public/devices/media/film/check-on-dad.mp4) puts the alert screen on a filmed phone, then cuts to Dad picking up.

In the main film, about 15 seconds show Olo’s actual screens. Dad’s permission flow comes from Olo Heart in the iOS 27 Simulator. The browser screens come from Olo Family with two isolated TEST accounts. We used a simulated pulse input, a separate test connection and sample data. Tom’s call log is a separate iOS 26.5 Simulator recording. We shortened waits, covered every code digit, added tap markers and moved the camera between actions.

The notification uses the real words and icon in a recreated banner. The scale and band are design concepts. We staged the phone calls, screens for Contacts and ringing, and the times and places. Nobody in this film received care or a real family alert.

[Family alerts](https://olomedical.com/devices#family) are in private testing. Both people must agree. A signed-in helper can see the reason for a check-in. The readings stay private. A person makes each call. The clinic does not receive an alert. Alerts can arrive late or be missed.

## Credits

Tom, Mia and Jo are fictional. The story makes no treatment recommendation or claim about outcomes. The people on screen are actors in licensed footage. Their presence implies no illness or endorsement. We used Sound for three separate synthetic performances, original music and effects. We discarded the source audio. The edit favors listeners and hands during dialogue. Where mouths are visible, synchronization is approximate. The [finished stereo mix](coffee.flac) is shared by both edits.

- Coverr supplied [Tom answering](https://coverr.co/videos/an-old-man-answering-his-smartphone-ug5uizjcgo), [with his phone](https://coverr.co/videos/old-man-making-a-call-plxza4ckex), [taking notes](https://coverr.co/videos/old-man-writing-in-a-notebook-jujkfmmbxj), [by the window](https://coverr.co/videos/an-old-man-looking-out-of-the-window-czawtxw8ov), [Mia before surgery](https://coverr.co/videos/a-woman-smiling-while-using-her-smartphone-5kfvzwrrni) and [Mia listening](https://coverr.co/videos/emotionally-talking-by-mobile-phone-rpkkoummqw). [Coverr license](https://coverr.co/license) and [terms](https://coverr.co/terms).
- Zlatin Georgiev filmed the [weigh-in](https://www.pexels.com/video/close-up-video-of-person-a-using-weighing-scale-7555158/). Dario Fernandez Ruz filmed the [watch](https://www.pexels.com/video/close-up-video-of-person-using-a-smartwatch-9130464/).
- Asad Mehmood filmed the [Golden Gate Bridge](https://www.pexels.com/video/golden-gate-bridge-at-dusk-aerial-view-34024355/) at dusk. Jaxon Matthew Willis filmed the [mountain sunrise](https://www.pexels.com/video/drone-footage-of-a-mountain-landscape-at-sunrise-12742745/).
- Distill filmed [the red cup](https://www.pexels.com/video/coffee-at-the-morning-852348/). Taryn Elliott filmed the [morning pour](https://www.pexels.com/video/a-woman-pouring-coffee-7301093/). Milko Robles filmed the [hand writing a note](https://www.pexels.com/video/close-up-video-of-a-person-writing-on-a-paper-8631661/).
- KoolShooters filmed the [phone](https://www.pexels.com/video/video-of-a-person-using-a-phone-6620404/). Hanna Pad filmed [moving shadows](https://www.pexels.com/video/a-shadow-of-leaves-swaying-in-the-wind-8516625/). [Pexels license](https://www.pexels.com/license/) and [terms](https://www.pexels.com/terms-of-service/).

## Edit and verify

The [source list](sources.json) identifies 15 licensed clips, the TEST inputs and the finished sound. To review the edit, start in this directory. The finished videos and captions are in [media/film](../../public/devices/media/film/). You can run the audio check against them with Python 3.11, [these packages](requirements.txt) and FFmpeg.

```sh
mkdir -p out
cp coffee.flac ../../public/devices/media/film/coffee{,-phone}.mp4 out/
python3 meter.py
```

Rebuilding the picture also requires independently licensed footage and cleared TEST captures. The private software, original takes and individual performances stay out of the public tree. Use an empty working copy. In `source/`, name clips by their keys, for example `pickup.mp4`. Supply the inputs in `raw/` and `screens/` listed in the manifest. Copy the website’s `public/devices/brand` to `brand`. The frame selections, redactions and tracking are specific to these takes. Remap and recheck every one before using different recordings.

```sh
mkdir -p scratch out
cp coffee.flac out/
python3 inputs.py
python3 prepare.py
python3 callback.py
python3 tracking.py 6620404
python3 encode.py wide phone
python3 captions.py
bash finish.sh
bash poster.sh
python3 preview.py
python3 walk.py
python3 meter.py
```

`cut.py` controls timing. `soundtrack.py` records the dialogue and effects edit. `captions.py` writes the 33 cues the site also uses to generate the transcript. Twenty cues show the speaker’s name so the person listening can stay in the picture. Two captions move up during permission taps. External players can place them differently. Check both formats with the controls visible. [Previous cut](https://github.com/zach-highley/olo-medical/tree/15b598bb021e0e37f01b9aafd17be553d796b322/site/film/coffee/).
