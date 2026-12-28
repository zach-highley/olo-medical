import numpy as np,sys
from scipy.io import wavfile
from scipy.ndimage import binary_closing
for f in sys.argv[1:]:
 sr,d=wavfile.read('voice/'+f+'.wav')
 a=d.astype('f')/32768
 x=a[:int(len(a)/480)*480].reshape(-1,480,2)
 g=np.sqrt(np.mean(x*x,axis=(1,2)))
 y=binary_closing(g>np.max(g)*.045,iterations=8)
 p=np.flatnonzero(np.diff(y.astype(int),prepend=0,append=0)).reshape(-1,2)
 print(f,' '.join('%.2f:%.2f/%d'%(b/100,e/100,20*np.log10(np.sqrt(np.mean(g[b:e]**2)))) for b,e in p if e-b>3))
