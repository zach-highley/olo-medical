"""Mia on the Pacific side, Tom on the Atlantic. Both are on a voice call."""
import cv2 as cv
import numpy as np
from rushes import frame, grade, fill, ramp
from scene import Draw, finish, DEEP, MILK
from lettering import Titles


def live(name, when, w, h, style, x=.5, y=.5, z=1):
    return grade(fill(frame(name, when), w, h, x, y, z), style)


def start(w, h, t):
    """Let Tom's eyebrows answer the invitation. He is listening here."""
    img = live('pickup', 7.71+t, w,h, 'east', .50 if h>w else .411,.42,1 if h>w else 1.18)
    g = Draw(img)
    if g.tall:
        g.fade(0,1465,0,732,DEEP,.92)
        g.text('Before his bypass',540,1314,92,MILK,440,True)
    else:
        g.fade(0,930,885,351,DEEP,.92)
        g.text('Before his',86,568,99,MILK,440,True,0)
        g.text('bypass',86,671,99,MILK,440,True,0)
    g.tag('Fictional story')
    return finish(g)


def both(w, h, left, right):
    """Stack on mobile. A person or object can move inside each half."""
    shape = (w,h//2) if h>w else (w//2,h)
    return np.concatenate([left(*shape),right(*shape)], axis=0 if h>w else 1)


def clocks(g, smaller=False):
    if g.tall:
        anchors = ((540, 598), (540, 1340))
    else:
        anchors = ((480, 630), (1440, 630))
    g.box(0,0,g.W,g.H,0,DEEP,.27 if smaller else .21)
    if g.tall:
        g.fade(0,1460,0,971,DEEP,.70 if not smaller else .32)
    if not smaller and not g.tall:
        g.fade(0,811,0,212,DEEP,.80)
    for (x,y), place, time in zip(anchors,['San Francisco','North Carolina'],['5:15 am','8:15 am']):
        g.text(time,x,y,97 if smaller else 124,MILK,460,True)
        g.text(place,x,y+72,54 if smaller else 57,MILK,610)


def morning(w,h,t):
    sunset = lambda x,y:live(34024355,1+t*1.34,x,y,'pacific',.458,.48,1.12)
    sunrise = lambda x,y:live(12742745,11.2+t*1.48,x,y,'morning',.322,.49,1.04)
    g = Draw(both(w,h,sunset,sunrise))
    clocks(g)
    return finish(g)


def hello(w,h,t):
    # Match two mouth openings to the stressed vowels in Tom's 'Hey, hon'.
    f = np.interp(t, [0,.42,.60,1.05,1.39,1.56],[5.97,6.56,6.78,7.15,7.42,7.66])
    return live('pickup',f,w,h,'east',.513,.435,1.02 if h>w else 1.25)


def answer(w,h,t):
    # Mia opens on 'Hey', the jaw drops further on 'Dad', closes on the final d.
    f = np.interp(t,[0,.07,.34,.55,.70],[5.67,5.80,6.03,6.22,6.40])
    return live('respond',f,w,h,'west',.453,.458,1.08 if h>w else 1.39)


def quiet(w,h,t):
    """On 'I'm okay', stay on Mia knowing something is wrong."""
    return live('respond',7.27+t*.94,w,h,'west',.455,.501,1.24 if h>w else 1.55)


def listens(w,h,t,first):
    f = (9.78+t*1.07) if first else (13.91+t*1.03)
    return live('pickup',f,w,h,'east',.522,.412,1.08 if h>w else 1.40)


def visit(w,h,t):
    """Start the next call on the notebook, before Tom mentions yesterday."""
    img = live('notes',17.87+t*1.13,w,h,'east',.393 if h>w else .45,.52,1.05)
    g = Draw(img)
    if g.tall:
        g.fade(0,1530,0,530,DEEP,.93)
        g.text('The next morning',540,1317,97,MILK,450,True)
    else:
        g.fade(1920,900,801,450,DEEP,.94)
        g.text('The next',1829,525,103,MILK,450,True,1)
        g.text('morning',1829,640,103,MILK,450,True,1)
    return finish(g)


def reunion(w,h,t):
    # Her laugh begins with the grinder's spin down. Both faces appear at once.
    mia = lambda x,y: live('respond',np.interp(t,[0,.21,.55,1.2],[16.80,17.24,17.86,19.17]),
                          x,y,'west',.444,.454,1.46 if h>w else 1.19)
    tom = lambda x,y: live('window',20.68+t*1.17,x,y,'east',.549,.391,1.30 if h>w else 1.07)
    return both(w,h,mia,tom)


def pour(w,h,t):
    # Two different kitchens and two cups, both moving underneath the titles.
    west = lambda x,y: live(852348, 1.22+t*1.32,x,y,'pacific',.384,.49,1.03)
    east = lambda x,y: live(7301093, 4.44+t*1.62,x,y,'morning',.522,.55,1.62 if h>w else 1.17)
    base = both(w,h,west,east)
    if t < 1.86:
        g = Draw(base)
        g.fade(0,1490 if g.tall else 916,0,68,DEEP,.56)
        clocks(g,True)
        return finish(g)
    u = ramp(t,1.86,2.20)
    screen = np.full_like(base, (43,36,7))
    g = Titles(cv.addWeighted(base,1-.88*u,screen,.88*u,0))
    z = min(1,max(0,(t-1.86)/1.90))
    g.end(z)
    g.word('Future concepts  ·  Devices and family alerts',.5,.721 if h>w else .81,
           37 if h>w else 34,ramp(t,1.88,2.26),False,530,'e2eeea')
    return g.composite()
