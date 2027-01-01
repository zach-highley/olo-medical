"""One minute of dialogue. All timings are in seconds at 48 kHz.

The three characters are fictitious. Dry synthetic takes, instrumental music
and practical sound effects generated separately. No stock clip audio.
Use the finished FLAC for picture edits. Work takes stay out of the repo.
"""
from functools import lru_cache
import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HZ = 48000
LENGTH = 60 * HZ

def index(t):
    return round(t * HZ)

def gain(db):
    return 10**(db/20)

@lru_cache(maxsize=12)
def take(name):
    rate, data = wavfile.read(f'voice/{name}.wav')
    assert rate == HZ and data.ndim == 2 and data.dtype == np.int16
    return data.astype('float64') / 32768

def bed():
    return np.zeros((LENGTH, 2))

def filter_audio(x, high=83, low=16500, order=2):
    sos = signal.butter(order, [high, low], fs=HZ, btype='band', output='sos')
    return signal.sosfilt(sos, x, axis=0)

def leveler(x, ceiling, ratio, window=.046):
    follow = maximum_filter1d(np.abs(x).max(axis=1), index(window))
    control = np.minimum(1, gain(ceiling) / np.maximum(1e-6, follow))**ratio
    return x * uniform_filter1d(control, index(window*.48))[:, None]

def slice_audio(name, a, b, rate=1):
    raw = take(name)
    assert 0 <= a < b <= len(raw)/HZ, (name, a, b)
    clip = raw[index(a):index(b)].copy()
    if rate != 1:
        clip = signal.resample_poly(clip, 1000, round(1000 * rate), axis=0)
    return clip

def place(bus, x, t, db=0, fade=.025, tail=.04, pan=0):
    assert index(fade)+index(tail) < len(x) and t >= 0
    x[:index(fade)] *= np.linspace(0, 1, index(fade))[:, None]
    x[-index(tail):] *= np.linspace(1, 0, index(tail))[:, None]
    count = min(LENGTH-index(t), len(x))
    bus[index(t):index(t)+count] += x[:count]*gain(db)*np.sqrt([1-pan, 1+pan])

# Durations are deliberately unequal. A word, a held breath and the silence
# after it belong to the same person even when the picture is on the listener.
# Each tuple contains the surviving regions of one uninterrupted performance.
# speaker, regions, first sound, tempo, level, fraction heard through a handset
T, M, J = "TomCall", "MiaCall", "TeamCall"
LINES = [
    (M, [(.235,2.97)], .12, 1.095, 0, .48),
    (T, [(.43,1.76)], 2.64, 1.09, .3, .09),
    (M, [(3.32,4.19)], 3.78, 1.07, .05, .12),
    (T, [(2.30,3.90)], 4.63, 1.115, -.45, .65),
    (M, [(4.92,5.96)], 6.02, 1.14, .0, .07),
    (T, [(4.412,5.26),(5.445,6.21)], 6.87, 1.105, -.8, .57),
    (M, [(6.59,7.035),(7.29,8.86)], 8.42, 1.06, -.1, .45),
    (T, [(7.00,7.53),(8.01,8.54)], 10.53, .99, -.45, 0),
    # The ping precedes the call. Keep the opening of both greetings in sync.
    (T, [(9.46,10.575)], 27.46, 1.13, -.5, .08),
    (M, [(9.47,10.175),(10.49,12.16)], 28.43, 1.085, .32, .08),
    (T, [(11.27,12.56)], 30.77, 1.11, -.85, .48),
    (M, [(12.78,14.50)], 32.03, 1.089, .02, .48),
    (T, [(13.19,14.82),(15.58,16.56)], 33.68, 1.10, -.23, .20),
    (M, [(15.14,15.735),(15.91,16.85)], 36.09, 1.079, -.4, .26),
    (T, [(18.89,19.45)], 37.84, .96, -.49, .35),
    (M, [(17.46,21.48),(21.74,22.32),(22.52,23.445)], 38.74, 1.159, .19, .03),
    (J, [(.805,1.67)], 43.72, 1.03, -.28, .85),
    (J, [(12.65,14.77),(15.40,16.80)], 45.02, 1.10, .12, .85),
    (T, [(19.97,20.93)], 48.33, .975, .36, .02),
    (M, [(24.09,24.61),(24.77,25.62)], 49.99, 1.07, .07, .52),
    (T, [(21.735,22.25),(22.91,24.93)], 51.34, 1.116, .12, 0),
    (T, [(26.08,26.73)], 53.74, .99, .12, .05),
    (M, [(26.49,27.45),(27.53,29.53)], 55.15, 1.10, .01, .01),
    (T, [(27.49,28.59),(29.085,29.5)], 57.91, 1.12, -.51, .10),
]


def performance(name, regions, tempo):
    """Remove internal gaps by hand, never stretch one voice into another."""
    import subprocess
    x = take(name).mean(1)
    pieces = []
    for i, (a,b) in enumerate(regions):
        start = a-(.08 if i==0 else .006)
        stop = b+(.14 if i+1==len(regions) else .006)
        piece = x[index(start):index(stop)].copy()
        count = index(.010)
        piece[:count] *= np.linspace(0,1,count)
        piece[-count:] *= np.linspace(1,0,count)
        pieces.append(piece)
    # One pitch per speaker. Vary the pacing independently of the pitch.
    speed = {T:.947, M:1.002, J:.986}[name]
    takes = np.concatenate(pieces).astype('<f4')
    cmd = ['ffmpeg','-nostdin','-v','error','-f','f32le','-ar',str(round(HZ*speed)),
           '-ac','1','-i','-', '-af',f'aresample={HZ},atempo={tempo/speed:.7f}',
           '-f','f32le','-']
    out = np.frombuffer(subprocess.check_output(cmd, input=takes.tobytes()),'<f4')
    return np.column_stack([out, out]).astype('float64')


def dialogue():
    bus = bed()
    for name, regions, t, rate, db, remote in LINES:
        x = performance(name, regions, rate)
        dad = name == T
        x = filter_audio(x, 78 if dad else 99, 14800)
        # A slight presence boost for consonants and softer phone perspective.
        x += filter_audio(x, 1480, 3700, 1)*.20
        far = filter_audio(x, 234, 4960)
        x = x*(1-remote*.86) + far*remote*.97
        energy = np.mean(x[:len(x)//960*960].reshape(-1,960,2)**2, axis=(1,2))
        x *= gain(-23.4+db)/np.sqrt(np.percentile(energy,78))
        x = leveler(x, -9.9, .51)
        # Keep a stable room around each voice and a tiny stereo offset.
        for dt, amp in [(.011,.054),(.021,.040),(.027,.034),(.048,.024),(.077,.013)]:
            lag = index(dt+(0 if dad else .002))
            x[lag:] += x[:-lag, ::-1]*np.array([amp*.78, amp])*(1-.65*remote)
        place(bus,x,t-.08/rate,fade=.015,tail=.034,pan=.066 if dad else -.052)
    return leveler(bus, -7, .59)

def effects():
    bus = bed()

    def sound(name, a, b, t, db, fade=.025, tail=.05, speed=1, pan=0):
        place(bus, slice_audio(name,a,b,speed), t, db, fade, tail, pan=pan)

    # Keep one acoustic bed on each side of the call.
    for t in (0,10.6,21.2,31.8,42.4,53):
        sound('air',.91,12.51,t,22.2,.5,.5,pan=.18)
    for t,duration in [(0,8.57),(13.8,10),(22.53,10),(31.4,12),(44.2,10),(53.1,7.1)]:
        sound('Balcony',1.7,1.7+duration,t,16.8,.48,.67,pan=-.24)
    sound('Cups',.03,1.43,.61,7,.16,.31,pan=.21)
    sound('air',25.54,27.85,10.81,23,.22,.42)
    sound('foley',4.75,5.40,18.60,15.5,speed=.92)
    sound('foley',6.7,7.5,19.20,16,speed=.89)
    sound('buzz',.078,.71,20.97,1,.08,.17,speed=.83)
    # Gestures are timed to contact, not the beginning of the finger's path.
    for i,t in enumerate((3.56,10.80,14.12,16.36,17.76,26.36,38.37,46.12,47.96)):
        sound('foley',10.74,11.26,t-.13,9.1+(i%3),speed=.97+.048*(i%4))

    # The brief haptic and bell are simultaneous, followed by actual room air.
    sound('buzz',.058,.72,22.49,6,.02,.18,pan=-.12)
    sound('Kitchen',13.38,13.93,22.53,14,.02,.15,speed=1.10,pan=-.13)
    sound('Kitchen',20.58,21.01,22.67,8,.02,.12,speed=1.30,pan=-.13)
    sound('air',25.54,27.8,23.16,27.5,.13,.25)
    for t in (26.53,38.25):
        sound('foley',17.12,18.35,t,41,.08,.23,speed=1.5)
    sound('air',25.68,27.81,26.7,21,.13,.29)
    sound('foley',19.43,19.87,27.19,11,.02,.21)
    sound('air',25.41,27.24,32.85,22.1,.3,.44)
    sound('foley',21.85,23.92,39.59,20,.21,.31,pan=-.18)
    sound('air',26.42,29.88,40.83,14,.3,.5)
    for t in (44.12,44.52):
        sound('buzz',4.30,4.87,t,6,.03,.11,speed=1.19,pan=.13)
    sound('foley',4.8,5.5,44.59,12,speed=1.15)
    sound('air',25.42,27.10,44.37,24,.23,.42)
    sound('foley',21.95,23.67,48.77,20,.10,.34,pan=.19)
    sound('foley',4.65,5.69,49.47,14,speed=.86)
    sound('Cups',6.27,7.9,50.09,17,pan=-.08)

    # The first morning is quiet. On the second, she hears his grinder.
    sound('Grind',.5,1.11,54.03,10,pan=.18)
    sound('Grind',1.64,3.03,54.15,23,.04,.24,speed=1.07,pan=.09)
    sound('Grind',1.67,3.18,54.21,20.4,.05,.18,speed=1.12)
    sound('Grind',3.31,7.86,54.25,10.6,.07,.22,speed=2.52)
    sound('Grind',6.42,7.98,55.13,18.2,.29,.23,speed=1.31)
    sound('Cups',7.91,11.76,56.01,17,.18,.48,speed=1.1,pan=-.28)
    sound('Cups',.08,2.99,56.71,12,.20,.45,speed=.90,pan=.21)
    sound('foley',.77,3.55,56.21,2.9,.4,.65,pan=-.1)
    return leveler(filter_audio(bus,55,15200),-18,.77)


def score():
    music = filter_audio(take('Ritual'),47,16500)
    # Come up under the largely wordless phone sequence. Drop right away
    # when Mia starts to wonder whether her father is really okay.
    points = [0,3,7.1,10.6,11.2,12.4,18.6,22,22.6,23.6,26.5,27.5,31,34,41,47,49.4,50.2,54,55.1,57.6,59]
    db = [8,7,6,5,-5,5.3,4.8,2.4,-4.3,1.3,2,-4,-9,-14,1,3,3,-3,-3,-5,-2,6]
    music *= np.power(10,np.interp(np.arange(LENGTH)/HZ,points,db)/20)[:,None]
    return leveler(music,-17.9,.6)


def mix():
    dry = dialogue()
    room = effects()
    music = score()
    program = leveler((dry+room+music)*gain(7.45),-2.28,1,window=.014)
    program[-index(.56):] *= np.linspace(1,0,index(.56))[:,None]
    for name,x in [('words',dry),('space',room),('score',music),('mix',program)]:
        assert np.isfinite(x).all() and np.abs(x).max() < 1
        wavfile.write(f'scratch/{name}.wav',HZ,np.round(x*32767).astype(np.int16))


if __name__ == "__main__":
    mix()
