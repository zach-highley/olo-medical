"""Coffee’s on me. A single minute with a separate camera for phones."""
import numpy as np
from rushes import frame, fill, grade, inplace, ramp, FPS
from macro import detailed
from scene import Draw, bgr, finish, DEEP, MILK, MINT, TEAL
from devices import weighing, band
from locations import live, start, morning, hello, answer, quiet, listens, visit, reunion, pour
from sharing import permission, ping

DURATION = 60
EDITS = [0,1.80,5.08,7.04,8.44,11.80,18.56,20.96,22.48,26.92,
         28.4,29.08,30.68,31.96,33.64,36.04,39.24,41.32,43.84,
         44.92,49.32,50.16,52.44,54.24,55.08,56.24,60]

# The source frame after the button changes, and where to land in the film.
PLAN_TAP = 2.92
PLAN_AT = 3.56
PLAN_POINT = (347.2, 275.0)
TODAY_TAPS = [2.80, 13.16, 18.84]
TODAY_AT = [14.12, 16.36, 17.76]
TODAY_POINTS = [(318.66, 617.0), (290.04, 665.0), (315.52, 804.0)]
CALL_TAPS = [28.24, 37.00]
CALL_AT = [46.12, 47.96]
CALL_POINTS = [(303.66, 368.33), (303.66, 635.33)]


def sample_camera(w, h, at, take, seconds, ratio, center, roll, light):
    # Leave space beside the phone for the sample label in landscape.
    cx = 201 if h > w else 201 - max(0, (ratio-.42)*201/ratio)
    plate = detailed(w, h, at, seconds, ratio, center, roll, .008, cx=cx, light=light, take=take)
    g = Draw(plate)
    if h > w:
        g.fade(0, 124, 0, 352, DEEP, 1)
        g.fade(0, 1920, 0, 1570, DEEP, .90)
    return g


def mark(g, point, at, hit):
    x, y = point
    p = detailed.matrix @ np.float64([x, y, 1])
    g.taps(p[0]/p[2]/g.scale, p[1]/p[2]/g.scale, at, hit, 30 if g.tall else 27)


def plan(w, h, at):
    """Cut from the filmed hand to the real sample before Dad opens his plan."""
    tall = h > w
    seconds = PLAN_TAP + at - PLAN_AT - .04
    if at < 2.40:
        screen = frame('testAPlan', seconds)
        plate = inplace(6620395, 8.50+(at-1.80), screen)
        zoom = (1.06 if tall else 1.1) + .05*ramp(at, 1.8, 2.9)
        g = Draw(grade(fill(plate, w, h, .525, .53, zoom), "glass"))
    else:
        center = (396 if tall else 278) + 50*ramp(at, 3.62, 4.85)
        g = sample_camera(w, h, at, 'testAPlan', seconds, .99 if tall else .52, center, .44, at)
        if at <= PLAN_AT:
            mark(g, PLAN_POINT, at, PLAN_AT)
    g.seal(False)
    return finish(g)


def contact(at):
    """An ordinary phone contact on Mia's own phone. She places the call herself."""
    phone = np.full((2622, 1206, 3), bgr('F4F1EA'), np.uint8)
    g = Draw(phone)
    press = ramp(at, 38.24, 38.36)*(1-ramp(at, 38.40, 38.60))
    calling = ramp(at, 38.38, 38.60)
    g.text('Contacts', 70, 300, 50, TEAL, 560, False, 0)
    g.dot(540, 500, 104, 'DCE9E3')
    g.heart(540, 506, 50, TEAL)
    g.text('Dad’s surgery team', 540, 700, 80, DEEP, 470, True)
    g.box(110+8*press, 842+4*press, 970-8*press, 978-4*press, 68, TEAL)
    g.text('Call', 540, 930, 62, 'FFFFFF', 660, a=1-calling)
    g.text('Calling…', 540, 930, 62, 'FFFFFF', 660, a=calling)
    for n, label in enumerate(('Message', 'Notes')):
        g.line(110, 1090+n*118, 970, 1090+n*118, 'D9DED7', 1, 2)
        g.text(label, 114, 1166+n*118, 50, '425B60', 480, False, 0)
    g.taps(690, 912, at, 38.36, 40)
    return finish(g)


def ringing(at):
    """Tom's own phone ringing on the kitchen table."""
    phone = np.full((2622, 1206, 3), bgr('0B1E22'), np.uint8)
    g = Draw(phone)
    glow = .5+.5*np.sin((at-44.1)*7.4)
    g.dot(540, 760, 150+16*glow, '12363B')
    g.dot(540, 760, 118, '1B4A4D')
    g.heart(540, 768, 56, MINT)
    g.text('Surgery team', 540, 1040, 96, MILK, 430, True)
    g.text('Incoming call', 540, 1122, 52, 'A9C4C0', 480)
    g.dot(300, 1930, 92, 'D8503F')
    g.dot(780, 1930, 92+7*glow, '2FA36B')
    g.text('Decline', 300, 2092, 44, 'A9C4C0', 480)
    g.text('Answer', 780, 2092, 44, 'A9C4C0', 480)
    return finish(g)



def today(w,h,at):
    """Stay on each real choice. Cut over the intermediate concerns button."""
    k = sum(at >= x for x in (14.16,17.04,17.80))
    i = min(k,2)
    hit = TODAY_AT[i]
    seconds = TODAY_TAPS[i]+at-hit-.04
    if k == 3:
        seconds += .64
    tall = h>w
    if k==0:
        # The opening question has its own day marker outside the recording.
        ratio = .996 if tall else .492
        center = 443 if tall else 538
        cx = 201 if tall else 98
        view = detailed(w,h,at,seconds,ratio,center,.09,.006,cx=cx,light=at-5,take='checkin')
        g = Draw(view)
        if tall:
            g.fade(0,444,0,694,DEEP,1)
            g.text('Four days home',540,340,97,MILK,470,True)
        else:
            g.fade(0,413,747,413,DEEP,.8)
            g.text('Four days',70,524,102,MILK,445,True,0)
            g.text('home',70,637,102,MILK,445,True,0)
    else:
        slide = ramp(at,16.44,17.52)
        ratio = (.99 if tall else .54) if k<3 else (.99 if tall else .48)
        center = (584+89*slide if tall else 670+93*slide) if k<3 else 420
        g = sample_camera(w,h,at,'checkin',seconds,ratio,center,-.31,at-6)
    if k<3:
        mark(g,TODAY_POINTS[i],at,hit)
    g.seal(False)
    return finish(g)


def log_call(w,h,at):
    """One question, then save. Hold on the confirmation for a full second."""
    k = sum(at>=swap for swap in (46.96,48.00))
    i = min(k,1)
    hit = CALL_AT[i]
    seconds = CALL_TAPS[i]+at-hit-.04
    if k == 2:
        seconds += .76
    tall = h>w
    ratio = (1.00,.99,.99)[k] if tall else (.55,.52,.55)[k]
    cy = (416,540,675)[k] if tall else (365,591,674)[k]
    cy += 8*ramp(at,hit-.96,hit+.62)
    g = sample_camera(w,h,at,'call',seconds,ratio,cy,-.25,at-31)
    if k<2:
        mark(g,CALL_POINTS[i],at,hit)
    g.seal(False)
    return finish(g)


def film(w,h,at):
    tall = h>w
    cut = max(i for i,v in enumerate(EDITS[:-1]) if at>=v)
    a,b = EDITS[cut:cut+2]
    t = at-a
    u = t/(b-a)
    if cut == 0:
        return start(w,h,t)
    if cut == 1:
        return plan(w,h,at)
    if cut == 2:
        return morning(w,h,t)
    if cut == 3:
        return live('respond',2.02+t*1.04,w,h,'west',.526,.42,1.04 if tall else 1.36)
    if cut == 4:
        return permission(w,h,at)
    if cut == 5:
        return today(w,h,at)
    if cut == 6:
        return weighing(w,h,t)
    if cut == 7:
        return band(w,h,t)
    if cut == 8:
        return ping(w,h,at)
    if cut == 9:
        return hello(w,h,t)
    if cut == 10:
        return answer(w,h,t)
    if cut == 11:
        return listens(w,h,t,True)
    if cut == 12:
        return quiet(w,h,t)
    if cut == 13:
        return listens(w,h,t,False)
    if cut == 14:
        return live('make',8.44+t,w,h,'cardigan',.592,.411,1 if tall else 1.24)
    if cut == 15:
        moving = inplace(6620404,6.7+(at-38.36),contact(at))
        return grade(fill(moving,w,h,.54,.48,1.06 if tall else 1.22),'glass')
    if cut == 16:
        return live(8631661,1.2+t,w,h,'pen',.334 if tall else .4,.57,1.04 if tall else 1.27)
    if cut == 17:
        return live('window',.32+t,w,h,'east',.522,.44,1.06)
    if cut == 18:
        buzz = sum(np.exp(-((at-s-.19)/.16)**2) for s in (44.12,44.52))
        shake = buzz*np.sin(at*163)
        return detailed(w,h,at,ringing(at),.8 if tall else .278,443+shake*1.2,
                        (-4 if tall else -7)+shake*.22,.065,light=at-20)
    if cut == 19:
        return log_call(w,h,at)
    if cut == 20:
        return live('out',4.28+1.60*t,w,h,'hall',.508+.056*ramp(u),.56,1.29 if tall else 1.43)
    if cut == 21:
        return visit(w,h,t)
    if cut == 22:
        return live('pickup',19.74+t,w,h,'east',.505,.47,1.05)
    if cut == 23:
        return live('grind',5.56+1.76*t,w,h,'east',.503,.271,2.22)
    if cut == 24:
        return reunion(w,h,t)
    return pour(w,h,t)
