#!/usr/bin/env python3
"""lips.py DIR   talk.json (with "who" filled in) + voice.wav -> voice.json, the mouth movement of each character.
A line may name two people: "who":"mom,dad"."""
import sys,os,json,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
d=sys.argv[1];sr,x=wavfile.read(os.path.join(d,'voice.wav'));x=x/32768.;T=len(x)/sr;N=int(T*30)+1;J=json.load(open(os.path.join(d,'talk.json'),encoding='utf-8'));C=json.load(open(os.path.join(d,'characters.json'),encoding='utf-8'))
v=sosfilt(butter(3,[180,3800],'band',fs=sr,output='sos'),x);e=np.array([np.sqrt((v[max(0,int((i/30-.012)*sr)):int((i/30+.03)*sr)]**2).mean() if int((i/30+.03)*sr)<len(v) else 0) for i in range(N)]);W={}
for q in J:
    for w in [z.strip() for z in q.get('who','').split(',') if z.strip()]:
        if w not in C:sys.exit(f'talk.json names "{w}", which is not in characters.json')
        m=W.setdefault(w,np.zeros(N));i=np.arange(max(0,int(q['start']*30)),min(N,int(q['end']*30)+2))
        # each line is measured against itself, so a quiet child moves the mouth as much as a loud adult
        p=np.percentile(e[i],92)+1e-6;m[i]=np.maximum(m[i],np.clip((e[i]/p-.14)/.86,0,1)**.7)
for m in W.values():
    for i in range(1,N):m[i]=m[i-1]+(m[i]-m[i-1])*(.75 if m[i]>m[i-1] else .5)
json.dump({'fps':30,'dur':round(T,3),'who':{k:[round(float(z),2) for z in m] for k,m in W.items()}},open(os.path.join(d,'voice.json'),'w'));print('voice.json:',{k:f'{(m>.1).mean()*T:.1f}s of speech' for k,m in W.items()},'| nobody named:',sum(not q.get('who') for q in J),'lines')
