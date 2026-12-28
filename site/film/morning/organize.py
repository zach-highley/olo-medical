"""Prepare optical tracking data for the two native check-in shots."""
from pathlib import Path
import numpy as np
import cv2 as cv
import json
from rushes import FPS,frame

def content_track(start, end, at, box):
    # Follow the card in the captured app while the simulator's sample
    # banner moves. Do not modify the text, dial values or control states.
    x,y,w,h=[v*3 for v in box]
    gray=lambda t:cv.cvtColor(frame("app",t),cv.COLOR_BGR2GRAY)
    target=gray(at)[y:y+h,x:x+w].copy()
    errors=[]
    offsets={}
    for i in range(round(start*FPS),round(end*FPS)+1):
        clip=gray(i/FPS)[y-72:y+h+218,x:x+w]
        corr=cv.matchTemplate(clip,target,cv.TM_CCOEFF_NORMED)
        _,score,_,(_,p)=cv.minMaxLoc(corr)
        offsets[i]=p-72
        if score<.90:errors.append((round(i/FPS,2),round(score,2)))
    print("offset",min(offsets.values()),max(offsets.values()),"possible outliers",errors[:6])
    return offsets

tracks=content_track(42.5,47.2,44.64,(39,186,300,53))
tracks.update(content_track(53,61,55.12,(39,183,290,31)))
Path("scratch/camera.json").write_text(json.dumps(tracks))
