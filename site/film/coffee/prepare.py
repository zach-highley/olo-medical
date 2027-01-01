"""Extract the simulator tour. Never ship the private capture or the setup digits.

Recompose a 25 fps work print from actual decoded frames. The simulator uses
variable timing, with long holds on still frames. Use the frame numbers from
the matching take. Completely cover the live entry before output.
"""
import subprocess as sp
from hashlib import sha256
from pathlib import Path
import cv2 as cv
import numpy as np

TAKE = Path("raw/pair.mp4")
EXPECTED = '0ff7889df4eaf8a390979aae86750f0f12a849260a98aa5b4f87100436604e3c'
# print frame, source frame. The space after each gesture is edited for speech.
CUES=[(0,523),(8,524),(20,530),(31,547),(40,556),(48,564),(53,565),
      (56,570),(57,571),(64,572),(136,572),(141,573),(144,577),
      (145,578),(167,578)]

def conceal(frame, count):
    a=frame.copy()
    a[1135:1256,145:1061]=255
    # Dots signal deliberate redaction. No readable partial digits or blur.
    for j in range(count):
        x=603+round(39*(j-4.5))+(12 if j>=5 else -12)
        cv.circle(a,(x,1197),10,(58,42,34),-1,cv.LINE_AA)
    return a

def run():
    assert sha256(TAKE.read_bytes()).hexdigest()==EXPECTED
    cam = cv.VideoCapture(str(TAKE),cv.CAP_FFMPEG,[cv.CAP_PROP_N_THREADS,3])
    cv.setNumThreads(3)
    assert int(cam.get(cv.CAP_PROP_FRAME_COUNT))==625
    frames={}
    for idx in range(579):
        assert cam.grab()
        if idx<523:continue
        ok,im=cam.retrieve()
        assert ok and im.shape==(2622,1206,3)
        if idx<=570:
            im=conceal(im,0)
        frames[idx]=im
    cam.release()
    Path("scratch").mkdir(exist_ok=True)
    command=["ffmpeg","-nostdin","-loglevel","error","-n","-f","rawvideo","-pix_fmt","bgr24",
        "-s","1206x2622","-r","25","-i","-","-pix_fmt","yuv420p","-c:v","libx264",
        "-crf","12","-preset","veryfast","-threads","5","-g","25","-an","-map_metadata","-1","scratch/pair.mkv"]
    with sp.Popen(command,stdin=sp.PIPE) as writer:
        for i in range(168):
            idx=round(np.interp(i,*zip(*CUES)))
            view=frames[idx]
            if idx<571:
                assert np.min(view[1142:1241,160:1048])==255
                view=conceal(view,min(10,int(max(0,i-3)/3)))
            writer.stdin.write(view.tobytes())
    assert writer.returncode==0
    print('TEST 168 frames selected. Entry hidden throughout.')

if __name__=='__main__':
    run()
