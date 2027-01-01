"""The two sides of a voice call. No other actor supplies a family face."""
import numpy as np
from rushes import grade, frame, fill, ramp
from scene import Draw, finish, MILK, DEEP, MINT

def live(name, when, w, h, style, x=.5, y=.5, z=1):
    return grade(fill(frame(name,when),w,h,x,y,z),style)

def pair(w,h,left,right):
    side = (w,h//2) if h>w else (w//2,h)
    return np.concatenate([left(*side),right(*side)],axis=0 if h>w else 1)

def headline(img,line,extra=None,right=False,tag=False):
    g=Draw(img)
    if g.tall:
        g.fade(0,1533,0,765,DEEP,.93)
        g.text(line,540,1271,86,MILK,465,True,maxw=973)
        if extra:g.text(extra,540,1357,52,MINT,570,maxw=1000)
    else:
        x,anchor=(1820,1) if right else (100,0)
        g.fade(1920*anchor,600,759 if right else 1161,499,DEEP,.93)
        g.fade(1920*anchor,540,968 if right else 952,540,DEEP,.48)
        g.text(line,x,552,86,MILK,476,True,anchor,maxw=1104)
        if extra:g.text(extra,x,637,51,MINT,564,False,anchor,maxw=1000)
    if tag:g.tag("Fictional story")
    return finish(g)

def before(w,h,t):
    # The viewer hears his first line from just behind his shoulder.
    if t<2.64:
        img=live("pickup",19.29+t*1.07,w,h,"east",.53 if h>w else .32,.48,1.16)
        return headline(img,"Before his bypass","Tom  ·  North Carolina",tag=True)
    if t<4.52:
        return live('pickup',7.91+(t-2.64)*.96,w,h,'east',.502,.426,1.04 if h>w else 1.26)
    img=live("smile",1.36+(t-4.52)*1.02,w,h,"west",.47 if h>w else .34,.45,1.035 if h>w else 1.30)
    return headline(img,"Mia, his daughter","San Francisco")

def morning(w,h,t):
    west=lambda x,y:live(34024355,2.48+1.36*t,x,y,'pacific',.47,.50,1.05)
    east=lambda x,y:live(12742745,14.62+1.5*t,x,y,'morning',.324,.51,1.08)
    g=Draw(pair(w,h,west,east))
    g.fade(0,1420 if g.tall else 806,0,190,DEEP,.70)
    g.text("Four days home",g.W/2,1002 if g.tall else 564,106 if g.tall else 122,MILK,435,True,maxw=g.W-72)
    return finish(g)

def conversation(w,h,t):
    # He has answered. Match Mia's two opening syllables, then stay on the listener.
    if t<27.99:
        return live("pickup",3.29+(t-26.36)*1.26,w,h,'east',.509,.445,1.025)
    if t<28.80:
        f=np.interp(t,[27.99,28.17,28.37,28.57,28.80],[5.63,5.84,5.99,6.18,6.44])
        return live("respond",f,w,h,"west",.451,.45,1.07 if h>w else 1.42)
    if t<31.48:
        return live('pickup',9.45+(t-28.8)*.897,w,h,'east',.503,.456,1.095 if h>w else 1.38)
    if t<32.83:
        return live("make",8.19+(t-31.48),w,h,"cardigan",.536,.43,1.18 if h>w else 1.27)
    if t<34.46:
        return live("respond",7.15+(t-32.83)*.85,w,h,"west",.454,.464,1.05 if h>w else 1.55)
    # Stay seated with him through the offer and his reply.
    return live("make",10.35+(t-34.46)*1.17,w,h,"cardigan",.543,.433,1.10 if h>w else 1.04)

def return_call(w,h,t):
    # Tom is writing it down while the team calls.
    return live("notes",17.88+(t-44.97)*1.19,w,h,'east',.415,.523,1.07)

def tomorrow(w,h,t):
    if t<53.14:
        v=live('window',19.76+(t-49.95)*1.21,w,h,'east',.545 if h>w else .35,.458,1.1)
        return headline(v,'The next morning')
    if t<55.55:
        # Relief only after "A lot better".
        f=np.interp(t,[53.14,54.07,55.55],[14.2,15.12,16.54])
        return live("respond",f,w,h,"west",.475,.484,1.04 if h>w else 1.19)
    if t<57.57:
        return live('pickup',14.28+(t-55.56)*.94,w,h,'east',.51,.464,1.09 if h>w else 1.28)
    return coffee(w,h,t-57.57)

def coffee(w,h,t):
    west=lambda x,y:live(852348,1.15+t*1.48,x,y,'morning',.38,.5,1.06)
    east=lambda x,y:live(7301093,4.76+t*1.58,x,y,'morning',.50,.51,1.42 if h>w else 1.15)
    g=Draw(pair(w,h,west,east))
    g.box(0,0,g.W,g.H,0,DEEP,.45)
    for idx,(city,hour) in enumerate([("San Francisco","5 am"),("North Carolina","8 am")]):
        x,y=((540,556+idx*803) if g.tall else (480+960*idx,571))
        g.text(hour,x,y,115,MILK,455,True)
        g.text(city,x,y+72,55,MILK,577)
    g.c.save()
    g.c.scale(1/g.scale,1/g.scale)
    g.mark(.5 if g.tall else .185,168,1)
    g.c.restore()
    fade=ramp(t,2.17,2.44)
    if fade>0:g.box(0,0,g.W,g.H,0,DEEP,fade)
    return finish(g)
