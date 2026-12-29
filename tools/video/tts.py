# SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License
"""Generate the narration (Kokoro TTS, voice am_michael) per scene + exact subtitle timings."""
import os
import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE=os.path.dirname(os.path.abspath(__file__))
k=Kokoro(os.path.join(HERE,"models","kokoro-v1.0.onnx"),os.path.join(HERE,"models","voices-v1.0.bin"))
S=json.load(open(os.path.join(HERE,"script.json")))
os.makedirs(os.path.join(HERE,"build","audio"),exist_ok=True)
SR=24000; GAP=0.38; LEAD=0.5; TAIL=0.9
out=[]
for sc in S:
    parts=[np.zeros(int(LEAD*SR),np.float32)]; t=LEAD; subs=[]
    for ln in sc["lines"]:
        a,sr=k.create(ln,voice="am_michael",speed=1.0,lang="en-us")
        a=a.astype(np.float32)
        # trim silence
        nz=np.where(np.abs(a)>0.01)[0]; a=a[max(0,nz[0]-240):nz[-1]+240]
        subs.append({"start":t,"end":t+len(a)/SR,"text":ln})
        parts+= [a, np.zeros(int(GAP*SR),np.float32)]; t+=len(a)/SR+GAP
    parts.append(np.zeros(int((TAIL-GAP)*SR),np.float32))
    audio=np.concatenate(parts); dur=len(audio)/SR
    sf.write(os.path.join(HERE,"build","audio",sc["id"]+".wav"),audio,SR)
    out.append({"id":sc["id"],"visual":sc["visual"],"dur":dur,"subs":subs})
    print(sc["id"],round(dur,2))
json.dump(out,open(os.path.join(HERE,"timing.json"),"w"),indent=1)
print("total",sum(o["dur"] for o in out))
