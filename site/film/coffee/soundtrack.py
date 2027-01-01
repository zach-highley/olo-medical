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

# Source reel, in, out, placement, relative gain, playback ratio, distance.
# Mia and MiaB are the same cast voice. Several lines start with an intake
# of breath. Keep the replies close, especially where she cuts him off.
LINES = [
    ('MiaB', .15, 3.40, .00,  .1,  .992, .28),
    ('TomC', .29, 2.36, 2.92, -.3, 1.028, .14),
    ('MiaB', 3.50, 5.14, 4.46, .1, .983, .02),
    ('TomC', 2.58, 4.38, 5.59, -.6, .908, .58),
    ('MiaB', 5.29, 6.46, 7.12, .15, .992, .02),
    ('TomC', 4.59, 6.33, 7.94, -.4, 1.02, .26),
    ('TomC', 6.68, 8.13, 9.38, -.2, .981, .00),
    ('Mia', 6.72, 9.50, 10.54, .1, .987, .23),
    ('TomC', 8.35, 10.14, 13.00, -.5, .987, .09),
    ('Mia', 9.66, 11.40, 14.43, -.8, .994, .00),
    ('TomC', 10.48, 14.82, 16.10, -.85, .994, .29),
    ('MiaB', 11.56, 13.62, 20.41, -.65, .991, .04),
    ('TomC', 14.96, 15.95, 22.17, -.6, .99, .00),
    ('TomC', 16.00, 17.62, 22.91, -.4, .982, .02),
    ('Mia', 13.60, 16.22, 26.48, -.1, .99, .00),
    ('TomC', 17.98, 19.19, 28.68, -.25, .93, .78),
    ('MiaB', 16.30, 18.04, 29.17, .05, .99, .00),
    ('TomC', 19.49, 20.71, 30.61, -.5, 1.02, .93),
    ('Mia', 18.01, 26.28, 32.02, .45, .997, .02),
    ('JoB', 7.64, 8.83, 41.43, .0, 1.046, .94),
    ('Jo', 8.67, 10.38, 42.37, .25, 1.024, .97),
    ('JoB', 18.26, 19.68, 44.07, -.05, .958, .91),
    ('TomC', 21.05, 23.19, 45.37, -.45, 1.09, .21),
    ('JoB', 20.00, 22.23, 46.97, .0, 1.04, .9),
    ('MiaB', 26.35, 27.96, 50.03, .05, .996, .33),
    ('TomC', 23.58, 25.59, 51.31, .1, .984, .0),
    ('TomC', 25.61, 27.08, 52.97, -.8, .98, .0),
    ('Mia', 27.92, 30.0, 55.19, .05, .98, .06),
    ('TomC', 27.44, 29.87, 56.81, .1, .998, .12),
]

def dialogue():
    bus = bed()
    for name, a, b, t, db, speed, far in LINES:
        x = slice_audio(name, a, b, speed)
        dad = name.startswith('Tom')
        # Match the apparent mic distance. Keep the call audible in mono.
        x = filter_audio(x, 77 if dad else 104, 12700 if dad else 14200)
        x = .96 * x.mean(1)[:, None] + .04*x
        mid = filter_audio(x, 260, 4800)
        x = x*(1-.80*far)+mid*(.89*far)
        # Use active speech, leaving the breaths in proportion.
        blocks = x[:len(x)//960*960].reshape(-1, 960, 2)
        rms = np.mean(blocks**2, axis=(1, 2))
        top = np.percentile(rms, 82)
        x *= gain(-23.2 + db) / np.sqrt(top)
        x = leveler(x, -9, .54)
        for gap, amp in [(.009, .060), (.019, .042), (.033, .029), (.055, .020), (.086, .012)]:
            lag = index(gap)
            x[lag:] += x[:-lag, ::-1] * np.array([amp*.9, amp])
        place(bus, x, t, fade=.032, tail=.067, pan=-.043 if dad else .043)
    return leveler(bus, -6, .68)

def effects():
    bus = bed()
    def sound(name, a, b, t, db, *args, speed=1, pan=0):
        place(bus, slice_audio(name, a, b, speed), t, db, *args, pan=pan)

    # Interiors, street wash through the balcony door and brief birds.
    for t in (0, 10.4, 20.8, 31.2, 41.6, 52.0):
        sound('air', .7, 12.5, t, 21.0, 1, 1)
    for a, b, t, db in [(0, 6, 3.92, 20), (.3, 4, 13.91, 20), (0, 12, 25.38, 20),
                        (4, 9.9, 37.0, 14), (.15, 5.1, 48.0, 17), (0, 5.5, 54.75, 18)]:
        sound('Balcony', a, b, t, db, .62, .8, pan=.15)
    # Phone, clothing, feet, soft taps.
    sound('air', 25.58, 27.28, 9.24, 23, .17, .3)
    sound('foley', 4.85, 5.65, 11.60, 10, speed=.90)
    sound('foley', 6.8, 7.49, 12.27, 12, speed=.89)
    sound('air', 25.58, 27.28, 13.63, 20, .22, .19)
    sound('buzz', .04, .70, 14.05, -.3, .05, .22, speed=.87)
    for i,t in enumerate((3.28, 18.52, 19.68, 21.0, 22.24, 25.55, 31.60, 44.52, 45.56, 46.6, 47.64)):
        sound('foley', 10.74, 11.27, t-.13, 8+(i%3), speed=.96+.056*(i%4))
    sound('buzz', .09, .69, 26.10, 4, .04, .13)
    sound('buzz', 1.8, 2.38, 26.59, 4, .04, .2)
    sound('foley', 17.18, 18.83, 31.24, 38, .14, .44, speed=1.30)
    sound('foley', 19.43, 19.84, 32.18, 11, .012, .21)
    sound('air', 26.42, 29.88, 36.42, 13, .3, .55)
    for t in (40.05, 40.73):
        sound('buzz', 4.28, 4.94, t, 4, .065, .15)
    sound('foley', 4.86, 5.44, 41.27, 11, speed=1.22)
    sound('air', 25.22, 27.28, 41.18, 20, .32, .38)
    # Tom leaves. Keys followed by the door latch.
    sound('foley', 21.95, 23.67, 48.47, 21.5, .10, .30, pan=-.2)
    sound('foley', 4.61, 5.68, 49.37, 12, speed=.82)
    # The joke finally pays off. Switch, blade and beans, spin down.
    sound('Grind', .53, 1.11, 53.98, 9.5)
    sound('Grind', 1.63, 3.21, 54.10, 22.7, .04, .24, speed=1.03)
    sound('Grind', 1.64, 3.18, 54.13, 20.4, .05, .18, speed=1.12)
    sound('Grind', 3.21, 7.86, 54.24, 10.1, .07, .22, speed=2.46)
    sound('Grind', 6.42, 7.98, 55.21, 18.2, .29, .23, speed=1.23)
    sound('foley', .77, 3.55, 56.20, 3, .4, .67, pan=-.12)
    sound('Grind', .46, 1.12, 58.43, 3.1, speed=.85)
    return leveler(filter_audio(bus, 57, 14500), -18, .77)

def score():
    music = filter_audio(take('Dawn'), 40, 15900)
    points = [0, 1.5, 4, 7, 9.6, 10.1, 12, 17.5, 19.1, 22, 26, 29, 34, 38, 41, 45, 48.5, 50, 52, 54, 55, 56, 57, 58.5, 60]
    db =    [-6, -5, -1, 1, -10, -15, 1, 14, 0, -3, -6, -2, -1, -4, -1, 2, 7, 5, -6, 1, -4, 1, 7, 11, 0]
    music *= np.power(10, np.interp(np.arange(LENGTH)/HZ, points, db)/20)[:, None]
    return leveler(music, -19, .57)

def mix():
    dry = dialogue()
    room = effects()
    music = score()
    program = leveler((dry + room + music)*gain(6.1), -2.20, 1, window=.015)
    program[-index(.6):] *= np.linspace(1, 0, index(.6))[:, None]
    for name, x in [('words', dry), ('space', room), ('score', music), ('mix', program)]:
        assert np.isfinite(x).all() and np.abs(x).max() < 1
        wavfile.write(f'scratch/{name}.wav', HZ, np.round(x * 32767).astype(np.int16))

if __name__ == "__main__":
    mix()
