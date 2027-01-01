"""Coffee’s on me. A single minute with a separate camera for phones."""
import cv2 as cv
import numpy as np
from rushes import frame, fill, grade, between, inplace, ramp, FPS
from macro import detailed
from lettering import Titles
from scene import Draw, bgr, finish, DEEP, MILK, MINT, TEAL
from devices import weighing, band
from locations import live, start, morning, home, visit
from sharing import share, arrives, inbox

DURATION = 60
EDITS = [0, 1.92, 4.52, 6.64, 9.52, 11.28, 14.08, 16.28, 17.76, 23.60,
         26.28, 27.36, 29.64, 31, 32.80, 34.64, 37.04, 40.04, 41.16,
         44.04, 48.64, 50.36, 52.12, 54.16, 55.20, 57.36, 60]

# First changed frame after each real touch in the simulator takes.
PLAN_TAP = 2.92
PLAN_AT = 3.28
PLAN_POINT = (347.2, 275.0)
TODAY_TAPS = [2.8, 7.2, 13.16, 18.84]
TODAY_AT = [18.52, 19.68, 21.00, 22.24]
TODAY_POINTS = [(318.66, 617.0), (321.84, 483.67), (290.04, 665.0), (315.52, 804.0)]

# The call log first asks what happened, then who spoke and who called.
# Cut over the two Next buttons, retaining the answers and the separate Save tap.
CALL_TAPS = [2.92, 15.68, 28.24, 37.0]
CALL_AT = [44.52, 45.56, 46.60, 47.64]
CALL_POINTS = [(335.52, 302.33), (317.82, 302.33), (303.66, 368.33), (303.66, 635.33)]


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
    if at < 2.76:
        screen = frame('testAPlan', seconds)
        plate = inplace(6620395, 8.50+(at-1.90), screen)
        zoom = (1.06 if tall else 1.1) + .05*ramp(at, 1.8, 2.9)
        g = Draw(grade(fill(plate, w, h, .525, .53, zoom), "glass"))
    else:
        center = (394 if tall else 276) + 50*ramp(at, 3.44, 4.5)
        g = sample_camera(w, h, at, 'testAPlan', seconds, .99 if tall else .52, center, .44, at)
        if at <= PLAN_AT:
            mark(g, PLAN_POINT, at, PLAN_AT)
    g.seal(False)
    return finish(g)


def log_call(w, h, at):
    """Tom adds his own note after picking up the phone."""
    tall = h > w
    step = sum(at >= swap for swap in (45.00, 46.04, 47.08, 47.68))
    i = min(step, 3)
    hit = CALL_AT[i]
    seconds = CALL_TAPS[i] + at - hit - .04
    if step == 4:
        # Skip the sheet animation. Hold on the actual saved entry.
        seconds += .76
    if tall:
        ratio = (1.01, 1.01, 1.01, .98, .99)[step]
        center = (383, 383, 409, 532, 672)[step]
    else:
        ratio = (.57, .57, .56, .52, .55)[step]
        center = (326, 326, 352, 598, 672)[step]
    center += (10 if tall else 7)*ramp(at, hit-.60, hit+.58)
    g = sample_camera(w, h, at, 'call', seconds, ratio, center, -.40, at-31)
    if step < 4:
        mark(g, CALL_POINTS[i], at, hit)
    g.seal(False)
    return finish(g)


def contact(at):
    """An ordinary phone contact on Mia's own phone. She places the call herself."""
    phone = np.full((2622, 1206, 3), bgr('F4F1EA'), np.uint8)
    g = Draw(phone)
    press = ramp(at, 31.50, 31.62)*(1-ramp(at, 31.66, 31.86))
    calling = ramp(at, 31.64, 31.86)
    g.text('Contacts', 70, 300, 50, TEAL, 560, False, 0)
    g.dot(540, 500, 104, 'DCE9E3')
    g.heart(540, 506, 50, TEAL)
    g.text('Dad’s surgery team', 540, 700, 80, DEEP, 470, True)
    g.text('Number from his going-home papers', 540, 772, 43, '425B60', 480)
    g.box(110+8*press, 842+4*press, 970-8*press, 978-4*press, 68, TEAL)
    g.text('Call', 540, 930, 62, 'FFFFFF', 660, a=1-calling)
    g.text('Calling…', 540, 930, 62, 'FFFFFF', 660, a=calling)
    for n, label in enumerate(('Message', 'Notes')):
        g.line(110, 1090+n*118, 970, 1090+n*118, 'D9DED7', 1, 2)
        g.text(label, 114, 1166+n*118, 50, '425B60', 480, False, 0)
    g.taps(690, 912, at, 31.6, 40)
    return finish(g)


def ringing(at):
    """Tom's own phone ringing on the kitchen table."""
    phone = np.full((2622, 1206, 3), bgr('0B1E22'), np.uint8)
    g = Draw(phone)
    glow = .5+.5*np.sin((at-39.9)*7.4)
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


def today(w, h, at):
    """Four taps from one check-in, then hold on Dad’s saved answer."""
    tall = h > w
    # When tapping replaces the screen, cut on the next frame. The tap must stay on its own answer.
    k = sum(at >= swap for swap in (18.56, 19.72, 21.60, 22.28))
    index = min(k, 3)
    hit = TODAY_AT[index]
    seconds = TODAY_TAPS[index] + (at-hit) - .04
    if k == 4:
        seconds += .64
    u = ramp(at, 17.2, 23.6)
    slide = ramp(at, 21.38, 22.10)
    if tall:
        ratio = (1.02, 1.02, .99, .99, 1.01)[k]
        cy = (517, 434, 584+85*slide, 584+85*slide, 411)[k]
    else:
        ratio = (.53, .54, .55, .55, .48)[k]
        cy = (556, 454, 677+86*slide, 677+86*slide, 424)[k]
    g = sample_camera(w, h, at, 'checkin', seconds, ratio, cy, between(.42, -.25, u), at-12)
    if k < 4:
        mark(g, TODAY_POINTS[index], at, hit)
    g.seal(False)
    return finish(g)

def film(w, h, at):
    tall = h > w
    cut = max(i for i, v in enumerate(EDITS[:-1]) if at >= v)
    a, b = EDITS[cut:cut+2]
    t = at-a
    u = t/(b-a)

    if cut == 0:
        return start(w, h, t)
    if cut == 1:
        return plan(w, h, at)
    if cut == 2:
        # A smile, then an eye roll on the punch line.
        return live('respond', 1.86+t*1.008, w, h, 'west', .518, .41, 1.06 if tall else 1.38)
    if cut == 3:
        return morning(w, h, t)
    if cut == 4:
        return home(w, h, t)
    if cut == 5:
        return weighing(w, h, t)
    if cut == 6:
        return band(w, h, t)
    if cut == 7:
        return live('make', 7.37+t, w, h, 'cardigan', .592, .378, 1 if tall else 1.24)
    if cut == 8:
        return today(w, h, at)
    if cut == 9:
        return share(w, h, at)
    if cut == 10:
        return arrives(w, h, at)
    if cut == 11:
        return inbox(w, h, at)
    if cut == 12:
        return live('respond', 5.10+t*1.11, w, h, 'west', .469, .446, 1.05 if tall else 1.50)
    if cut == 13:
        moving = inplace(6620404, 6.7+(at-31.6), contact(at))
        return grade(fill(moving, w, h, .54, .48, 1.06 if tall else 1.22), 'glass')
    if cut == 14:
        return live('respond', 6.84+t, w, h, 'west', .469, .45, 1.0 if tall else 1.13)
    if cut == 15:
        return live(8631661, 1.2+t, w, h, 'pen', .334 if tall else .4, .57, 1.04 if tall else 1.27)
    if cut == 16:
        return live('window', .20+t, w, h, 'east', .522, .44, 1.02)
    if cut == 17:
        buzz = sum(np.exp(-((at-s-.27)/.20)**2) for s in (40.05, 40.73))
        shake = buzz*np.sin(at*163)
        return detailed(w, h, at, ringing(at), .80 if tall else .264, 443+shake*1.2,
                        (-4 if tall else -7)+shake*.22, .065, light=at-20)
    if cut == 18:
        return live('pickup', 3.41+t*.908, w, h, 'east', (.629-.097*ramp(t, .25, 1.48)) if tall else .516, .5, 1)
    if cut == 19:
        return log_call(w, h, at)
    if cut == 20:
        return live('out', 3.26+1.72*t, w, h, 'hall', .493+.086*ramp(u), .56, 1.33 if tall else 1.54)
    if cut == 21:
        return visit(w, h, t)
    if cut == 22:
        return live('window', 19.84+t, w, h, 'east', .535, .40, 1.01)
    if cut == 23:
        return live('grind', 5.56+1.7*t, w, h, 'east', .503, .271, 2.22)
    if cut == 24:
        return live('respond', 16.74+t*1.16, w, h, 'west', .415, .45, 1.12 if tall else 1.32)

    # A final pour continues behind the wordmark.
    base = live(7301093, 2.51+t*1.08, w, h, 'morning', .542, .57, 1.18 if tall else 1.10)
    view = np.full_like(base, bgr('07242B'))
    u = ramp(t, .38, .90)
    out = cv.addWeighted(base, 1-.84*u, view, .84*u, 0)
    g = Titles(out)
    u = min(1, max(0, (t-.50)/2.14))
    g.end(u)
    g.word("Wristband, scale and sharing are concepts.", .5,
           .723 if tall else .812, 39 if tall else 35, ramp(u, .02, .19)*(1-ramp(u, .96, 1)),
           False, 455, "c6d9d3")
    return g.composite()
