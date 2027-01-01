# Coffee’s on me

[Watch with captions](https://olomedical.com/devices) · [Landscape](../../public/devices/media/film/coffee.mp4) · [Portrait](../../public/devices/media/film/coffee-phone.mp4) · [English captions](../../public/devices/media/film/coffee.vtt) · [Read it](https://olomedical.com/devices#transcript)

Tom’s in North Carolina, three hours ahead of Mia in San Francisco. He likes to grind his own coffee. Four days after he comes home from bypass surgery, his daughter calls. Why is the kitchen so quiet?

[See the playback and phone checks](../../../reports/mornings/) · [Compare the previous cut](https://github.com/zach-highley/olo-medical/tree/685f890b6ffed5871640418ec2e6d8e47a840c0e/site/film/coffee/)

## Two mornings

| Time | Picture and sound |
| --- | --- |
| 0–8 s | Before surgery, Mia promises they’ll still have coffee together. Tom opens his plan. For her, their morning call means getting up at 5:15. |
| 8–12 s | She checks whether he wants her to get alerts. Tom taps “Allow alerts” in a **future concept**. |
| 12–19 s | Four days home. Tom picks “Somewhat worse,” chooses “Tired” and saves his check-in. |
| 19–27 s | The scale and band show changes in weight and pulse. Mia hears a ping and taps “Call Dad.” These are **future concepts**. |
| 27–38 s | He says he’s okay. She misses the sound of his grinder. He tells her he had to sit down and agrees to let her call his team. |
| 38–50 s | Mia phones his surgery team. Jo calls him back and asks him to come in. He selects “I got the call” in Olo Heart and saves it. |
| 50–60 s | The next morning, Mia calls again. Tom says he feels better and mentions a change to one of his pills. He turns on the grinder so she can hear. Coffee in both kitchens. |

## What’s on screen

The family, the care team and the medical history are fictional. We edited licensed live-action footage to new synthetic voices. The two greetings and Mia’s laugh follow the movement of the actors’ mouths. The longer lines mostly play over reactions. The actors did not speak the script, and the lip match is approximate. Their presence implies no illness or endorsement.

The labeled Olo Heart scenes are from three recordings with sample data on an iPhone 17 Pro in the iOS 26.5 Simulator. The plan appears on a filmed phone and then fills the frame. Circles mark the taps. The check-in and call log skip some navigation so the camera can stay on each choice. The saved call confirmation is from the app. Together the three sequences run 14.44 seconds.

The consent, readings and automatic ping are labeled “Future concept.” Tom opts in to sharing changes in weight or pulse. His notes stay private. The readings are invented. Mia places both calls herself. The phones, contact screen and ringing are part of the story.

**Today** Olo Heart is in private testing. Dad can review a request for help in Messages and decide whether to send it. The app doesn’t send readings, alert family or contact a care team. Sample mode can’t send messages.

The film shows one invented family. It makes no claims about treatment or outcomes, and it isn’t advice about symptoms. For general background, see [MedlinePlus on going home after heart bypass](https://medlineplus.gov/ency/patientinstructions/000102.htm).

In the [4.8-second silent opening](../../public/devices/media/film/morning.mp4), the thumb lands on “Get ready for surgery.” The hand was filmed separately. The screen is one continuous stretch of the same Simulator take as the plan in the story. These recordings predate two changes elsewhere in the app, on discharge day and in wristband status.

The [eight-second app clip](../../public/devices/media/film/his-request.mp4) on the page shows a request to help with a call. Tom picks “Change request,” then “Help me follow up.” This is a continuous, uncropped recording in sample mode. No text goes out.

## Footage and sound

The [source list](sources.json) links to all 18 source videos with credits and checksums. We used four Olo Heart sample captures across the story, the silent opening and the request clip.

- Coverr supplied the family and grinder footage, including [answering](https://coverr.co/videos/an-old-man-answering-his-smartphone-ug5uizjcgo), [dialing](https://coverr.co/videos/old-man-making-a-call-plxza4ckex), [taking notes](https://coverr.co/videos/old-man-writing-in-a-notebook-jujkfmmbxj), [waiting by the window](https://coverr.co/videos/an-old-man-looking-out-of-the-window-czawtxw8ov), [leaving for the visit](https://coverr.co/videos/an-old-man-leaving-his-apartment-1sysg5mtjd), [the early call](https://coverr.co/videos/a-woman-smiling-while-using-her-smartphone-5kfvzwrrni), [listening](https://coverr.co/videos/emotionally-talking-by-mobile-phone-rpkkoummqw), [the coffee grinder](https://coverr.co/videos/coffee-grinding-process-xtltnwkvvw). See the [Coverr license](https://coverr.co/license) and [terms](https://coverr.co/terms).
- Zlatin Georgiev filmed the [weigh-in](https://www.pexels.com/video/close-up-video-of-person-a-using-weighing-scale-7555158/). Dario Fernandez Ruz filmed the [watch](https://www.pexels.com/video/close-up-video-of-person-using-a-smartwatch-9130464/).
- Asad Mehmood filmed the [Golden Gate Bridge](https://www.pexels.com/video/golden-gate-bridge-at-dusk-aerial-view-34024355/). Jaxon Matthew Willis filmed the [mountain sunrise](https://www.pexels.com/video/drone-footage-of-a-mountain-landscape-at-sunrise-12742745/).
- Distill filmed [the red cup](https://www.pexels.com/video/coffee-at-the-morning-852348/). Taryn Elliott filmed the [morning pour](https://www.pexels.com/video/a-woman-pouring-coffee-7301093/). Milko Robles filmed the [hand writing a note](https://www.pexels.com/video/close-up-video-of-a-person-writing-on-a-paper-8631661/).
- KoolShooters filmed the two phones used for the [plan](https://www.pexels.com/video/video-of-a-person-using-a-smartphone-6620395/) and the [call to the team and silent opening](https://www.pexels.com/video/video-of-a-person-using-a-phone-6620404/).
- Hanna Pad filmed [moving shadows](https://www.pexels.com/video/a-shadow-of-leaves-swaying-in-the-wind-8516625/).

The Golden Gate shot was filmed at dusk. See the [Pexels license](https://www.pexels.com/license/) and [terms](https://www.pexels.com/terms-of-service/). We discarded all source audio. We used Sound for three voices, an original score and sound effects. Each character has a separate performance. Room sound, a phone filter and scene-specific pauses help connect the two sides of the call. The [finished stereo mix](coffee.flac) goes with both cuts. The wordmark and type are from this site.

## Edit and verify

The site uses the finished MP4s, WebVTT and poster directly. To reproduce the picture, use a separate copy of this directory with Python 3.11, [these packages](requirements.txt) and FFmpeg. You’ll need independently licensed footage and cleared sample captures. The private app, raw videos and individual performances are excluded.

Use each key in the source list as a filename in `source/`, for example `source/pickup.mp4` and `source/6620395.mp4`. Match the editions by checksum before tracking. Place the app takes in `raw/` as `testAPlan.mov`, `checkin.mov` and `call.mov`. Copy the site’s `public/devices/brand` directory here as `brand`.

```sh
mkdir -p scratch out
cp coffee.flac out/coffee.flac
for take in testAPlan checkin call; do
  ffmpeg -i raw/$take.mov -vf 'fps=25,format=yuv420p' -an -map_metadata -1 \
    -c:v libx264 -preset ultrafast -qp 0 -g 25 scratch/$take.mkv
done
python3 tracking.py 6620395 6620404
python3 encode.py wide phone
python3 captions.py
bash finish.sh
bash poster.sh
python3 meter.py
```

`cut.py` sets the pace for the two compositions. `captions.py` holds the spoken lines and sound cues. The site reads its transcript from the same caption file, adding short descriptions of the action. On the web, two short descriptions of background sounds sit at the upper right during the check-in to keep the choices clear. Some external players choose their own caption position. `soundtrack.py` documents how we mixed the individual takes. A picture edit needs only the finished mix. `meter.py` checks the audio in both exports, including loudness, mono compatibility and identical AAC packets. If the edit changes, review the tap times, captions, transcript, poster and tests together.

## Silent opening

The page plays this once, leaving a still of Tom and Mia. It skips the download for Reduce Motion, a reported data-saving preference or a direct link to another chapter. The still also works if autoplay is unavailable.

`preview.py` needs only the plan capture, clip 6620404 and its tracking data. It pairs frames 230–349 of the filmed phone with 8–127 of the plan at 25 frames per second, counting from zero. The plan starts changing on frame 65 of the export. Review the fingertip and the button together if you use another take. The script writes `out/morning.mp4` with 120 frames at 1280 × 1000 and no audio track.

## Family request clip

This uses a separate cleared recording of the full phone display at 25 fps. Use frames 63 through 262 inclusive. The poster shows the new draft on frame 243. Both frame numbers and the touch positions in the main edit are specific to the recordings in the manifest.

```sh
ffmpeg -v error -nostdin -y -i raw/testCFamily.mov -an -map 0:v:0 -map_metadata -1 \
  -vf 'trim=start_frame=63:end_frame=263,setpts=PTS-STARTPTS,scale=804:1748:flags=lanczos,format=yuv420p' \
  -c:v libx264 -threads 4 -preset slow -crf 18 -g 50 -profile:v high -pix_fmt yuv420p -movflags +faststart out/his-request.mp4
ffmpeg -v error -nostdin -y -i raw/testCFamily.mov -an -map 0:v:0 -map_metadata -1 \
  -vf 'select=eq(n\,243),scale=804:1748:flags=lanczos' -frames:v 1 -c:v libwebp -quality 91 out/his-request.webp
```
