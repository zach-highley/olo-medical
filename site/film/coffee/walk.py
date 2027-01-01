"""A short opt-in walk-through made only from the two TEST accounts."""
from pathlib import Path
import subprocess as sp
import cv2 as cv
import numpy as np

from rushes import FPS, frame, scale
from scene import Draw, MILK, MINT, DEEP, finish
from sharing import screen

LENGTH = 17
WIDTH, HEIGHT = 804, 1748


def video(t):
    if t < 2.60:
        shot = screen("test")
        label, who = "Mia tests her phone", "Olo Family"
        touch = 287, 425, 2.27
    elif t < 5.60:
        cursor = np.interp(t, [2.6, 4.98, 5.36, 5.6], [0, 1.86, 2.03, 2.27])
        shot = frame("pair", cursor)
        label, who = "Dad enters Mia’s code", "Olo Heart"
        touch = 306, 475, 5.32
    elif t < 9.52:
        cursor = np.interp(t, [5.60, 8.75, 9.03, 9.23, 9.52], [2.28, 5.34, 5.44, 5.68, 5.80])
        shot = frame("pair", cursor)
        label, who = "Dad gives permission", "Olo Heart"
        touch = 305, 469, 9.01
    elif t < 12.92:
        shot = screen("accept")
        label, who = "Mia accepts", "Olo Family"
        touch = 302, 534, 12.52
    elif t < 14.76:
        shot = screen("linked")
        label, who = "They’re connected", "Olo Family"
        touch = None
    else:
        shot = screen("alert")
        label, who = "After an alert", "Olo Family"
        touch = 290, 412, 16.62
    g = Draw(scale(shot, WIDTH, HEIGHT))
    unit = 1080 / 402
    # Use the navigation area for the editorial label. Keep the app controls
    # and the entire decision, including Stop alerts, readable underneath.
    g.box(0, 0, 1080, 273, 0, DEEP)
    g.text(who + '  ·  TEST', 540, 107, 47, MINT, 580)
    g.text(label, 540, 204, 75, MILK, 460, True, maxw=1006)
    if touch:
        x, y, at = touch
        g.taps(x * unit, y * unit, t, at, 34)
    return finish(g)


def main():
    name = Path('out/family-setup')
    name.parent.mkdir(exist_ok=True)
    cmd = ['ffmpeg','-nostdin','-v','error','-n','-f','rawvideo','-pix_fmt','bgr24',
           '-s',f'{WIDTH}x{HEIGHT}','-r',str(FPS),'-i','-',
           '-vf','scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p',
           '-c:v','libx264','-threads','4','-preset','slow','-g','100','-crf','20',
           '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
           '-map_metadata','-1','-an','-movflags','+faststart',str(name)+'.mp4']
    with sp.Popen(cmd,stdin=sp.PIPE) as proc:
        for i in range(LENGTH * FPS):
            shot = video(i / FPS)
            proc.stdin.write(shot.tobytes())
            if i == 394:
                assert cv.imwrite(str(name)+'.webp',shot,[cv.IMWRITE_WEBP_QUALITY,89])
    if proc.returncode:
        raise ValueError('Could not export the family tour')
    print(name, LENGTH * FPS, 'frames')


if __name__ == '__main__':
    main()
