"""Tom chooses one share. This entire passage is a labeled concept."""
from functools import lru_cache
import numpy as np
from locations import live
from scene import Draw, background, bgr, DEEP, MINT, TEAL, finish
from rushes import ramp, fill, inplace, grade


@lru_cache(maxsize=2)
def head(name):
    # Contact thumbnails from the same two live-action takes.
    if name == "dad":
        return live("pickup", 8.32, 244, 244, "east", .511, .396, 1.38)
    return live("respond", 2.18, 244, 244, "west", .530, .370, 2.14)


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

def share(w, h, t):
    """His finger lands while Share once is pressed. Nothing is sent."""
    step = ramp(t, 23.62, 23.95)
    seconds = .02+(t-23.60)*.985
    if h > w:
        view = background(w,h,t)
        hh = round(h*.57)
        view[:hh] = live('make', seconds, w, hh, 'cardigan', .512, .574, 1.43)
        g = Draw(view)
        g.fade(540, hh/g.scale, 540, hh/g.scale-429, DEEP, 1)
        x,y,s = 67,712,1.05
    else:
        g = Draw(live('make', seconds, w, h, 'cardigan', .69, .53, 1.52))
        g.fade(1758,0,760,0,DEEP,.79)
        x,y,s = 1010,150,.90
    g.c.save()
    g.c.translate(x+29*(1-step),y)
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

def inbox(w, h, t):
    """The same update arrives on Mia's phone across the country."""
    seconds = 1.48+(t-27.36)*.79
    if h > w:
        v = background(w,h,t)
        hh = round(h*.541)
        v[:hh] = live('smile', seconds, w, hh, 'west', .485, .455, 1.07)
        g = Draw(v)
        g.fade(0,hh/g.scale,0,577,DEEP,1)
        x,y,s = 58,723,1.069
    else:
        image = live('smile', seconds, w, h, 'west', .324, .49, 1.44)
        g = Draw(image)
        g.fade(0,165,1280,439,DEEP,.79)
        x,y,s = 81,172,.84
    g.c.save()
    g.c.translate(x,y)
    g.c.scale(s,s)
    card(g,t,True)
    g.c.restore()
    g.seal()
    return finish(g)
