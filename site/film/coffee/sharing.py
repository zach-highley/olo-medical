"""The clearly identified 'what if' passage is editorial animation, not the patient app."""
import math
import cv2 as cv
import numpy as np
from functools import lru_cache
from scene import Draw, still, background, plate, live, bgr, DEEP, MILK, MINT, PEACH, TEAL, finish
from rushes import ramp, fill, frame, inplace, grade

@lru_cache(maxsize=3)
def head(name):
    return fill(still(name),244,244,.566 if name=='dad' else .453,.369,1.56 if name=='dad' else 1.38)

def card(g,t,inbox=False):
    """Local design space is 900 by 720, 46 pt minimum type."""
    at=t-(26.37 if inbox else 23.69)
    a=ramp(at,0,.32)
    c=g.c
    c.save()
    c.translate(0,82*(1-a))
    for inset,op in [(18,.04),(12,.05),(6,.07)]:
        g.box(-inset,22-inset,900+inset,736+inset,60+inset,DEEP,op)
    g.box(0,0,900,720,60,'FFFEF9')
    g.photo(head('dad' if inbox else 'mia'),53,54,132,132,66)
    g.text('Dad’s check-in' if inbox else 'Share with Mia?',222,144,73,DEEP,540,True,0,maxw=639)
    for i,(key,value) in enumerate([('Feeling','Tired'),('Weight','Up 3.5 lb'),('Pulse','Higher')]):
        q=ramp(at,.135+.085*i,.43+.085*i)
        y=287+i*102
        g.line(60,y-68,840,y-68,'DDE8E2',1,2)
        g.text(key,64,y,53,'425B60',470,align=0)
        g.text(value,834,y+10*(1-q),56,TEAL,660,align=1,a=.35+.65*q)
    if inbox:
        g.text('Shared by Dad',67,631,47,TEAL,610,align=0)
        g.text('5:15 am',834,631,46,'425B60',480,align=1)
    else:
        press=ramp(t,25.37,25.58)*(1-ramp(t,25.58,25.84))
        sent=ramp(t,25.62,25.86)
        g.box(53+10*press,552+4*press,847-10*press,670-4*press,62,TEAL)
        g.text('Share once',450,631,58,'FFFFFF',665,a=1-sent)
        if sent>0:
            g.tick(315,611,24,MINT,sent)
            g.text('Shared',486,631,58,'FFFFFF',660,a=sent)
        g.taps(684,619,t,25.55,37)
    c.restore()

def share(w,h,t):
    tall=h>w
    step=ramp(t,23.68,24.02)
    if tall:
        view=background(w,h,t)
        hh=round(h*.651)
        view[:hh]=fill(still('dad'),w,hh,.566,.44)
        g=Draw(view)
        g.fade(540,1245,540,570,'052124',1)
        x,y,s=67,732,1.05
    else:
        back=live(17082576,1.3+t-23.60,w,h,'home',.5,.25)
        fog=cv.GaussianBlur(cv.resize(back,(77,48)),(21,21),7)
        bg=cv.transform(cv.resize(fog,(w,h)),np.float32([[.42,0,0,9],[0,.40,0,13],[0,0,.38,7]]))
        bg[:,:w//2]=fill(still('dad'),w//2,h,.596,.48)
        g=Draw(bg)
        x,y,s=1040,142,.90
    g.c.save()
    g.c.translate(x+(1-step)*25,y)
    g.c.scale(s,s)
    card(g,t)
    g.c.restore()
    g.seal()
    return finish(g)

def shared_phone(t):
    """A fictional single-update display for the screen in the moving hand."""
    phone=np.full((2622,1206,3),bgr('DFF0EB'),np.uint8)
    g=Draw(phone)
    g.c.save()
    g.c.translate(88,365)
    g.text('Mia',0,0,94,DEEP,450,True,0)
    g.text('San Francisco',0,81,56,TEAL,510,False,0)
    g.c.restore()
    g.c.save()
    g.c.translate(45,656)
    g.c.scale(1.10,1.10)
    card(g,t,True)
    g.c.restore()
    g.text('Future concept',540,1638,50,DEEP)
    return finish(g)

def arrives(w,h,t):
    moving=inplace(6620404,1.42+t-26.28,shared_phone(t))
    board=grade(fill(moving,w,h,.54,.48,1.03 if h>w else 1.18),'glass')
    g=Draw(board)
    g.seal()
    return finish(g)

def inbox(w,h,t):
    """Pull into the paired composition, with an identical update on her side."""
    tall=h>w
    if tall:
        v=background(w,h,t)
        hh=round(h*.524)
        v[:hh]=live(7670136,3.03+t-27.52,w,hh,'dawn',.61,.55,1.28)
        g=Draw(v)
        g.fade(0,930,0,390,DEEP,1)
        x,y,s=58,756,1.069
        g.text('Mia  ·  San Francisco',540,681,58,MILK,595)
    else:
        image=live(7670136,3.03+t-27.52,w,h,'dawn',.625,.43,1.27)
        g=Draw(image)
        g.fade(0,0,1364,0,DEEP,.69)
        x,y,s=116,181,.842
        g.fade(1920,995,1424,440,DEEP,.76)
        g.text('Mia  ·  San Francisco',1810,750,50,MILK,600,align=1)
    g.c.save();g.c.translate(x,y);g.c.scale(s,s)
    card(g,t,True)
    g.c.restore()
    g.seal()
    return finish(g)
