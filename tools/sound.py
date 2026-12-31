#!/usr/bin/env python3
"""sound.py DIR   sound.json (+ voice.wav when there is one) -> mix.wav. Everything is synthesised here, so nothing needs a licence.
sound.json: {"dur":24, "music":[[0,"happy"],[10,"magic"],[18,"none"]], "music_level":1, "fx":[[1.2,"pop"],[3,"whoosh",0.8]]}
 music: happy calm funny magic adventure lullaby none     (each starts at its second)
 fx: pop boing whoosh splash boom twinkle click rise fall ding wind steps chomp sparkle magic tada honk engine:SECONDS sea:SECONDS
"dur" can be left out when there is a voice.wav. The music goes down by itself while someone talks."""
import sys,os,json,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
d=sys.argv[1];C=json.load(open(os.path.join(d,'sound.json'),encoding='utf-8'));sr=48000;f=os.path.join(d,'voice.wav');v=wavfile.read(f)[1]/32768. if os.path.exists(f) else np.zeros(0)
T=C.get('dur') or len(v)/sr
if not T:sys.exit('sound.json needs "dur"')
N=int(T*sr);v=np.pad(v,(0,max(0,N-len(v))))[:N];M=np.zeros(N+4*sr);X=np.zeros(N+4*sr);rng=np.random.default_rng(3)
def add(b,y,t,k):
    p=int(max(0,t)*sr);y=y[:max(0,len(b)-p)];b[p:p+len(y)]+=y*k
hz=lambda k:261.63*2**(k/12);tm=lambda s:np.arange(int(s*sr))/sr
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def pluck(k,t,v_,s=1.,b=M):n=tm(s);y=sum(np.sin(2*np.pi*hz(k)*h*n)*np.exp(-n*(3+h*2))/h**1.4 for h in range(1,6));add(b,y*np.minimum(1,n*250)*np.minimum(1,(s-n)*20),t,v_)
def pad(k,t,s,v_):n=tm(s);y=sum(np.sin(2*np.pi*hz(k)*h*n+.25*np.sin(2*np.pi*4.6*n+k))/h**2.3 for h in(1,2,3));add(M,y*np.minimum(1,n/.6)*np.minimum(1,(s-n)/.6),t,v_)
def sweep(t,s,a,b,k,p=.7):u=tm(s)/s;add(X,np.sin(2*np.pi*np.cumsum(a*(b/a)**u)/sr)*np.sin(np.clip(u,0,1)*np.pi)**p,t,k)
def noise(t,s,a,b,k,env):u=tm(s)/s;y=bp(rng.normal(size=len(u)),a,b)*env(u);add(X,y/(np.abs(y).max()+1e-9),t,k)
def boom(t,h,k,s=.7):n=tm(s);add(X,np.sin(2*np.pi*np.cumsum(h*np.exp(-n*5)+38)/sr)*np.exp(-n*6),t,k)
bell=lambda u:np.sin(u*np.pi);dec=lambda u:(1-u)**2
CH={'happy':[[0,4,7],[-3,0,4],[5,9,12],[-5,-1,2]],'calm':[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2]],'funny':[[0,4,7],[-5,-1,2],[0,4,7],[2,6,9]],'magic':[[0,4,11],[2,6,9],[-3,4,7],[-5,2,7]],'adventure':[[-3,0,4],[-7,-3,0],[0,4,7],[-5,-1,2]],'lullaby':[[0,4,7],[-7,-3,0],[0,4,7],[-5,-1,2]]}
ME={'happy':[7,None,4,7,9,None,7,None,12,None,9,7,4,None,None,None,9,None,12,9,7,None,4,None,2,None,4,7,2,None,None,None],'funny':[0,None,3,4,None,7,None,None,5,None,4,None,2,None,-1,None,0,None,3,4,None,9,None,None,7,None,6,None,7,None,None,None],'calm':[12,None,None,None,11,None,7,None,9,None,None,None,7,None,None,None,5,None,None,None,9,None,7,None,2,None,None,None,None,None,None,None],'magic':[11,None,16,None,14,None,11,None,9,None,14,None,18,None,None,None,16,None,12,None,11,None,7,None,14,None,None,None,11,None,None,None],'adventure':[9,None,None,9,12,None,9,None,5,None,None,5,9,None,5,None,7,None,None,7,12,None,16,None,14,None,None,11,7,None,None,None],'lullaby':[7,None,4,None,7,None,4,None,9,None,7,None,4,None,None,None,7,None,4,None,2,None,4,None,2,None,None,None,None,None,None,None]}
BT={'happy':.24,'funny':.21,'calm':.34,'magic':.27,'adventure':.19,'lullaby':.36}
def music(m,a,b):
    if m=='none' or b-a<.3:return
    if m not in CH:sys.exit(f'unknown music "{m}"')
    q=BT[m];t=a;i=0
    while t<b-.05:
        c=CH[m][(i//8)%4];L=min(1.1,b-t+.15)
        if m in('happy','funny'):
            if i%4==0:pluck(c[0]-12,t,.05,L)
            if i%4==2 or(m=='happy' and i%8 in(3,7)):[pluck(k,t+j*.01,.022,min(L,.5)) for j,k in enumerate(c)]
        elif m=='adventure':
            if i%8 in(0,3,6):pluck(c[0]-24,t,.09,L);boomm(t,.05)
            pluck(c[[0,1,2,1][i%4]],t,.02,min(L,.5))
        else:
            if i%8==0:[pad(k-12*(j==0),t,min(q*8+.6,b-t+.5),.017) for j,k in enumerate(c)]
            if i%2==0:pluck(c[(i//2)%3]+12*(m=='magic'),t,.022,L)
        n=ME[m][i%32]
        if n is not None:pluck(n+12*(m!='funny'),t,.042,L)
        t+=q;i+=1
def boomm(t,k):n=tm(.25);add(M,np.sin(2*np.pi*np.cumsum(90*np.exp(-n*9)+42)/sr)*np.exp(-n*14),t,k)
FX={'pop':lambda t,k:sweep(t,.09,380,1150,.13*k,.5),'boing':lambda t,k:add(X,(lambda n:np.sin(2*np.pi*(190*n+26*np.sin(2*np.pi*11*n)*np.exp(-n*4)*.6+60*n*n))*np.exp(-n*5))(tm(.7)),t,.15*k),
'whoosh':lambda t,k:noise(t,.6,300,2600,.13*k,bell),'splash':lambda t,k:(noise(t,.9,400,5000,.14*k,lambda u:np.minimum(1,u*25)*(1-u)**2.2),boom(t,140,.15*k,.4)),'boom':lambda t,k:boom(t,130,.34*k),
'twinkle':lambda t,k:[pluck(24+q,t+i*.07,.045*k,.7,X) for i,q in enumerate((0,4,7,12,16))],'sparkle':lambda t,k:[pluck(31+int(rng.integers(0,12)),t+i*.05,.025*k,.4,X) for i in range(9)],'click':lambda t,k:noise(t,.03,900,5000,.12*k,dec),
'rise':lambda t,k:sweep(t,.7,260,1300,.09*k),'fall':lambda t,k:sweep(t,.8,1100,210,.09*k),'ding':lambda t,k:pluck(24,t,.13*k,1.4,X),'wind':lambda t,k:noise(t,2.4,200,1100,.09*k,bell),'steps':lambda t,k:[boom(t+i*.28,95,.13*k,.13) for i in range(4)],
'chomp':lambda t,k:[noise(t+i*.17,.08,500,3500,.12*k,dec) for i in range(3)],'magic':lambda t,k:([pluck(12+q,t+i*.045,.05*k,1.3,X) for i,q in enumerate((0,4,7,11,14,18,23))],noise(t,.8,3000,9000,.025*k,bell)),'tada':lambda t,k:([pluck(q,t,.09*k,.25,X) for q in(0,4,7)],[pluck(q,t+.17,.11*k,1.5,X) for q in(0,4,7,12,16)]),
'honk':lambda t,k:[add(X,(lambda n:sum(np.sign(np.sin(2*np.pi*h*n)) for h in(330,415))*np.minimum(1,n*80)*np.minimum(1,(.2-n)*60))(tm(.2)),t+i*.27,.035*k) for i in range(2)]}
def engine(t,s,k):n=tm(s);y=bp(np.sign(np.sin(2*np.pi*np.cumsum(58+6*np.sin(2*np.pi*.7*n))/sr)),60,500);add(X,y*np.minimum(1,n*3)*np.minimum(1,(s-n)*3),t,.035*k)
def sea(t,s,k):n=tm(s);y=bp(rng.normal(size=len(n)),180,1500)*(.45+.55*np.sin(2*np.pi*n/4.2-1)**2)*np.minimum(1,n*2)*np.minimum(1,(s-n)*2);add(X,y/np.abs(y).max(),t,.06*k)
m=C.get('music',[]);m=[[0,m]] if isinstance(m,str) else m
for i,(t,n) in enumerate(m):music(n,t,m[i+1][0] if i+1<len(m) else T-.3)
for t,n,*k in C.get('fx',[]):
    k=k[0] if k else 1;b,_,s=n.partition(':')
    if b in('engine','sea'):{'engine':engine,'sea':sea}[b](t,float(s or 3),k)
    elif b in FX:FX[b](t,k)
    else:sys.exit(f'unknown fx "{n}"')
M,X=M[:N],X[:N];e=np.sqrt(np.convolve(v**2,np.ones(4800)/4800,'same'));duck=1-.62*np.clip(e/.045,0,1);L=1.25 if v.any() else 2.6
y=v*1.1+(M*C.get('music_level',1)+X)*L*duck;n=int(.25*sr);y[-n:]*=np.linspace(1,0,n);p=np.abs(y).max()+1e-9;y*=min(1,.9/p) if v.any() else .8/p
wavfile.write(os.path.join(d,'mix.wav'),sr,(y*32767).astype('<i2'));print(f'mix.wav {T:.1f}s','with the voices' if v.any() else 'without voices')
