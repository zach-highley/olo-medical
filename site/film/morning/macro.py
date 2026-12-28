"""A second, close camera on the iOS recording for small type and decisions."""
from pathlib import Path
import json
import math
import cv2 as cv
import numpy as np
from rushes import FPS, frame, fill, scale, rectangle

OFFSETS={int(k):v/3 for k,v in json.loads(Path("scratch/camera.json").read_text()).items()}

def project(w,h,ratio,cx,cy,roll,tilt=0):
    s=w*ratio/402
    ang=math.radians(roll)
    focal=2.95*max(w,h)
    x=np.float64([[math.cos(ang),-math.sin(ang),w*.5],
                  [math.sin(ang),math.cos(ang),h*.5],[0,0,1]])
    y=np.float64([[s,0,0],[0,s*math.sqrt(1-tilt**2),0],[0,-tilt*s/focal,1]])
    return x@y@np.float64([[1,0,-cx],[0,1,-cy],[0,0,1]])

def loop(t):
    return t if t<10 else 20-t

def daylight(seconds,w,h):
    texture=frame(8516625,loop(seconds%20))
    # Spread a real moving window shadow across a warm table.
    shape=(max(2,w//6), max(2,h//6))
    small=cv.rotate(scale(texture,shape[1],shape[0]),cv.ROTATE_90_CLOCKWISE)
    small=cv.GaussianBlur(small,(9,9),2.6)
    return cv.transform(small,np.float32([[.64,0,0,73],[0,.69,0,72],[0,0,.72,77]]))

def rounded(w,h,r):
    pts=[]
    for xx,yy,start in ((w-r,r,270),(w-r,h-r,0),(r,h-r,90),(r,r,180)):
        for a in np.linspace(start,start+90,21):
            pts.append([xx+r*math.cos(math.radians(a)),yy+r*math.sin(math.radians(a))])
    return np.float32(pts)

def detailed(w,h,t,seconds,ratio,cy,roll,tilt,cx=201,follow=False,light=1):
    """Keep the app readably large. Only the camera moves between native events."""
    motion=OFFSETS[round(seconds*FPS)] if follow else 0
    m=project(w,h,ratio,cx,cy+motion,roll,tilt)
    source=frame("app",seconds)
    def shape(edge,dx=0,dy=0):
        outline=rounded(402+edge*2,874+edge*2,54+edge)-edge
        points=cv.perspectiveTransform(np.array([outline]),m)[0]
        return np.round((points+[dx,dy])*16).astype(np.int32)
    if follow:
        # Start inside the scrolling portion. Keep the camera pinned to
        # the question, away from the fixed system bar during the movement.
        assert cy + motion > 230
    uv=m@np.diag([1/3,1/3,1])
    if ratio*w<915:
        source=scale(source,804,1748)
        uv=m@np.diag([.5,.5,1])
    bg=daylight(light,w,h)
    # A broad contact shadow, a darker close one and a narrow rim.
    poly=shape(8)
    plane=np.zeros(bg.shape[:2],np.uint8)
    cv.fillConvexPoly(plane,np.rint(poly/96).astype('int32'),145,cv.LINE_AA)
    for dx,dy,radius,density in [(-.012,.025,.027,.0026),(-.004,.007,.006,.0033)]:
        sigma=max(radius*min(w,h)/6,1)
        sh=cv.warpAffine(plane,np.float32([[1,0,w*dx/6],[0,1,h*dy/6]]),bg.shape[1::-1])
        sh=cv.GaussianBlur(sh,(0,0),sigma)
        bg=np.uint8(bg*(1-density*sh[:,:,None]))
    bg=scale(bg,w,h)
    for edge,bgr in [(9,(30,29,27)),(8.35,(188,183,178)),(7.3,(80,83,83)),
        (6.5,(51,50,45)),(6.15,(168,156,143)),(5.65,(25,24,21)),(5,(10,10,9)),(.6,(31,30,29))]:
        cv.fillConvexPoly(bg,shape(edge),bgr,cv.LINE_AA,shift=4)
    display=cv.warpPerspective(source,uv,(w,h),flags=cv.INTER_LINEAR)
    mask=np.zeros((h,w),np.uint8)
    cv.fillConvexPoly(mask,shape(0),255,cv.LINE_8,shift=4)
    cv.copyTo(display,mask,bg)
    return bg
