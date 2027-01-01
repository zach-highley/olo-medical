"""Coffee at eight. Private isolated takes and a finished lossless master.
The clips are original synthetic performances of fictional dialogue.
No stock audio. The original Sound instrumental bridges the two mornings.
"""
from soundbeds import bed, filter_audio, gain, HZ, index, leveler, np, place, slice_audio, take, wavfile
T,M,J = "DadSolo","MiaSolo","TeamCall"
# The actual performance leads. Each row holds one thought, with the gaps
# between syllables, inhalations, interruptions and phone perspective edited by ear.
LINES = [
    (T,[(.36,2.92)],.14,1.02,-.4,.14),
    (M,[(.289,2.36)],2.69,1.077,.0,.41),
    (T,[(3.78,4.23),(4.45,5.7)],4.56,1.10,-.44,.25),
    (M,[(3.09,3.94)],6.01,1.00,.13,.05),
    (T,[(6.49,6.99),(7.28,8.24)],6.96,1.025,.20,.20),
    (M,[(4.86,6.19)],8.38,1.08,-.2,.47),
    (T,[(9.13,9.69)],9.63,.99,-1.9,.19),
    (M,[(7.0,8.45)],10.11,1.06,.43,.42),
    (M,[(9.13,9.91)],12.43,1,-.24,.08),
    (T,[(10.78,11.67)],13.29,1.00,-.25,.24),

    (M,[(10.84,13.24),(13.6,14.56)],27.79,1.04,.30,.25),
    (T,[(15.166,17.68)],31.51,.955,.81,.28),
    (M,[(15.52,17.25)],34.42,1.005,.56,.15),
    (T,[(18.54,19.98)],36.15,1.006,-.20,.48),

    (M,[(18.25,19.73),(20.09,23.18)],38.22,1.07,.75,.24),
    (J,[(.28,1.69)],42.64,1.076,-.70,.77),
    (J,[(2.61,4.98),(5.49,6.90)],44.98,1.076,-.28,.77),
    (T,[(20.77,22.04)],48.56,1.056,-.16,.14),

    (M,[(24.11,25.88)],50.75,1.034,.22,.28),
    (T,[(23.1,24.06),(24.66,26.72)],52.50,1.013,.24,.15),
    (M,[(26.67,28.68)],55.45,1.04,.34,.09),
    (T,[(28.15,29.045)],58.045,.93,.42,.12),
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
    speed = {T:.945, M:.989, J:.998}[name]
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

    # One continuous noise floor, with soft movement during the cutaways.
    for t,a,b,db,speed in [(0,.9,6.36,17,.89),(5.1,.78,6.4,17,.95),
                        (9.8,1.7,12.5,17,.95),(20.4,30.7,35.99,23,.9),
                        (25.4,1.3,6.27,16,.92),(29.85,1.2,6.29,16,1.0),
                        (34.2,1.55,6.40,16,.92),(38.59,1.3,6.12,15,.9),
                        (43.3,1.5,6.1,18,.91),(47.4,30.78,35.9,22,.95),
                        (51.84,1.18,10.2,17,.96)]:
        sound("air",a,b,t,db,.62,.62,speed=speed,pan=.10)
    for t in [8.32,11.34,12.41,25.94,37.97]:
        sound("foley",10.74,11.26,t-.13,8,.03,.13,speed=1.01)
    sound("foley",4.73,5.46,16.08,6,.07,.14,.89)
    sound("foley",6.65,7.44,16.67,7,.08,.10,.95)
    sound("buzz",.1,.79,21.01,7.7,.04,.16,1.0,pan=-.13)
    sound("Kitchen",13.41,13.635,21.12,15,.008,.062,1.12,pan=-.09)
    sound("Kitchen",20.6,20.76,21.23,9,.006,.031,1.23,pan=-.09)
    sound("foley",19.38,19.82,27.39,7,.03,.13)
    for t in [43.98,44.40]:
        sound("buzz",4.30,4.78,t,7.5,.03,.13,1.19,pan=.1)
    sound("foley",4.8,5.32,44.65,7,.05,.20,1.14)
    sound("foley",21.98,23.61,48.03,11,.12,.34,pan=.19)
    sound("Cups",6.27,7.9,49.86,13,.05,.18,pan=-.17)
    sound("Cups",.16,2.92,57.20,8.8,.14,.44,speed=.98,pan=.09)
    return leveler(filter_audio(bus,58,13200),-18,.77)


def mix():
    dry=dialogue()
    room=effects()
    # Only carry the original instrumental through the two time cuts.
    cue = filter_audio(take("Ritual"),48,13000)
    times=[0,11.8,12.75,14.01,16,18.9,20.9,21.14,23.1,25.8,27.0,47.6,49.54,51.76,54.42,57.8,59.78]
    db=[-100,-100,-16,3,3.8,4,2,-9,-10,-13,-100,-100,-1,-7,-8,-8,-1]
    cue*=gain(np.interp(np.arange(len(cue))/HZ,times,db))[:,None]
    program=leveler((dry+room+cue)*gain(6.85),-2.54,1,window=.015)
    program[-index(.46):] *= np.linspace(1,0,index(.46))[:,None]
    for name,x in [('words',dry),('space',room),('mix',program)]:
        assert np.isfinite(x).all() and np.abs(x).max()<1
        wavfile.write(f'scratch/{name}.wav',HZ,np.round(x*32767).astype(np.int16))


if __name__ == "__main__":
    mix()
