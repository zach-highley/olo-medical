"""Fictional optical displays. The words 'Future concept' stay on this entire sequence."""
import math
import cv2 as cv
import numpy as np
from rushes import frame, fill, ramp
from scene import Draw, still, plate, MINT, MILK, DEEP, PEACH, pen, finish
import skia

def light(video,t,k):
    """Soft, photographed moving window light for the surfaces."""
    h,w=video.shape[:2]
    mask=frame(8516625,t)
    shadow=cv.resize(mask,(96,72),interpolation=cv.INTER_AREA)
    shadow=cv.GaussianBlur(shadow,(17,17),4)
    tint=np.clip(1+k*(np.float32(shadow)-203)/185,.87,1.09)
    return cv.multiply(video,cv.resize(tint,(w,h)),dtype=cv.CV_8U)

def weighing(w,h,dt):
    tall=h>w
    video,xy,k=plate(still('stand'),w,h,.50,.33)
    g=Draw(light(video,1.04+dt*.95,.31))
    x,y=xy(764,169)
    g.c.save()
    g.c.translate(x/g.scale,y/g.scale)
    g.c.scale(k/g.scale,k/g.scale)
    ready=ramp(dt,.31,.56)
    if dt<.53:
        for j in range(3):
            g.dot(-59+59*j,0,8,MINT,(1-ready)*ramp(dt,j*.075,j*.075+.09))
    # Settle on the check-in value from the app sample.
    g.text('170.2',-32,37,115,'BDFAEE',520,a=ready)
    g.text('lb',157,29,53,'BDFAEE',475,a=ready)
    g.c.restore()
    arrive=ramp(dt,.57,1.02)
    if tall:
        g.fade(540,1450,540,783,'03191B',.86)
        cx,cy=540,1188
        align=.5
    else:
        g.fade(80,761,816,656,'03191B',.82)
        cx,cy=77,590
        align=0
    g.text('+3.5 lb',cx,cy+22*(1-arrive),137 if tall else 104,MILK,460,True,align,arrive)
    g.text('since yesterday',cx,cy+82+12*(1-arrive),62 if tall else 45,MILK,510,False,align,arrive)
    g.seal()
    return finish(g)

def band(w,h,dt):
    tall=h>w
    # One dolly cut from the scale to the raised band. Keep all four screen edges in view.
    video,xy,k=plate(still('wear'),w,h,.5,.40,1 if tall else 1.3)
    g=Draw(light(video,5.09+dt,.23))
    x,y=xy(764,430)
    g.c.save()
    g.c.translate(x/g.scale,y/g.scale)
    g.c.scale(k/g.scale,k/g.scale)
    a=ramp(dt,.0,.15)
    first=(dt+.07)%1.07
    beat=math.exp(-((first-.24)/.105)**2)
    if a>0:
        g.dot(0,-55,56+first*42,'F8896D',(.45-.41*min(1,first))*(1-ramp(first,.56,.86)),3.7)
        g.heart(0,-55,37+beat*9,'FFA487')
    g.text('Pulse up',0,81,65,'D5FFF6',600,a=ramp(dt,.11,.34))
    g.c.restore()
    g.seal()
    return finish(g)
