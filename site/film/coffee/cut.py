"""Coffee's on me. One 60 second timeline, with separate framings for wide and phone."""
import cv2 as cv
import numpy as np
from rushes import frame, fill, grade, between, inplace, ramp, FPS
from macro import detailed
from lettering import Titles
from scene import Draw, still, background, bgr, finish, DEEP, MILK, MINT, TEAL
from devices import weighing, band, light
from sharing import share, arrives, inbox

DURATION = 60
EDITS = [0, 1.90, 4.50, 7.30, 9.60, 14.00, 17.20, 23.60, 26.28, 27.52, 31.00,
         33.00, 36.20, 38.40, 39.90, 41.70, 48.64, 50.06, 54.15, 56.00, 57.70, 60]

# Spoken lines. Start and end in program seconds. Also the caption file.
LINES = [
    (0.06, 4.45, "Mia", "Dad, when you’re home from surgery, call me every morning."),
    (4.54, 7.90, "Tom", "Honey, that’s five in the morning in San Francisco."),
    (7.99, 10.10, "Mia", "I’ll make coffee."),
    (10.46, 13.90, "Tom", "Three and a half pounds since yesterday?"),
    (14.10, 16.75, "Tom", "And my pulse is up."),
    (16.98, 20.10, "Tom", "I’m just… worn out today."),
    (22.79, 26.00, "Tom", "Mia, can you look at this with me?"),
    (27.04, 30.35, "Mia", "I see it, Dad. Want me to call your team?"),
    (30.41, 31.80, "Tom", "Please."),
    (32.53, 36.20, "Mia", "Hi, I’m Tom’s daughter. He’s four days home from bypass."),
    (36.28, 38.38, "Mia", "His weight’s up and he’s exhausted."),
    (38.43, 39.90, "Mia", "Could you call him?"),
    (41.71, 44.98, "Jo", "Tom? It’s Jo, from your surgery team."),
    (45.04, 46.45, "Jo", "We’d like to see you."),
    (46.53, 48.30, "Jo", "Can you come in today?"),
    (50.03, 51.25, "Tom", "Just got back."),
    (51.28, 54.10, "Tom", "They checked me over, changed my medicine."),
    (54.18, 56.00, "Mia", "Same time tomorrow?"),
    (56.07, 57.60, "Tom", "Coffee’s on me."),
]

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


def photo(name, w, h, x, y, zoom, t, k=.13):
    since = t-max(v for v in EDITS[:-1] if t >= v)
    return light(fill(still(name), w, h, x, y, zoom), 1+since*.9, k)


def portrait(name, w, h, at, u, wide, tall):
    """Give the faces the full frame. Subtitles stay in the selectable track."""
    x, y, z = tall if h > w else wide
    g = Draw(photo(name, w, h, x, y, z*between(1, 1.02, u), at))
    if name in ("jo", "mia", "evening", "relief"):
        who = {"jo": "Jo  ·  Surgery team", "mia": "Mia", "evening": "Tom", "relief": "Mia"}[name]
        if h > w:
            g.fade(0, 1990, 0, 1040, '051819', .94)
            g.caller(80, 1430, at, who)
        else:
            g.fade(0, 1150, 0, 585, '051819', .87)
            g.caller(95, 850, at, who)
    return finish(g)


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
    g.taps(p[0]/p[2], p[1]/p[2], at, hit, 30 if g.tall else 27)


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


def beside(name, w, h, at, u, focus, panel):
    """Tall photographs sit beside their words in the wide cut and above them in the phone cut."""
    x, y, z = focus
    view = background(w, h, at)
    if h > w:
        hh = round(h*.60)
        view[:hh] = photo(name, w, hh, x, y, z*between(1, 1.03, u), at)
        g = Draw(view)
        g.fade(0, hh+40, 0, hh-330, '052124', 1)
    else:
        view[:, :w//2] = photo(name, w//2, h, x, y, z*between(1, 1.03, u), at)
        g = Draw(view)
        g.fade(1010, 0, 800, 0, '052124', 1)
    panel(g)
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
    dt = at-a
    u = dt/(b-a)
    slow = ramp(u, -.16, 1.18)

    def lens(start, end):
        return between(start, end, slow)

    def shot(clip, moment, name, x, y=.5, z=1):
        return grade(fill(frame(clip, moment), w, h, x, y, z), name)

    if cut == 0:
        def panel(g):
            t = ramp(at, .08, .6)
            if tall:
                g.text('Coffee’s on me', 540, 1392+14*(1-t), 118, MILK, 420, True, a=t)
                g.text('Before Dad’s heart bypass', 540, 1486, 47, 'CFE0DA', 470, a=t)
            else:
                g.text('Coffee’s', 1052, 500+14*(1-t), 150, MILK, 420, True, 0, t)
                g.text('on me', 1052, 664+14*(1-t), 150, MILK, 420, True, 0, t)
                g.text('Before Dad’s heart bypass', 1058, 760, 41, 'CFE0DA', 470, False, 0, t)
            g.tag('Fictional story')
        out = beside('family', w, h, at, u, (.5, .36, 1.0) if tall else (.5, .40, 1.0), panel)
    elif cut == 1:
        out = plan(w, h, at)
    elif cut == 2:
        out = shot(34024355, .4+dt*1.55, 'pacific', .455 if tall else .59, .49, 1.11)
        layer = Titles(out)
        layer.place("San Francisco", "5:15 am", u, False)
        out = layer.composite()
    elif cut == 3:
        out = shot(7301093, 2.9+dt*1.27, 'morning', .532, .57, 1.38 if tall else 1.15)
    elif cut == 4:
        out = weighing(w, h, dt)
        g = Draw(out)
        show = ramp(dt, .1, .5)*(1-ramp(dt, 3.9, 4.4))
        if tall:
            g.text('North Carolina  ·  Day four at home', 540, 196, 46, MILK, 520, a=show)
        else:
            g.text('North Carolina  ·  Day four at home', 1866, 88, 40, MILK, 520, False, 1, show)
        out = finish(g)
    elif cut == 5:
        out = band(w, h, dt)
    elif cut == 6:
        out = today(w, h, at)
    elif cut == 7:
        out = share(w, h, at)
    elif cut == 8:
        out = arrives(w, h, at)
    elif cut == 9:
        out = inbox(w, h, at)
    elif cut == 10:
        moving = inplace(6620404, 6.7+(at-31.6), contact(at))
        out = grade(fill(moving, w, h, .54, .48, lens(1.03, 1.07) if tall else lens(1.18, 1.26)), 'glass')
    elif cut == 11:
        out = portrait('mia', w, h, at, u, (.42, .40, 1.0), (.46, .40, 1.0))
    elif cut == 12:
        out = shot(8631661, 1.2+dt, 'pen', .335 if tall else .40, .58, lens(1.03, 1.14) if tall else lens(1.22, 1.32))
    elif cut == 13:
        out = portrait('mia', w, h, at, u, (.46, .36, 1.22), (.46, .38, 1.09))
    elif cut == 14:
        buzz = sum(np.exp(-((at-s-.3)/.2)**2) for s in (39.93, 40.72, 41.41))
        shake = buzz*np.sin(at*163)
        if tall:
            out = detailed(w, h, at, ringing(at), .80, 452+shake*1.1, -4+shake*.22, .05, light=at-20)
        else:
            out = detailed(w, h, at, ringing(at), between(.25, .27, u), 437+shake*1.4, -7+shake*.25, .09, cx=201, light=at-20)
    elif cut == 15:
        if at < 44.04 and tall:
            out = portrait('jo', w, h, at, dt/2.34, (.5, .30, 1.0), (.51, .43, 1.0))
        elif at < 44.04:
            def nurse(g):
                g.levels(1086, 412, at)
                g.text('Jo', 1084, 566, 132, MILK, 430, True, 0)
                g.text('Surgery team', 1086, 654, 58, MINT, 510, False, 0)
            out = beside('jo', w, h, at, dt/2.34, (.5, .36, 1.), nurse)
        else:
            out = log_call(w, h, at)
    elif cut == 16:
        out = shot(12742745, 14+dt*2.1, 'morning', .289 if tall else .49, .46, lens(1.07, 1.14))
        layer = Titles(out)
        layer.vignette(0, 1, 0, .1, .62)
        layer.word("After his visit", .5, .55, 104 if tall else 112, ramp(u, .04, .3)*(1-ramp(u, .86, 1)), True, 430)
        out = layer.composite()
    elif cut == 17:
        out = portrait('evening', w, h, at, u, (.52, .42, 1.0), (.53, .40, 1.0))
    elif cut == 18:
        out = portrait('relief', w, h, at, u, (.62, .44, 1.0), (.405, .44, 1.0))
    elif cut == 19:
        out = portrait('evening', w, h, at, u, (.58, .38, 1.2), (.53, .38, 1.08))
    else:
        base = shot(34024355, 18+dt*.9, "pacific", .46, .49, 1.1)
        base = cv.GaussianBlur(cv.resize(base, (64, 64)), (13, 13), 3.6)
        out = cv.transform(cv.resize(base, (w, h)), np.float32([[.36, 0, 0, 25], [0, .34, 0, 22], [0, 0, .28, 4]]))
        layer = Titles(out)
        layer.end(u)
        layer.word("The wristband, scale and sharing shown are future concepts.", .5,
                   .735 if tall else .815, 31 if tall else 27, ramp(u, .1, .3)*(1-ramp(u, .96, 1)),
                   False, 435, "b9c9c4")
        out = layer.composite()
    return out
