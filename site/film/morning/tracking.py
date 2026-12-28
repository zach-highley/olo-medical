"""Track the physical edges of the screen in each video. Retain finger occlusion."""
import cv2 as cv
import numpy as np
from pathlib import Path
import sys, json

cv.setNumThreads(2)

def matte(frame):
    b,g,r = cv.split(frame)
    return g.astype(np.float32) - r.astype(np.float32)*.70 - b*.30

def project(coords, pts):
    return cv.perspectiveTransform(np.float32([pts]),coords)[0]

def edge(points, degrees, broad):
    theta = np.deg2rad(degrees)
    n = np.float32([np.sin(theta),-np.cos(theta)])
    for width in [broad,18,9,5,4]:
        proj = points @ n
        filt = points[proj >= proj.max() - width]
        if len(filt) < 10:
            break
        # Fit the line normal and reject the radiused corners.
        x,y,a,b = cv.fitLine(filt,cv.DIST_L12,0,0.01,0.01).reshape(-1)
        new = np.array([y,-x])
        if abs(new @ n) < .98:break
        n = np.sign(new @ n)*new
    return np.r_[n, -np.quantile(points @ n, .993)]

def track(frame):
    h,w = frame.shape[:2]
    part = frame[:,int(.18*w):int(.84*w)]
    mask = (matte(part)>10).astype(np.uint8)
    contour = max(cv.findContours(mask,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_NONE)[0],key=cv.contourArea)
    pts = contour[:,0,:].astype(np.float32) * (1920/w)
    t,r,b,l = [edge(pts,ang,band) for ang,band in [(38,13),(127,52),(224,14),(307,48)]]
    def cross(a,b):
        p=np.cross(a,b)
        return p[:2]/p[2]
    q=np.float32([cross(l,t),cross(t,r),cross(r,b),cross(b,l)])*(w/1920)
    dest=np.float32([[0,0],[200,0],[200,435],[0,435]])
    rect=cv.warpPerspective(mask,cv.getPerspectiveTransform(q,dest),(200,435))
    occ=np.nonzero(cv.erode((1-rect)[70:400,12:-10],np.ones((6,6),np.uint8)))
    if not len(occ[0]):pos=[-1,-1]
    else:
        top=occ[0].min()
        pos=[(np.median(occ[1][occ[0]<top+16])+12)/2,(top+75)/4.35]
    q[:,0]+=int(.18*w)
    return q, np.round(pos,1), rect.mean()

def analyze(clip):
    vid=cv.VideoCapture(f"source/{clip}.mp4")
    i=0
    results=[]
    while True:
        ok,f=vid.read()
        if not ok:break
        q,p,focus=track(f)
        results.append([q.tolist(),p.tolist(),round(focus,4)])
        i+=1
    npdata=np.array([d[0] for d in results])
    print(clip,"frames",i,"motion px p95,max",np.round(np.percentile(abs(np.diff(npdata,axis=0)),[95,100]),2))
    print(np.round(npdata[0]).astype(int))
    print("time, thumb x/y percent")
    for i in range(0,len(results),25):
        print(i//25,*['%2.0f/%2.0f'%tuple(d[1]) for d in results[i:i+25:5]])
    Path(f'scratch/track-{clip}.json').write_text(json.dumps(results))

if __name__=='__main__':
    for arg in sys.argv[1:]:
        analyze(arg)
