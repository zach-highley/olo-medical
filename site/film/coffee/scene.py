"""Camera plates and editorial overlays. Positions for the two cuts are independent."""
from pathlib import Path
from functools import lru_cache
import math
import skia
import cv2 as cv
import numpy as np
from rushes import fill, frame, scale, grade, ramp
from lettering import Titles, color, fontface

MILK='FFF9EE'
DEEP='0A2429'
MINT='A5F6D5'
TEAL='005949'
PEACH='FFB794'

def bgr(h):
    return tuple(bytes.fromhex(h)[::-1])

@lru_cache(maxsize=10)
def still(name):
    image=cv.imread('source/'+name+'.png')
    if image is None:raise FileNotFoundError(name)
    return image

def live(clip,at,w,h,style,x=.5,y=.5,z=1):
    return grade(fill(frame(clip,at),w,h,x,y,z),style)

def plate(src,w,h,x=.5,y=.5,z=1):
    """Fixed photographic framing. No animated stretching of people."""
    sh,sw=src.shape[:2]
    r=max(w/sw,h/sh)*z
    left=min(sw-w/r,max(0,sw*x-w/r/2))
    top=min(sh-h/r,max(0,sh*y-h/r/2))
    return fill(src,w,h,x,y,z),lambda a,b:((a-left)*r,(b-top)*r),r

def background(w,h,t,style='morning'):
    light=frame(8516625,t%10)
    reduced=cv.GaussianBlur(scale(light,90,116),(23,23),8)
    ambient=scale(reduced,w,h)
    return cv.transform(ambient,np.float32([[.21,0,0,16],[0,.22,0,15],[0,0,.13,4]]))

def silence(w,h,t):
    # An out of focus moving patch of Pacific sky.
    src=frame(34024355,18+t*.9)
    wash=cv.GaussianBlur(cv.resize(src,(44,32)),(11,11),2.7)
    return cv.transform(cv.resize(wash,(w,h)),np.float32([[.48,0,0,17],[0,.44,0,15],[0,0,.31,3]]))

@lru_cache(maxsize=1)
def levels():
    # A meter derived from the final program. It is never a real biometric trace.
    return np.array(__import__('json').loads(Path('scratch/call-levels.json').read_text()))

def pen(h,a=1,width=0):
    style=skia.Paint.kStroke_Style if width>0 else skia.Paint.kFill_Style
    return skia.Paint(Color=color(h,min(1,max(0,a))),AntiAlias=True,Style=style,
                      StrokeWidth=width,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join)

class Draw(Titles):
    """Canvas coordinates are in 1920x1080 or 1080x1920 editorial pixels."""
    def __init__(self,video):
        super().__init__(video)
        self.W,self.H=self.w/self.scale,self.h/self.scale
        self.c.scale(self.scale,self.scale)
    def line(self,x,y,x1,y1,shade=MILK,a=1,n=2):
        self.c.drawLine(x,y,x1,y1,pen(shade,a,n))
    def dot(self,x,y,r,shade=MILK,a=1,n=0):
        self.c.drawCircle(x,y,r,pen(shade,a,n))
    def box(self,l,t,r,b,curve,shade,a=1,n=0):
        self.c.drawRoundRect(skia.Rect.MakeLTRB(l,t,r,b),curve,curve,pen(shade,a,n))
    def fade(self,x,y,X,Y,shade=DEEP,a=.9):
        self.c.drawPaint(skia.Paint(Shader=skia.GradientShader.MakeLinear(
            [(x,y),(X,Y)], [color(shade,a),color(shade,0)])))
    def text(self,t,x,y,sz=48,shade=MILK,w=510,serif=False,align=.5,a=1,maxw=None):
        if a<=0:return
        f=skia.Font(fontface(serif,w),sz)
        f.setSubpixel(True)
        f.setHinting(skia.FontHinting.kNone)
        f.setEdging(skia.Font.Edging.kAntiAlias)
        length=f.measureText(t)
        if maxw and length>maxw+2:
            raise ValueError(f'{t}: width {length} exceeds {maxw}')
        self.c.drawString(t,x-length*align,y,f,pen(shade,a))
    def photo(self,arr,x,y,w,h,r=0):
        self.c.save()
        area=skia.Rect.MakeXYWH(x,y,w,h)
        if r>0:self.c.clipRRect(skia.RRect.MakeRectXY(area,r,r),doAntiAlias=True)
        data=cv.cvtColor(arr,cv.COLOR_BGR2RGBA)
        img=skia.Image.fromarray(data,colorType=skia.ColorType.kRGBA_8888_ColorType)
        self.c.drawImageRect(img,area,skia.SamplingOptions(skia.FilterMode.kLinear))
        self.c.restore()
    def tag(self,label,x=52,y=46,dark=True):
        size=40 if self.tall else 35
        font=skia.Font(fontface(False,585),size)
        width=font.measureText(label)+54
        self.box(x,y,x+width,y+size+32,(size+32)/2,DEEP if dark else MILK,.93)
        self.text(label,x+26,y+size+3,size,MILK if dark else DEEP,585,align=0)
    def seal(self,future=True):
        self.tag("Future concept" if future else "Olo Heart  ·  Sample data")
    def taps(self,x,y,t,hit,rad=24):
        # Show finger-down, contact and lift. Inner circle is always translucent.
        t-=hit
        if not -.38<t<.57:return
        down=ramp(t,-.38,-.08)
        a=down*(1-ramp(t,.04,.48))
        r=rad*(1.33-.44*ramp(t,-.29,0)+.4*ramp(t,0,.31))
        y-=r*(1-down)
        self.dot(x,y,r,PEACH,.76*a)
        self.dot(x,y,r,MILK,a,4.5)
        self.dot(x,y,r+2,DEEP,.80*a,2.5)
        if t>=0:
            z=ramp(t,0,.57)
            self.dot(x,y,r+rad*1.8*z,'FA6B47',1-z,5-z*4)
    def levels(self,x,y,t,col=MINT,amplitude=1):
        values=levels()
        for n in range(17):
            pos=round(t*50)+n-9
            v=values[np.clip(pos,0,len(values)-1)]
            h=4+amplitude*(.8+.2*math.cos(.2*n))*v*29
            self.line(x+n*12,y-h,x+n*12,y+h,col,1,6)
    def caller(self,x,y,t,name,a=1):
        self.levels(x,y-17,t,amplitude=a)
        self.text(name,x+229,y,48,MILK,580,False,0)
    def tick(self,x,y,r,shade,a=1):
        self.line(x-r,y,x-r*.29,y+r*.68,shade,a,r*.33)
        self.line(x-r*.29,y+r*.68,x+r,y-r*.67,shade,a,r*.33)
    def heart(self,x,y,r,shade):
        p=skia.Path().moveTo(0,26)
        p.cubicTo(-9,17,-29,6,-29,-8)
        p.cubicTo(-29,-26,-10,-30,0,-17)
        p.cubicTo(10,-30,29,-26,29,-8)
        p.cubicTo(29,6,9,17,0,26)
        p.close()
        self.c.save();self.c.translate(x,y);self.c.scale(r/29,r/29)
        self.c.drawPath(p,pen(shade));self.c.restore()

def finish(g):
    return g.composite()
