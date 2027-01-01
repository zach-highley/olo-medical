"""Two independent Olo accounts. The app and browser are real TEST captures.
The lock-screen graphic uses the exact generic notification and actual icon.
"""
from functools import lru_cache
import numpy as np
import cv2 as cv
import skia
from rushes import frame, ramp
from scene import Draw, DEEP, MILK, MINT, finish
from macro import detailed
from locations import live

@lru_cache(maxsize=5)
def screen(name):
    photo=cv.imread('screens/'+name+'.png')
    if name!='icon': assert photo.shape==(2622,1206,3)
    return photo

def tap(g,x,y,t,hit):
    pt=detailed.matrix@np.array([x,y,1])
    g.taps(pt[0]/pt[2]/g.scale,pt[1]/pt[2]/g.scale,t,hit,32 if g.tall else 29)

def beside(w,h,t):
    # A matching plate keeps the viewer on the right side of the call.
    if t<11.52:
        return live("make",.12+(t-6.36)*.577,w,h,"cardigan",.515,.644,1.38)
    if t<14.24:
        return live("smile",2.59+(t-11.52)*.686,w,h,"west",.483,.433,1.14)
    if t<26.36:
        return live(34024355,8.62+(t-20.8)*1.21,w,h,"pacific",.441,.522,1.21)
    return live("notes",19.25+(t-46.12)*1.05,w,h,'east',.415,.503,1.04)

def focus(w,h,at,image,ratio,cy,angle,label,who,detail):
    # Move the crop between fields, leaving the buttons clear of the captions.
    tall=h>w
    size=.972 if tall else ratio
    cx=201 if tall else 201-.211*402/size
    scene=detailed(w,h,at,image,size,cy,angle,.01,cx,at%17)
    if not tall:
        edge=round(w*(.711-.524*size))
        scene[:,:edge]=beside(edge,h,at)
    g=Draw(scene)
    if tall:
        g.fade(0,121,0,321,DEEP,.97)
        g.fade(0,1824,0,1500,DEEP,.93)
    else:
        g.c.save()
        g.c.clipRect(skia.Rect.MakeWH(edge/g.scale,1080))
        g.fade(0,1033,42,344,DEEP,.98)
        g.fade(0,997,771,779,DEEP,.62)
        g.text(who,76,716,104,MILK,470,True,0,maxw=692)
        g.text(detail,80,802,51,MINT,565,False,0,maxw=676)
        g.c.restore()
    g.tag(f"{who}  ·  {label}" if tall else label)
    return g

def setup(w,h,t):
    tall=h>w
    if t<8.48:
        # Opaque dots replace all ten digits, even while the keyboard moves.
        cursor=np.interp(t,[6.35,7.70,8.32,8.48],[0,1.70,2.03,2.27])
        img=frame("pair",cursor)
        slide=ramp(t,6.35,8.3)
        g=focus(w,h,t,img,.483+.015*slide,429 if tall else 412-23*slide,
            -.16,'Olo Heart  ·  TEST','Dad','North Carolina')
        tap(g,305,474,t,8.30)
    elif t<11.52:
        cursor=np.interp(t,[8.48,11.30,11.52],[2.28,5.60,5.79])
        img=frame("pair",cursor)
        slide=ramp(t,9.27,11.09)
        g=focus(w,h,t,img,.49,415 if tall else 298+61*slide,
            -.16,'Olo Heart  ·  TEST','Dad','North Carolina')
        tap(g,304,470,t,11.31)
    elif t<13.04:
        g=focus(w,h,t,screen('accept'),.465,435 if tall else 417,
            .23,'Olo Family  ·  TEST','Mia','San Francisco')
        tap(g,291,535,t,12.55)
    else:
        g=focus(w,h,t,screen('linked'),.465,435 if tall else 346,
            .23,'Olo Family  ·  TEST','Mia','San Francisco')
    return finish(g)

def notice(w,h,t):
    # No face is smiling in the delivery or call shots.
    tall=h>w
    base=live(34024355,8.62+(t-20.80)*1.21,w,h,"pacific",.452,.522,1.21)
    g=Draw(base)
    g.fade(0,0,0,1300,DEEP,.47)
    start=ramp(t,20.94,21.28)
    x=66 if tall else 451
    y=(781 if tall else 422)-78*(1-start)
    g.text('Mia  ·  San Francisco',540 if tall else 960,y-79,58,MILK,584)
    if start:
        g.c.save()
        g.c.translate(x,y)
        g.c.scale(.91 if tall else 1,.91 if tall else 1)
        g.box(0,16,1038,338,64,DEEP,.35*start)
        g.box(0,0,1038,322,64,'FAF9F7',.986*start)
        g.photo(screen("icon"),45,51,88,88,21)
        g.text("Olo",160,112,61,DEEP,655,True,0)
        g.text("now",982,106,44,'53676B',530,False,1)
        g.text("Time to check in.",48,211,55,DEEP,629,False,0)
        g.text("Open Olo for details.",48,277,55,DEEP,452,False,0)
        g.taps(859,202,t,22.96,32)
        g.c.restore()
    g.tag("Notification  ·  TEST")
    return finish(g)

def alerted(w,h,t):
    # Hold on the original signed-in browser and its single primary action.
    g=focus(w,h,t,screen('alert'),.535,430 if h>w else 328+15*ramp(t,23.2,25.6),
        .19,'Olo Family  ·  TEST','Mia','San Francisco')
    tap(g,292,412,t,25.94)
    return finish(g)

def log_call(w,h,t):
    # A short, independent sample of recording a call, never a dial or prescription.
    k=sum(t>=switch for switch in (47.56,48.80))
    i=min(k,1)
    hit=(47.17,48.75)[i]
    seconds=t-46.12
    cy=(417,531,649)[k] if h>w else (292,589,632)[k]
    g=focus(w,h,t,frame('newcall',seconds),.57,cy,-.14,'Olo Heart  ·  Sample data','Dad','His call log')
    if k<2:tap(g,303.66,(368.33,628.67)[i],t,hit)
    return finish(g)
