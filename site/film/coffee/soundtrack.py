"""Dialogue selects, original music and room sound. No stock clip audio is used."""
import numpy as np
import scipy.signal as signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.io import wavfile
from pathlib import Path
from functools import lru_cache

HZ = 48000
length = 60*HZ
def index(t):
    return round(t*HZ)

def level(db):
    return 10**(db/20)

@lru_cache(maxsize=10)
def take(name):
    rate,data=wavfile.read(f'voice/{name}.wav')
    assert rate==HZ and data.ndim==2
    return data.astype('float64') / 32768

def bed():
    return np.zeros((length,2))

def clean(x,high=82,low=16500):
    return signal.sosfilt(signal.butter(2,[high,low],fs=HZ,btype='band',output='sos'),x,axis=0)

def put(bus, name, start, end, at, gain=0, fade=.03, tail=.06, rate=1.0):
    clip=take(name)[index(start):index(end)].copy()
    if rate!=1.0:
        clip=signal.resample_poly(clip,1000,round(1000*rate),axis=0)
    clip[:index(fade)]*=np.linspace(0,1,index(fade))[:,None]
    clip[-index(tail):]*=np.linspace(1,0,index(tail))[:,None]
    stop=min(length,index(at)+len(clip))
    bus[index(at):stop]+=clip[:stop-index(at)]*level(gain)

def tame(x,ceiling,ratio):
    # Smooth look-ahead peak control without dropping consonants.
    follow=maximum_filter1d(np.abs(x).max(axis=1),index(.046))
    gain=np.minimum(1,level(ceiling)/np.maximum(1e-6,follow))**ratio
    curve=uniform_filter1d(gain,index(.022))
    return x*curve[:,None]

# Original performances. Positions in source and program seconds. Leave natural pauses.
DIALOGUE = [
    ('miaone', 0.18,4.94, 0.06,7),
    ('dadone', 0.30,4.08, 4.54,5),
    ('miaone', 5.27,7.39, 7.99,6.6),
    ('miaone', 7.57,8.30, 9.68,1),
    ('dadone', 4.54,8.5, 10.46,10),
    ('dadone', 8.87,11.52, 14.10,10),
    ('dadone',12.02,15.17, 16.98,9.2),
    ('dadone',15.42,18.60, 22.79,8.3),
    ('mia',    8.32,11.91,27.04,11.5),
    ('dadone',18.91,20.26,30.41,6),
    ('mia',   12.01,15.84,32.53,10),
    ('mia',   15.96,18.12,36.28,13),
    ('mia',   19.02,20.49,38.43,14),
    ('jo',     0.17,5.00,41.71,11.5),
    ('jo',     5.60,7.34,46.53,12),
    ('dadone',20.61,21.85,50.03,7),
    ('dadone',21.86,24.84,51.28,10),
    ('miaone',20.55,22.44,54.18,13),
    ('dadone',24.89,26.42,56.07,7.3),
]

def dialogue():
    actors={'dad':bed(),'mia':bed(),'jo':bed()}
    for src,a,b,t,db in DIALOGUE:
        actor='dad' if src=='dadone' else 'mia' if src.startswith('mia') else 'jo'
        put(actors[actor],src,a,b,t,db,.05,.08)
    words=bed()
    for person,bus in actors.items():
        him=person=='dad'
        # A quiet room, a subtle sense of which end of the call we're hearing.
        bus=clean(bus,76 if him else 105,11600 if him else 14500)
        for delay,amp in ((.011,.062),(.029,.036),(.041,.023),(.067,.012)):
            bus[index(delay):]+=amp*bus[:-index(delay),::-1]
        bus*=np.array([1,.96]) if him else np.array([.96,1])
        words+=bus
    return tame(words,-6.4,.64)

def effects():
    room=bed()
    for t in [0,10.4,20.8,31.2,41.6,52.0]:
        put(room,'air',.7,12.5,t,22,1,1)
    put(room,'foley',.64,3.84,7.31,2,.38,.7)           # pour
    put(room,'foley',4.85,5.55,9.74,10.2)                  # first step
    put(room,'foley',6.8,7.36,10.15,13)
    put(room,'air',25.58,27.28,13.43,18,.24,.32)          # sleeve
    put(room,'buzz',.04,.66,13.91,-.5,.08,.18)
    for t in [2.83,18.77,19.84,20.90,21.79,25.42,31.6]:
        put(room,'foley',10.74,11.27,t-.12,11)
    put(room,'buzz',.09,.67,26.15,1.5,.04,.13)              # phone on wood
    put(room,'buzz',1.8,2.41,26.68,3,.04,.2)
    put(room,'foley',17.08,18.93,31.32,39,.17,.5)         # far ringback
    put(room,'foley',19.43,19.84,32.45,12.8,.012,.22)
    put(room,'air',26.42,29.88,36.12,21,.32,.57)
    put(room,'buzz',4.28,4.96,39.93,.4,.07,.17)
    put(room,'buzz',4.28,5.05,40.72,.3,.06,.18)
    put(room,'buzz',6.56,7.16,41.41,2.7,.045,.24)
    put(room,'foley',26.44,28.04,48.6,11,.15,.25)
    put(room,'foley',30.19,31.21,57.03,10,.02,.17)
    return tame(clean(room,54,13200),-21,.7)

def score():
    # Control level in the low end under dialogue. The first notes are particularly delicate.
    music=clean(take('fiveam'),48,15000)
    points=[0,1.5,3.3,4.18,6.25,8.8,10,15,23,28,31.5,34,35,38,41.1,46.8,48.1,50.2,52,54,56.0,57.6,59.52,60]
    db=[9,8,5,-6,5,1,-7,-6,-8,-6,-5,1,-7,-3,-6,1,-4,-2,-1,4,11,16,8,-20]
    music*=np.power(10,np.interp(np.arange(length)/HZ,points,db)/20)[:,None]
    return tame(music,-18,.63)

if __name__=="__main__":
    program=dialogue()+effects()+score()
    program=tame(program*level(4.4),-2.35,1)
    program[-index(.9):]*=np.linspace(1,0,index(.9))[:,None]
    assert np.isfinite(program).all() and np.abs(program).max()<1
    wavfile.write('scratch/fivemix.wav',HZ,np.round(program*32767).astype(np.int16))
