"""Titles, set in the website's typefaces, and the existing navigation wordmark."""
import functools
import io
import math
import skia
import numpy as np
import cv2 as cv
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from rushes import ramp

@functools.lru_cache(maxsize=12)
def fontface(serif,weight):
    name="source-serif-4" if serif else "atkinson-hyperlegible-next"
    f=TTFont(f"brand/type/{name}.woff2")
    f=instantiateVariableFont(f,{"wght":weight})
    data=io.BytesIO()
    f.flavor=None
    f.save(data)
    return skia.Typeface.MakeFromData(skia.Data.MakeWithCopy(data.getvalue()))

def color(hex,a):
    return skia.ColorSetARGB(round(255*a),*bytes.fromhex(hex))

class Titles:
    def __init__(self, video):
        h,w=video.shape[:2]
        self.w,self.h=w,h
        self.scale=min(w,h)/1080
        self.tall=h>w
        self.video=video
        self.screen=skia.Surface(w,h)
        self.c=self.screen.getCanvas()
        self.c.clear(skia.ColorTRANSPARENT)

    def word(self,text,x,y,size,alpha=1,serif=False,weight=510,shade="fffdf8",align=.5):
        if alpha<=0:return
        size*=self.scale
        font=skia.Font(fontface(serif,weight),size)
        font.setSubpixel(True)
        font.setHinting(skia.FontHinting.kNone)
        font.setEdging(skia.Font.Edging.kAntiAlias)
        pen=skia.Paint(AntiAlias=True, Color=color(shade,alpha))
        self.c.drawString(text,self.w*x-align*font.measureText(text),self.h*y,font,pen)

    def mark(self,y,size,alpha):
        c=self.c
        c.save()
        k=size*self.scale/102
        c.translate((self.w-102*k)/2,self.h*y-17.5*k)
        c.scale(k,k)
        pen=skia.Paint(AntiAlias=True,Color=color("fffdf8",alpha),
            Style=skia.Paint.kStroke_Style,StrokeWidth=5.4,StrokeCap=skia.Paint.kRound_Cap)
        for x in (17.5,84.5):c.drawCircle(x,17.5,14.6,pen)
        path=skia.Path().moveTo(44,3).lineTo(44,17.5)
        path.cubicTo(44,25.56,50.54,32.1,58.6,32.1).lineTo(63,32.1)
        c.drawPath(path,pen)
        c.restore()

    def vignette(self,x1,y1,x2,y2,a):
        self.c.drawPaint(skia.Paint(Shader=skia.GradientShader.MakeLinear(
            [(x1*self.w,y1*self.h),(x2*self.w,y2*self.h)],
            [color("04191d",a),color("04191d",0)])))

    def place(self,name,time,u,east):
        a=ramp(u,.03,.41)*(1-ramp(u,.89,1))
        if self.tall:
            x=.5
            y=.588 if east else .576
            self.vignette(0,.69,0,.29,.72 if east else .67)
        else:
            x=.728 if east else .74
            y=.505
            self.vignette(1,.5,.31,.5,.54 if east else .25)
        self.word(time,x,y+.012*(1-a),115 if self.tall else 106,a,True,430)
        self.word(name,x,y+(.039 if self.tall else .068),46 if self.tall else 40,a,False,460)

    def quote(self,line,u,side=False):
        a=ramp(u,0,.18)*(1-ramp(u,.86,1))
        if self.tall:
            self.vignette(0,.83,0,.34,.73)
            align=.5
            x=.50
            y=.644
        else:
            y=.50
            x=.247 if side else .50
            align=.5
            if side:self.vignette(.08,.5,.615,.5,.76)
            else:self.vignette(0,1,0,.12,.6)
        self.word("Dad",x,y-.03,41 if self.tall else 35,a,False,550,"fffaf2",align)
        self.word(line,x,y+(.037 if self.tall else .07)+.009*(1-a),
                  98 if self.tall else 82,a,True,430,"fffdf9",align)

    def end(self,u):
        a=ramp(u,0,.17)*(1-ramp(u,.96,1))
        self.mark(.435,310 if self.tall else 263,a)
        self.word("Heart",.5,.537 if self.tall else .58,92 if self.tall else 76,a,True,420)
        self.word("Fictional story  ·  Sample data",.5,.67 if self.tall else .749,
                  41 if self.tall else 32,a,False,435,"d8e2de")

    def composite(self):
        pixels=self.screen.makeImageSnapshot().toarray(colorType=skia.ColorType.kBGRA_8888_ColorType)
        alpha=pixels[:,:,3]
        weight=cv.cvtColor(alpha,cv.COLOR_GRAY2BGR)
        bg=cv.multiply(self.video,255-weight,scale=1/255)
        fg=cv.cvtColor(pixels,cv.COLOR_BGRA2BGR)
        return cv.add(bg,cv.multiply(fg,weight,scale=1/255))
