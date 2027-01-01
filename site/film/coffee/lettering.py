"""Titles, set in the website's typefaces, and the existing navigation wordmark."""
import functools
import io
import skia
import cv2 as cv
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

@functools.lru_cache(maxsize=40)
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

    def composite(self):
        pixels=self.screen.makeImageSnapshot().toarray(colorType=skia.ColorType.kBGRA_8888_ColorType)
        alpha=pixels[:,:,3]
        weight=cv.cvtColor(alpha,cv.COLOR_GRAY2BGR)
        bg=cv.multiply(self.video,255-weight,scale=1/255)
        fg=cv.cvtColor(pixels,cv.COLOR_BGRA2BGR)
        return cv.add(bg,cv.multiply(fg,weight,scale=1/255))
