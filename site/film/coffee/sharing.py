"""Two labeled future features. No automatic alert exists in the current app."""
from functools import lru_cache
import skia
from locations import live
from scene import Draw, background, finish, DEEP, MILK, MINT, TEAL, pen
from rushes import ramp


@lru_cache(maxsize=2)
def portrait(dad):
    if dad:
        return live('pickup',8.32,280,280,'east',.511,.396,1.38)
    return live('respond',2.18,280,280,'west',.530,.370,2.14)


def surface(g,height):
    for r in (26,13,6):
        g.box(-r,24-r,900+r,height+24+r,59+r,DEEP,.05)
    g.box(0,0,900,height,59,'FFFEF9')


def scene(w,h,sec,west):
    if h > w:
        view = background(w,h,sec)
        split = round(h*.57)
        view[:split] = (live('smile',sec,w,split,'west',.483,.467,1.03) if west
                        else live('make',sec,w,split,'cardigan',.512,.574,1.44))
        g = Draw(view)
        g.fade(540,split/g.scale,540,split/g.scale-401,DEEP,1)
        x,y,s = (57,736,1.073) if west else (68,788,1.05)
    elif west:
        g = Draw(live('smile',sec,w,h,'west',.324,.497,1.44))
        g.fade(0,165,1280,439,DEEP,.82)
        x,y,s = 83,182,.92
    else:
        g = Draw(live('make',sec,w,h,'cardigan',.69,.53,1.55))
        g.fade(1758,0,760,0,DEEP,.79)
        x,y,s = 975,222,.94
    g.c.save()
    g.c.translate(x,y)
    g.c.scale(s,s)
    return g


def call_icon(g,x,y):
    p = skia.Path().moveTo(-24,-31)
    p.cubicTo(-45,-26,-30,3,-14,17)
    p.cubicTo(10,39,28,40,33,21)
    p.cubicTo(35,14,17,4,12,5)
    p.lineTo(4,12)
    p.cubicTo(-1,12,-14,0,-14,-6)
    p.lineTo(-7,-13)
    p.cubicTo(-5,-17,-18,-35,-24,-31)
    p.close()
    g.c.save()
    g.c.translate(x,y)
    g.c.drawPath(p,pen(MILK))
    g.c.restore()


def button(g,t,y,hit,caller):
    press = ramp(t,hit-.19,hit)*(1-ramp(t,hit,hit+.19))
    done = ramp(t,hit+.04,hit+.17)
    g.box(52+10*press,y-73+5*press,848-10*press,y+73-5*press,73,TEAL)
    if caller:
        call_icon(g,310,y)
        g.text('Call Dad',499,y+22,64,'FFFFFF',655,a=1-done)
        g.text('Calling…',499,y+22,64,'FFFFFF',655,a=done)
    else:
        g.text('Allow alerts',450,y+22,64,'FFFFFF',655,a=1-done)
        if done:
            g.tick(287,y,23,MINT,done)
            g.text('Alerts on',488,y+22,64,'FFFFFF',655,a=done)
    g.taps(687,y,t,hit,39)


def permission(w,h,t):
    # Tom accepts only reading alerts. The app's personal notes stay private.
    g = scene(w,h,.06+(t-8.44)*.801,False)
    surface(g,583)
    g.photo(portrait(False),50,53,134,134,67)
    g.text('Notify Mia?',222,149,82,DEEP,555,True,0,maxw=630)
    g.line(54,228,845,228,'D7E5E1',1,2)
    g.text('If my weight or pulse changes',450,325,56,'354E50',485,maxw=805)
    button(g,t,454,10.80,False)
    g.c.restore()
    g.seal()
    return finish(g)


def ping(w,h,t):
    """The alert expands to show what changed and one action for Mia."""
    elapsed = t-22.48
    g = scene(w,h,1.31+elapsed*.721,True)
    opening = ramp(elapsed,.035,.30)
    details = ramp(elapsed,1.11,1.43)
    g.c.translate(0,146*(1-details)-72*(1-opening))
    g.text('San Francisco  ·  5:15 am',26,-42,53 if g.tall else 49,MILK,590,align=0)
    g.c.save()
    g.c.translate(450,118)
    g.c.scale(.96+.04*opening,.96+.04*opening)
    g.c.translate(-450,-118)
    surface(g,246+425*details)
    g.box(46,48,135,137,24,'006859')
    g.heart(91,93,26,MINT)
    g.text('Olo Heart',163,112,52,TEAL,630,align=0)
    g.text('now',836,110,46,'536965',490,align=1)
    g.text('Dad’s readings changed',51,202,66,DEEP,565,True,0,maxw=810)
    if details:
        g.c.save()
        g.c.clipRect(skia.Rect.MakeLTRB(0,226,900,226+details*440))
        g.line(54,249,846,249,'D7E5E1',1,2)
        g.text('Weight',56,343,54,'40575C',485,align=0)
        g.text('Up 3.5 lb',841,343,62,DEEP,640,align=1)
        g.text('Pulse',56,431,54,'40575C',485,align=0)
        g.text('Higher',841,431,62,DEEP,640,align=1)
        button(g,t,548,26.36,True)
        g.c.restore()
    g.c.restore()
    g.c.restore()
    g.seal()
    return finish(g)
