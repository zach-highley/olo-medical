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
