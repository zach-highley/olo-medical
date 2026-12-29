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
PLAN_TAP = 13.76
TODAY_TAPS = [16.68, 22.40, 28.24, 33.12]
TODAY_AT = [18.77, 19.84, 20.90, 21.79]
TODAY_POINTS = [(151, 606), (305, 426), (197, 474), (323, 587)]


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


def log_call(w,h,at):
    """A second sample session. Incoming, answered, and saved by hand."""
    tall = h > w
    # Program time, first changed source frame, and touch position in iPhone points.
    actions = [(45.51, 24.60, 259, 324), (46.75, 31.36, 280, 617), (47.93, 41.0, 266, 801)]
    index = 0 if at < 46.12 else 1 if at < 47.35 else 2
    hit, src, x, y = actions[index]
    seconds = src + at - hit - .04
    if tall:
        ratio = 1.03 if index != 2 else .96
        center = 340 if index == 0 else 491 if index == 1 else 655
    else:
        ratio = .56 if index != 2 else .52
        center = (342, 610, 736)[index]
    if index < 2:
        center += (12 if tall else 10)*ramp(at,hit-.70,hit+.75)
    plate = detailed(w, h, at, seconds, ratio, center, -.5, .006, light=at-31, take='call')
    g = Draw(plate)
    p = detailed.matrix @ np.float64([x, y, 1])
    if tall:
        g.fade(0, 0, 0, 220, DEEP, .92)
    g.taps(p[0]/p[2], p[1]/p[2], at, hit, 31 if tall else 27)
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
    """Real check-in. Cut between taps, skipping the long waits and panel dissolves."""
    tall = h > w
    k = sum(at >= swap for swap in (18.84, 19.96, 21.42, 21.92))
    index = min(k, 3)
    hit = TODAY_AT[index]
    seconds = TODAY_TAPS[index] + (at-hit) - .04
    if k == 4:
        seconds += .42
    u = ramp(at, 17.2, 23.6)
    if tall:
        ratio, cy, tilt = 1.06, 395+u*9, .01
    else:
        ratio = (.437, .605, .51, .51, .453)[k]
        cy = (484, 398, 447, 447, 474)[k]
        tilt = .019
    out = detailed(w, h, at, seconds, ratio, cy, between(.42, -.25, u), tilt,
                   light=at-12, take='checkin')
    g = Draw(out)
    if tall:
        # Keep only the task at full contrast. Leave the controls and wording untouched.
        g.fade(0, 0, 0, 466, DEEP, .95)
        edge = [1670, 1420, 1590, 1590, 1640][k]
        g.fade(0, 1920, 0, edge, DEEP, .97)
    if k != 4:
        x, y = TODAY_POINTS[index]
        p = detailed.matrix @ np.float64([x,y,1])
        if index == 2:
            # A hollow marker lets the word Tired stay legible throughout.
            r = 71 if tall else 62
            a = ramp(at, hit-.35, hit-.11)*(1-ramp(at, hit, hit+.43))
            g.dot(p[0]/p[2], p[1]/p[2], r*(1.4-.4*ramp(at,hit-.35,hit)), 'D65932', a, 5)
        else:
            g.taps(p[0]/p[2], p[1]/p[2], at, hit, 29)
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
        # The real touch on "Four ways to get ready", matched to the thumb at 5.2 s in the plate.
        screen = frame('testAPlan', PLAN_TAP+(at-2.83)-.02)
        plate = inplace(6620395, 5.2+(at-2.83), screen)
        out = grade(fill(plate, w, h, .525, .53, lens(1.02, 1.08) if tall else lens(1.05, 1.22)), "glass")
        g = Draw(out)
        g.seal(False)
        out = finish(g)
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
        if at < 44.88 and tall:
            out = portrait('jo', w, h, at, dt/3.18, (.5, .30, 1.0), (.51, .43, 1.0))
        elif at < 44.88:
            def nurse(g):
                g.levels(1086, 412, at)
                g.text('Jo', 1084, 566, 132, MILK, 430, True, 0)
                g.text('Surgery team', 1086, 654, 58, MINT, 510, False, 0)
            out = beside('jo', w, h, at, dt/3.18, (.5, .36, 1.), nurse)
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
