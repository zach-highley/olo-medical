# Coffee’s on me

[Watch with captions](https://olomedical.com/devices) · [Landscape](../../public/devices/media/film/coffee.mp4) · [Portrait](../../public/devices/media/film/coffee-phone.mp4) · [English captions](../../public/devices/media/film/coffee.vtt) · [Read it](https://olomedical.com/devices#transcript)

Four days after Tom comes home from heart bypass surgery, Mia hears something strange on their morning call. Silence. Where’s Dad’s coffee grinder?

## The call

| Time | Picture and sound |
| --- | --- |
| 0–10 s | Before surgery, Mia asks for coffee together every day. Tom’s in North Carolina. For her in San Francisco, that means 5:15 am. He opens his plan. |
| 10–18 s | The grinder is quiet. We see a scale and a change on his wrist. |
| 18–24 s | Tom tells her he had to sit down. He taps “Somewhat worse,” opens “Record my concerns,” picks “Tired” and saves it. |
| 24–31 s | Mia asks to look with him. Tom taps “Share once.” She checks the change with him and asks permission to call. |
| 31–41 s | Mia calls his surgery team. His phone rings. |
| 41–49 s | Jo asks him to come in. He records “Spoke with someone,” “Surgery team” and “I got the call” and saves the entry. |
| 49–60 s | He gets a ride. After his visit, he tells her about a medication change and asks her to listen. She recognizes the grinder. |

## What’s on screen

Tom, Mia and Jo are fictional. We cut licensed live-action footage to an original conversation. The voices are synthetic. We recorded the dialogue separately, so mouth movements don’t always match the words. Nobody pictured is giving a testimonial. The roles, locations, times and medical history are invented.

Three scenes show the working app. We recorded Olo Heart in the iOS 26.5 Simulator on a simulated iPhone 17 Pro with the app’s built-in sample. They carry the label “Olo Heart · Sample data”. You first see the plan on a filmed phone. We cut to the recording before Tom taps “Get ready for surgery.” A circle shows where he touches the screen. We cut between answers in the check-in and call log, skipping the pauses and two taps on Next. After Tom taps “Save call,” you can see the confirmation in the app.

The scale readout, wristband display, “Share once” and Mia’s view are labeled “Future concept.” We placed the readings on filmed devices. They don’t come from a person or a connected device. Mia makes the call herself. Olo Heart is in private testing. The current app lets you review a request in Messages and choose whether to send it. Sample mode cannot send.

The film shows one invented family. It makes no claims about treatment or outcomes, and it isn’t advice about symptoms. For general background, see [MedlinePlus on going home after heart bypass](https://medlineplus.gov/ency/patientinstructions/000102.htm).

In the [4.8-second silent opening](../../public/devices/media/film/morning.mp4), the thumb lands on “Get ready for surgery.” The hand was filmed separately. The screen is one continuous stretch of the same Simulator take as the plan in the story. These recordings predate two changes elsewhere in the app, on discharge day and in wristband status.

The [eight-second app clip](../../public/devices/media/film/his-request.mp4) on the page shows a request to help with a call. Tom picks “Change request,” then “Help me follow up.” This is a continuous, uncropped recording in sample mode. No text goes out.

## Footage and sound

The [source list](sources.json) links to all 17 shots with credits and checksums. The two phone recordings on the page and the story use four sample captures in total.

- Coverr supplied the family and grinder footage, including [answering](https://coverr.co/videos/an-old-man-answering-his-smartphone-ug5uizjcgo), [dialing](https://coverr.co/videos/old-man-making-a-call-plxza4ckex), [taking notes](https://coverr.co/videos/old-man-writing-in-a-notebook-jujkfmmbxj), [waiting by the window](https://coverr.co/videos/an-old-man-looking-out-of-the-window-czawtxw8ov), [leaving for the visit](https://coverr.co/videos/an-old-man-leaving-his-apartment-1sysg5mtjd), [the early call](https://coverr.co/videos/a-woman-smiling-while-using-her-smartphone-5kfvzwrrni), [listening](https://coverr.co/videos/emotionally-talking-by-mobile-phone-rpkkoummqw), [the coffee grinder](https://coverr.co/videos/coffee-grinding-process-xtltnwkvvw). See the [Coverr license](https://coverr.co/license) and [terms](https://coverr.co/terms).
- Zlatin Georgiev filmed the [weigh-in](https://www.pexels.com/video/close-up-video-of-person-a-using-weighing-scale-7555158/). Dario Fernandez Ruz filmed the [watch](https://www.pexels.com/video/close-up-video-of-person-using-a-smartwatch-9130464/).
- Asad Mehmood filmed the [Golden Gate Bridge](https://www.pexels.com/video/golden-gate-bridge-at-dusk-aerial-view-34024355/). Jaxon Matthew Willis filmed the [mountain sunrise](https://www.pexels.com/video/drone-footage-of-a-mountain-landscape-at-sunrise-12742745/).
- Taryn Elliott filmed the [morning pour](https://www.pexels.com/video/a-woman-pouring-coffee-7301093/). Milko Robles filmed the [hand writing a note](https://www.pexels.com/video/close-up-video-of-a-person-writing-on-a-paper-8631661/).
- KoolShooters filmed the two phones used for the [plan](https://www.pexels.com/video/video-of-a-person-using-a-smartphone-6620395/) and the [incoming call and silent opening](https://www.pexels.com/video/video-of-a-person-using-a-phone-6620404/).
- Hanna Pad filmed [moving shadows](https://www.pexels.com/video/a-shadow-of-leaves-swaying-in-the-wind-8516625/) and yudith djo filmed [morning leaves](https://www.pexels.com/video/morning-sunlight-shining-through-tree-branches-17082576/).

The Golden Gate shot was filmed at dusk. See the [Pexels license](https://www.pexels.com/license/) and [terms](https://www.pexels.com/terms-of-service/). We discarded all source audio. We used Sound for the fictional voices, original score and sound effects. The [finished stereo mix](coffee.flac) goes with both cuts. The wordmark and type are from this site.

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

`cut.py` sets the pace for the two compositions. `captions.py` holds the spoken lines and sound cues. The site reads its transcript from the same caption file, adding short descriptions of the action. `soundtrack.py` documents how we mixed the individual takes. A picture edit needs only the finished mix. `meter.py` checks the audio in both exports, including loudness, mono compatibility and identical AAC packets. If the edit changes, review the tap times, captions, transcript, poster and tests together.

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
