"""Audio envelope for the editorial call indicator, 50 values/second."""
import subprocess
import numpy as np
import json
from pathlib import Path
path=Path("out/coffee.flac")
samples=subprocess.check_output(["ffmpeg","-loglevel","error","-i",str(path),"-ac","1","-ar","24000","-f","f32le","-"])
windows=np.frombuffer(samples,np.float32).reshape(-1,480)
rms=np.sqrt(np.mean(windows**2,axis=1))
v=np.clip((20*np.log10(np.maximum(1.e-5,rms))+39)/26,0,1)
assert len(v)==3000
Path("scratch/call-levels.json").write_text(json.dumps(np.round(v.astype('f8'),3).tolist()))
