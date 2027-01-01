"""Two live-action inserts. The band housing and both readouts are concepts."""
import math
import cv2 as cv
import numpy as np
import skia
from rushes import frame, fill, grade, ramp
from lettering import color
from scene import Draw, MILK, MINT, DEEP, finish

def reading(g, value, detail, t, delay):
    """Keep the gesture and the subtitles clear, even in the vertical edit."""
    if g.tall:
        x, y, size, align = 540, 419, 116, .5
        g.fade(0, 242, 0, 841, DEEP, .88)
    else:
        x, y, size, align = 93, 333, 99, 0
        g.fade(95, 204, 835, 526, DEEP, .96)
    a = ramp(t, delay, delay+.24)
    g.text(value, x, y+17*(1-a), size, MILK, 480, True, align, a)
    g.text(detail, x, y+(82 if g.tall else 67), 57 if g.tall else 48,
           MINT, 610, False, align, a)
    g.tag("Device concept")
    return finish(g)


def weighing(w, h, t):
    # The first and second footfalls are about 0.58 s and 1.30 s into this shot.
    base = frame(7555158, .89+t*1.02)
    view = grade(fill(base, w, h, .405 if h > w else .46, .56, 1 if h > w else 1.04), "home")
    return reading(Draw(view), "163.5 lb", "Morning weight", t, 1.17)


def gradient(canvas, box, radius, stops):
    x, y, right, bottom = box
    brush = skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeLinear(
        [(x, y), (x, bottom)], [color(v, 1) for v in stops]))
    canvas.drawRoundRect(skia.Rect.MakeLTRB(*box), radius, radius, brush)


def replace_watch(src, seconds):
    """Track a new face and sidewall under the photographed fingertip.

    The offset and shear are in pixels of the 3840 x 2160 source.
    The front button is separate from the illuminated pulse symbol.
    """
    x0, y0, w, h = 1750, 830, 810, 568
    crop = src[y0:y0+h, x0:x0+w]
    g = Draw(crop)
    c = g.c
    c.scale(1/g.scale, 1/g.scale)
    drift = ramp(seconds, -.24, 2.45)
    c.translate(330 + drift*24, 68 + drift*17)
    c.concat(skia.Matrix.MakeAll(1, -.944, 0, .056, .96, 0, 0, 0, 1))
    for i in range(87, -1, -2):
        v = round(32 - i*.14 + 4*math.cos(i/12))
        shade = bytes([v, v+8, v+16]).hex()
        g.box(i*1.49, i, 354+i*1.49, 318+i, 53, shade)
    gradient(c, (0, 0, 354, 318), 53, ['7D8994','425265','172435','324357'])
    gradient(c, (15, 13, 339, 222), 39, ['243643','1C3039','091925','192C36'])
    g.box(20, 16, 332, 63, 23, 'FAF5EC', .055)
    g.dot(48, 266, 6, '0E161F')
    g.box(66, 232, 285, 305, 32, '0E161F')
    gradient(c, (73, 235, 278, 295), 29, ['F58C64', 'DF552C', 'BA3B13'])
    g.box(296, 251, 318, 281, 9, 'ACBEC6')
    beat = math.exp(-(((seconds-.08) % .77 - .21)/.095)**2)
    g.dot(175, 116, 74+15*beat, 'FC996E', .08+beat*.12)
    g.heart(175, 120, 47+10*beat, 'FFA57B')
    rendered = finish(g)
    # The hand is warmer than the original face. Feather only inside the
    # moving fingertip, and match the depth of field at the top of the glass.
    yy, xx = np.ogrid[:h, :w]
    blue, green, red = cv.split(np.float32(crop))
    limit = np.clip((367+drift*30-yy)/30, 0, 1)*np.clip((388-xx)/21, 0, 1)
    warm = np.clip((red-green-13)/25, 0, 1)*np.clip((222-red)/25, 0, 1)
    mask = cv.GaussianBlur((warm*limit).astype('float32'), (15, 15), 3.6)[:, :, None]
    soft = cv.GaussianBlur(rendered, (25, 25), 4.8)
    dst = src.copy()
    dst[y0:y0+h, x0:x0+w] = np.clip(crop*mask+soft*(1-mask), 0, 255).astype('uint8')
    return dst


def band(w, h, t):
    seconds = .035 + t*.929
    src = replace_watch(frame(9130464, seconds), seconds)
    view = grade(fill(src, w, h, .533 if h > w else .481, .49,
                      1.23 if h > w else 1.44), "wrist")
    return reading(Draw(view), "Pulse", "higher than usual", t, .08)
