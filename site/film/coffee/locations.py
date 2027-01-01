"""Live-action plates. No stock dialogue or photographic stand-ins."""
from rushes import frame, grade, fill, ramp
from scene import Draw, finish, DEEP, MILK

def live(name, when, w, h, style, x=.5, y=.5, z=1):
    return grade(fill(frame(name, when), w, h, x, y, z), style)


def start(w, h, t):
    # Listen to the proposal. Hold the smile until the picture cuts to the phone.
    tall = h > w
    img = live('pickup', 7.63 + t, w, h, 'east', .50 if tall else .411, .42, 1 if tall else 1.18)
    g = Draw(img)
    a = 1-ramp(t, 1.77, 1.91)
    if tall:
        g.fade(0, 1465, 0, 732, DEEP, .89)
        g.text('Before his bypass', 540, 1314, 92, MILK, 440, True, a=a)
    else:
        g.fade(0, 930, 885, 351, DEEP, .92)
        g.text('Before his', 86, 568, 99, MILK, 440, True, 0, a)
        g.text('bypass', 86, 671, 99, MILK, 440, True, 0, a)
    g.tag('Fictional story')
    return finish(g)


def morning(w, h, t):
    """Cross the time zones in the same shot, against two moving landscapes."""
    tall = h > w
    edge = ramp(t, .75, 1.72)
    west = live(34024355, .47+t*1.52, w, h, "pacific", .451 if tall else .57, .49, 1.1)
    east = live(12742745, 13.2+t*1.56, w, h, "morning", .327 if tall else .42, .49, 1.05)
    # The second city enters as Mia corrects Dad's time.
    if tall:
        split = 1-.50*edge
        i = min(h, round(h*split))
        west[i:] = east[(h-i)//2:(h-i)//2+h-i]
    else:
        i = round(w*(1-.50*edge))
        west[:, i:] = east[:, (w-i)//2:(w-i)//2+w-i]
    g = Draw(west)
    a = ramp(t, -.05, .24)
    b = ramp(t, 1.14, 1.63)
    if tall:
        g.fade(0, 836, 0, 52, DEEP, .61*(1-edge))
        g.fade(0, 713, 0, 272, DEEP, .43*edge)
        g.fade(0, 1590, 0, 1010, DEEP, .68*edge)
        anchors = ((540, 649), (540, 1339))
    else:
        g.fade(0, 815, 0, 135, DEEP, .84)
        anchors = ((480, 608), (1440, 608))
    for (x, y), place, time, alpha in zip(anchors, ['San Francisco','North Carolina'],
                                            ['5:15 am','8:15 am'], [a, b]):
        g.text(time, x, y+10*(1-alpha), 118, MILK, 445, True, a=alpha)
        g.text(place, x, y+81, 56, MILK, 550, a=alpha)
    return finish(g)


def home(w, h, t):
    """Later, his call from home. Follow his phone as he raises it."""
    tall = h > w
    x = .52+.047*ramp(t, .1, 1.42)
    seconds = 3.16+1.29*t if t < .76 else 6.19+1.15*(t-.76)
    shot = live('make', seconds, w, h, 'cardigan', x, .43, 1.0)
    g = Draw(shot)
    if tall:
        g.fade(0, 1525, 0, 680, DEEP, .96)
        g.text('Day four at home', 540, 1343, 98, MILK, 470, True)
    else:
        g.fade(0, 653, 965, 387, DEEP, .89)
        g.text('Day four', 86, 526, 114, MILK, 440, True, 0)
        g.text('at home', 86, 649, 114, MILK, 440, True, 0)
    return finish(g)


def visit(w, h, t):
    """After the in-person visit, his own notes."""
    tall = h > w
    shot = live('notes', 18.4+t*1.19, w, h, 'east', .378 if tall else .45, .52, 1)
    g = Draw(shot)
    if tall:
        g.fade(0, 1543, 0, 728, DEEP, .88)
        g.text('After his visit', 540, 1328, 113, MILK, 450, True)
    else:
        g.fade(1930, 937, 965, 430, DEEP, .86)
        g.text('After his visit', 1834, 687, 103, MILK, 440, True, 1)
    return finish(g)
