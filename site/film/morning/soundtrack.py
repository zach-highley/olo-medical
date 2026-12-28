"""Dialogue selects, original music and room sound. No stock clip audio is used."""
import numpy as np
import scipy.signal as signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.io import wavfile
from pathlib import Path
from functools import lru_cache

HZ = 48000
length = 45*HZ
def index(t):
    return round(t*HZ)

def level(db):
    return 10**(db/20)

@lru_cache(maxsize=5)
def take(name):
    rate,data=wavfile.read(f'sound/{name}.wav')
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

def mix():
    # Start and finish in the room. The daughter's recollection is close-miked.
    phone=bed()
    put(phone,"return",10.23,11.64,1.24,.4)
    put(phone,"return",12.23,13.62,3.07,.4)
    put(phone,"return",14.24,15.18,37.75,1.4)
    put(phone,"return",15.29,17.04,38.56,1.4)
    put(phone,"return",17.15,18.59,40.26,1.8)
    voice=bed()
    put(voice,"story",.12,4.78,6.14)
    put(voice,"story",4.86,8.99,10.82,1.1)
    put(voice,"story",9.03,10.87,15.27,2.0)
    put(voice,"story",11.76,13.65,17.29,.5)
    put(voice,"story",13.73,17.05,19.96,1.3)
    put(voice,"story",17.07,18.89,25.47,2.4)
    put(voice,"story",18.94,21.49,28.01,2.3)
    put(voice,"story",21.49,24.22,30.40,1.8)
    # A little room response on the near end of the call. Keep the Foley separate.
    phone=clean(phone,114,12040)
    for delay,amp in ((.017,.07),(.041,.03),(.063,.02)):
        phone[index(delay):]+=amp*phone[:-index(delay),::-1]
    words=tame(level(11.7)*(phone+clean(voice)), -6.5, .57)
    room=bed()
    put(room,'air',.68,7.34,0,24,.25,.64)
    put(room,'air',7.18,12.26,3.45,26,.64,.65)
    put(room,'air',15.88,18.75,9.17,24,.22,.4)
    put(room,'air',31.98,35.75,18.32,28,.8,.9)
    put(room,'air',6.97,10.4,33.87,21,.48,.7)
    put(room,'air',24.68,25.79,37.92,19,.2,.32)
    put(room,'air',25.37,31.5,38.74,22,.3,.92)
    room=tame(clean(room,48,15000),-15,.83)
    music=bed()
    put(music,'home',0,43.04,1.94,-2.55,.06,.85)
    # Make space for the phone call, with a little opening on the last chord.
    music*=np.interp(np.arange(length)/HZ,[0,4,7,10,19,33.1,34.1,37.5,38,41.7,42,45],
        [.6,.55,.76,.61,.62,.67,1,1,.7,.82,1.4,1.4])[:,None]
    return words,room,music

def export(track,path):
    assert np.abs(track).max()<1
    wavfile.write(path,HZ,np.round(track*32767).astype(np.int16))

if __name__=="__main__":
    v,r,m=mix()
    out=tame((v+r+m)*level(2.5),-1.9,1)
    out[-index(.4):]*=np.linspace(1,0,index(.4))[:,None]
    export(out,'scratch/program.wav')
