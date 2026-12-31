#!/usr/bin/env python3
"""voice.py VIDEO DIR [--keep 3-9.5,14-20] [--lang he] [--clean soft|strong|none] [--no-text]
Takes the voices out of the video, cleans them and lists who may be speaking when.
  DIR/voice.wav  the cleaned recording. With --keep only these seconds, joined; all later times are on this new clock
  DIR/talk.json  [{start,end,pitch,text,who:""}]  -> fill in "who" (a character id, or "" for noise), then run lips.py
The first run with text downloads a speech model (about 560 MB) from GitHub to ~/.cache/family-videos."""
import sys,os,json,subprocess,argparse,tarfile,urllib.request,shutil,numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly,butter,sosfiltfilt
p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);p.add_argument('video');p.add_argument('dir');p.add_argument('--keep');p.add_argument('--lang',default='he');p.add_argument('--clean',default='soft',choices=['soft','strong','none']);p.add_argument('--no-text',action='store_true');a=p.parse_args()
os.makedirs(a.dir,exist_ok=True);SR=48000;out=os.path.join(a.dir,'voice.wav')
F={'none':'','soft':'highpass=f=80,afftdn=nr=12:nf=-42:tn=1,','strong':'highpass=f=110,afftdn=nr=24:nf=-34:tn=1,lowpass=f=9000,'}[a.clean]
r=subprocess.run(['ffmpeg','-v','error','-i',a.video,'-vn','-ac','1','-af',F+'acompressor=threshold=-26dB:ratio=3:attack=8:release=160,loudnorm=I=-16:TP=-1.5','-ar',str(SR),'-f','s16le','-'],capture_output=True)
if r.returncode or len(r.stdout)<SR:sys.exit('No usable sound in this video: make it with music and captions instead.\n'+r.stderr.decode()[:300])
x=np.frombuffer(r.stdout,'<i2').astype(float)/32768
if a.keep:
    n=int(.02*SR);P=[]
    for q in a.keep.split(','):
        s,e=[float(z) for z in q.split('-')];y=x[int(s*SR):int(e*SR)].copy();n_=min(n,len(y)//2);y[:n_]*=np.linspace(0,1,n_);y[-n_:]*=np.linspace(1,0,n_);P.append(y)
    x=np.concatenate(P)
wavfile.write(out,SR,(np.clip(x,-1,1)*32767).astype('<i2'))
# ---- where there is a voice
H=100;n=len(x)*H//SR;y=sosfiltfilt(butter(3,[150,3800],'band',fs=SR,output='sos'),x);e=np.array([10*np.log10((y[i*SR//H:(i+1)*SR//H]**2).mean()+1e-9) for i in range(n)]);e=np.convolve(e,np.ones(5)/5,'same')
lo,hi=np.percentile(e,15),np.percentile(e,95);on=e>max(lo+.38*(hi-lo),hi-26);S=[];i=0
while i<n:
    if on[i]:
        j=i
        while j<n and on[j:j+28].any():j+=1
        if j-i>=14:S.append([max(0,i-6)/H,min(n,j+6)/H])
        i=j
    i+=1
# long stretches are cut at their quietest point, so that two speakers are less often in one line
R=[]
def split(s,e_):
    if e_-s<=5:R.append([s,e_]);return
    u,v=int((s+1.2)*H),int((e_-1.2)*H);m=(u+int(np.argmin(e[u:v])))/H;split(s,m);split(m,e_)
for s in S:split(*s)
def pitch(s,e_):
    z=resample_poly(x[int(s*SR):int(e_*SR)],1,4);fs=SR//4;w=480;f=[]
    for k in range(0,len(z)-w,240):
        c=z[k:k+w]-z[k:k+w].mean()
        if (c**2).mean()<1e-4:continue
        q=np.fft.irfft(np.abs(np.fft.rfft(c*np.hanning(w),2048))**2);q=q/(q[0]+1e-9);L=np.arange(fs//500,fs//75);b=L[np.argmax(q[L]*(1-.0012*L))]
        if q[b]>.38:f.append(fs/b)
    return int(np.median(f)) if len(f)>2 else 0
D=os.path.expanduser('~/.cache/family-videos');M=D+'/sherpa-onnx-whisper-turbo'
def model():
    try:import sherpa_onnx
    except ImportError:
        for x_ in([],['--break-system-packages'],['--user']):
            if not subprocess.run([sys.executable,'-m','pip','install','-q',*x_,'sherpa-onnx'],capture_output=True).returncode:break
        import sherpa_onnx
    if not os.path.exists(M+'/ok'):
        os.makedirs(D,exist_ok=True);t=D+'/m.tar.bz2';print('downloading the speech model (560 MB, once)...',flush=True)
        with urllib.request.urlopen('https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2') as q,open(t,'wb') as o:shutil.copyfileobj(q,o)
        with tarfile.open(t) as q:q.extractall(D,filter='data') if hasattr(tarfile,'data_filter') else q.extractall(D)
        os.remove(t);open(M+'/ok','w').close()
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+'/turbo-encoder.int8.onnx',decoder=M+'/turbo-decoder.int8.onnx',tokens=M+'/turbo-tokens.txt',language=a.lang,num_threads=min(4,os.cpu_count() or 2))
rec=None
if not a.no_text:
    try:rec=model()
    except Exception as z:print('No transcript this time:',str(z)[:200],'\nAsk the person what is said, or work from the pictures.')
def text(s,e_):
    if not rec:return''
    z=resample_poly(x[int(max(0,s-.15)*SR):int((e_+.15)*SR)],1,3).astype('float32');z=z/(np.abs(z).max()+1e-6)*.8;q=rec.create_stream();q.accept_waveform(16000,np.concatenate([z,np.zeros(8000,'float32')]));rec.decode_stream(q);return q.result.text.strip()
J=[{'start':round(s,2),'end':round(e_,2),'pitch':pitch(s,e_),'text':text(s,e_),'who':''} for s,e_ in R]
json.dump(J,open(os.path.join(a.dir,'talk.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(f'voice.wav {len(x)/SR:.1f}s');[print(f"{q['start']:6.2f} - {q['end']:6.2f}  {q['pitch'] or '?':>4} Hz  {q['text']}") for q in J]
if rec and len(R)>1:print('\nWhole recording, for context:');[print(' ',text(s,min(s+24,len(x)/SR))) for s in np.arange(0,len(x)/SR,24)]
print('\nUsual pitch: man 85-165 Hz, woman 165-260, child 250-400. Check against the pictures. Short or noisy lines are often misheard.')
