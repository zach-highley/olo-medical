"""5:15. Shared edit points, separate camera paths for wide and phone."""
import numpy as np
import cv2 as cv
from rushes import frame, fill, grade, between, inplace, ramp, FPS
from macro import detailed
from lettering import Titles

# Start times are in seconds on a 25p timeline.
EDITS=[0,2.64,5.08,7.4,9.76,12.56,17.20,19.08,21.00,22.60,
       25.52,28.48,30.32,36.24,38.56,42.12,45]
DURATION=EDITS[-1]

def film(w,h,at):
    portrait=h>w
    cut=max(i for i,v in enumerate(EDITS[:-1]) if at>=v)
    a,b=EDITS[cut:cut+2]
    dt=at-a
    u=dt/(b-a)
    slow=ramp(u,-.16,1.18)
    def lens(start,end):
        return between(start,end,slow)
    def shot(clip,moment,name,x,y=.5,z=1):
        return grade(fill(frame(clip,moment),w,h,x,y,z),name)
    def app(time,ratio,center,roll,tilt,follow=False):
        return detailed(w,h,at,time,ratio,center,roll,tilt,follow=follow,light=at+1.35)
    if cut==0:
        out=shot(34024355,.4+dt*1.55,'pacific',.455 if portrait else .59,.49,1.11)
        layer=Titles(out)
        layer.place("San Francisco","5:15 am",u,False)
        out=layer.composite()
    elif cut==1:
        out=shot(12742745,5+dt*2.1,'morning',.289 if portrait else .49,.46,lens(1.07,1.16))
        layer=Titles(out)
        layer.place("North Carolina","8:15 am",u,True)
        out=layer.composite()
    elif cut==2:
        out=shot(7301093,2.9+dt*1.27,'morning',.532,.57,1.38 if portrait else 1.15)
        layer=Titles(out)
        layer.quote("“I’m fine, honey.”",u,not portrait)
        out=layer.composite()
    elif cut==3:
        # Only the movement of an anonymous hand and phone is used.
        src=frame(10224032,3.83+dt)
        out=grade(fill(src[1280:,:,:],w,h,lens(.433,.429),.49,1.0 if portrait else 1.14),"home")
    elif cut==4:
        # Match the real tap on "Four ways to get ready" to the thumb at 5.2 s.
        plate=inplace(6620395,4.12+dt,14.08+dt)
        out=grade(fill(plate,w,h,.525,.53,lens(1.02,1.08) if portrait else lens(1.05,1.25)),"glass")
    elif cut==5:
        # Match cut into the native transition to the at-home checklist.
        time=20.40+dt
        reach=ramp(dt,1.62,3.25)
        if portrait:
            out=app(time,lens(.856,.992),383+reach*55,lens(1.7,-.34),.036)
        else:
            out=app(time,lens(.526,.653),268+reach*189,lens(1.75,-1.15),.062)
    elif cut==6:
        # A mark next to the plan item. The original user interface slides back.
        out=app(27.44+dt,lens(.988,.831) if portrait else lens(.666,.546),
                449-ramp(dt,.30,1.44)*43 if portrait else 367-ramp(dt,.4,1.6)*55,
                lens(-1.25,.23),.016)
    elif cut==7:
        out=shot(17082576,1.74+dt,"morning",.49,lens(.24,.34),1.10)
        layer=Titles(out)
        layer.vignette(0,1,0,.03,.7)
        layer.word("Day four at home",.5,.54 if portrait else .55,
                   98 if portrait else 107,ramp(u,.02,.24)*(1-ramp(u,.87,1)),True,435)
        out=layer.composite()
    elif cut==8:
        plate=inplace(6620404,5.7+dt,39.68+dt)
        out=grade(fill(plate,w,h,.518,.504,lens(1.03,1.13) if portrait else lens(1.17,1.32)),"glass")
    elif cut==9:
        out=app(44.88+dt*.79,lens(1.124,1.171) if portrait else lens(.529,.599),
                lens(476,460) if portrait else lens(347,375),lens(.75,-.68),-.021,True)
    elif cut==10:
        out=app(55.79+dt,lens(1.104,1.19) if portrait else lens(.551,.687),
                lens(473,447) if portrait else lens(329,408),lens(-.7,.44),.06,True)
    elif cut==11:
        plate=inplace(6620404,7.04+dt,83.48+dt)
        out=grade(fill(plate,w,h,.516,.537,lens(1.08,1.01) if portrait else lens(1.34,1.16)),"glass")
    elif cut==12:
        time=90.22+dt*.91
        move=ramp(dt,.78,1.82)
        if portrait:
            out=app(time,.958+move*.12,426+move*88,lens(-.67,.19),.008)
        else:
            out=app(time,.56+move*.11,372+move*163,lens(-1.27,.04),.015)
    elif cut==13:
        out=shot(7670136,2.9+dt*1.22,"dawn",.61,.47,lens(1.24,1.34))
        layer=Titles(out)
        layer.quote("“You got a pen?”",u,True)
        out=layer.composite()
    elif cut==14:
        out=shot(9391663,.18+dt*1.25,"pen",.561 if portrait else .50,.525,lens(1.0,1.13))
    else:
        # Hold the site mark in the same light as the final conversation.
        plate=shot(34024355,18+dt*.9,"pacific",.46,.49,1.1)
        plate=cv.GaussianBlur(cv.resize(plate,(64,64)),(13,13),3.6)
        out=cv.transform(cv.resize(plate,(w,h)),np.float32([[.36,0,0,25],[0,.34,0,22],[0,0,.28,4]]))
        layer=Titles(out)
        layer.end(u)
        out=layer.composite()
    return out
