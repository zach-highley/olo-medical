"""Footage, framing and grade. Works on moving sources only, without source audio."""
import json
import math
from functools import lru_cache
from pathlib import Path
import cv2 as cv
import numpy as np
from tracking import matte

cv.setNumThreads(3)
FPS = 25

def ramp(x, a=0, b=1):
    z = min(1, max(0, (x-a)/(b-a)))
    return z*z*(3-2*z)

def between(a,b,f):
    return a+(b-a)*f

def rectangle(w,h):
    return np.float32([[0,0],[w,0],[w,h],[0,h]])

def scale(src, width, height):
    mode = cv.INTER_AREA if width < src.shape[1] else cv.INTER_CUBIC
    return cv.resize(src, (width,height), interpolation=mode)

class Media:
    def __init__(self, name):
        path = f'scratch/{name}.mkv' if name in ('call', 'checkin', 'testAPlan', 'testCFamily') else f'source/{name}.mp4'
        self.reader = cv.VideoCapture(path, cv.CAP_FFMPEG, [cv.CAP_PROP_N_THREADS, 3])
        if not self.reader.isOpened():
            raise FileNotFoundError(path)
        self.rate = self.reader.get(cv.CAP_PROP_FPS)
        self.idx, self.last = -100, None

    def frame(self, seconds):
        index = round(seconds * self.rate)
        if self.idx == index:
            return self.last
        if index < self.idx or index-self.idx > 25:
            self.reader.set(cv.CAP_PROP_POS_FRAMES, index)
        else:
            for _ in range(self.idx+1,index):
                self.reader.grab()
        ok, self.last = self.reader.read()
        if not ok:
            raise ValueError(f'frame {index} at {seconds}')
        self.idx = index
        return self.last

@lru_cache(maxsize=6)
def footage(name):
    return Media(name)

def frame(name, seconds):
    return footage(name).frame(seconds)

def fill(src,w,h,x=.5,y=.5,zoom=1):
    """x and y mark the center of interest, measured in the full camera frame."""
    sh,sw = src.shape[:2]
    s = max(w/sw,h/sh)*zoom
    left,top=min(sw-w/s,max(0,sw*x-w/s/2)),min(sh-h/s,max(0,sh*y-h/s/2))
    return cv.warpAffine(src,np.float32([[s,0,-left*s],[0,s,-top*s]]),(w,h),
                         flags=cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)

# Input footage comes from different cameras. Keep skin tones warm, with deep
# blue shadows on the Pacific side and softer daylight in the mountains.
CURVES = {
    "pacific": [(13,8,5),(69,60,53),(156,153,141),(211,213,211),(247,244,238)],
    "morning": [(12,8,7),(54,57,65),(120,140,151),(188,212,228),(235,247,256)],
    "home": [(15,10,7),(48,51,53),(122,131,142),(185,201,212),(233,245,251)],
    "glass": [(9,7,9),(37,40,40),(108,117,124),(195,204,207),(243,250,254)],
    "dawn": [(12,7,5),(54,42,32),(117,91,78),(164,143,129),(212,198,189)],
    "east": [(10,7,5), (101,107,117), (171,185,197), (219,231,243), (235,245,252)],
    "cardigan": [(10,7,5), (116,121,132), (175,188,200), (213,229,239), (237,246,251)],
    "hall": [(12,9,6), (103,115,119), (165,174,183), (206,217,225), (232,241,248)],
    "west": [(12,7,5), (87,77,74), (155,147,149), (218,219,224), (245,247,251)],
    "wrist": [(15,8,6), (66,62,60), (129,126,123), (193,191,187), (247,246,243)],
    "pen": [(12,8,6),(56,55,54),(135,136,136),(202,205,209),(241,248,252)],
}

@lru_cache(maxsize=12)
def lut(label):
    curves=np.array(CURVES[label])
    return np.clip(np.vstack([np.interp(np.arange(256),[0,64,128,192,255],line)
                               for line in curves.T]).T,0,255).astype('uint8').reshape(256,1,3)

def grade(f,label):
    return cv.LUT(f,lut(label))

@lru_cache(maxsize=3)
def corners(clip):
    return np.float32([f[0] for f in json.loads(Path(f'scratch/track-{clip}.json').read_text())])

def inplace(clip,t,app,camera=None):
    """Project an app capture or labeled concept into a moving phone in a live-action plate."""
    src=frame(clip,t)
    q=corners(clip)[round(t*FPS)]
    if camera is not None:
        # Project the original app pixels at the new scale, preserving the thumb in front.
        src=cv.warpAffine(src,camera,(1280,1000),flags=cv.INTER_CUBIC)
        q=cv.transform(q[None,:,:],camera)[0]
    # Keep the moving camera aperture, finger, reflections and home gesture bar.
    # Overscan to the edge. The plate has its own notch over the status area.
    over=np.float32([[-8,54],[1214,54],[1214,2588],[-8,2588]])
    matrix=cv.getPerspectiveTransform(over,q)
    left,top,w,h=cv.boundingRect(q)
    left,top=max(0,left-15),max(0,top-15)
    roi=src[top:top+h+30,left:left+w+30]
    h,w=roi.shape[:2]
    matrix[:2]-=np.float64([[left],[top]])*matrix[2]
    screen=app if isinstance(app,np.ndarray) else frame('app',app)
    # Low pass at the plate's effective focus and sensor resolution.
    scaled=scale(screen,603,1311)
    shot=cv.warpPerspective(scaled,matrix@np.diag([2,2,1]),(w,h),borderMode=cv.BORDER_REPLICATE)
    shot=cv.GaussianBlur(shot, (5,5), .80)
    delta=matte(roi)
    alpha=np.clip((delta-3)/15,0,1)
    alpha=cv.GaussianBlur(alpha,(5,5),1.1)
    glass=np.clip((roi[:,:,1].astype(np.float32)-174)*.54,-95,11)
    values=shot*.815 + np.float32([13,15,19]) + glass[:,:,None]
    a=alpha[:,:,None]
    # Carry lens reflections across the dark aperture and suppress green
    # bounce along the moving edge of the fingertip.
    black=(shot[:,:,1] < 45) & (shot[:,:,2] < 45)
    values[black]=np.maximum(values[black], np.array([38,37,36]))
    surround=roi.astype(np.float32)
    skin=(surround[:,:,2]-surround[:,:,0]>19)&(surround[:,:,1]>88)
    contact = cv.GaussianBlur(cv.dilate(alpha, np.ones((39,39),np.uint8)),(21,21),6)
    bounce=np.minimum(23,np.maximum(0,delta+16))*skin*contact
    surround[:,:,1]-=bounce*.86
    surround[:,:,2]+=bounce*.26
    out=src.copy()
    out[top:top+h,left:left+w]=np.clip(surround*(1-a)+values*a,0,255).astype('uint8')
    return out
