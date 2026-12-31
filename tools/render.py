#!/usr/bin/env python3
"""Draws one video folder. Run from anywhere:
  render.py DIR lineup out.png            all characters side by side, to show before making the video
  render.py DIR sheet out.png [1,2.5,4]   still frames at these seconds (default: 12 spread over the video)
  render.py DIR jumps                     looks for one-frame jumps (a limb that skips)
  render.py DIR video out.mp4             the whole video; uses DIR/voice.wav or DIR/mix.wav when they exist
DIR holds characters.json, story.js, script.json and optionally voice.json. FAMILY_BROWSER sets a Chrome path by hand."""
import sys,os,json,base64,io,glob,shutil,subprocess,tempfile,threading,http.server
from multiprocessing import get_context
KIT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'kit');FPS=30
CPUS=max(1,min(8,os.cpu_count() or 2))
def serve(d):
    class Q(http.server.SimpleHTTPRequestHandler):
        def translate_path(s,p):
            p=p.split('?')[0].lstrip('/');root,p=(d,p[8:]) if p.startswith('project/') else (KIT,p)
            return os.path.join(root,*[x for x in p.split('/') if x not in('','.','..')])
        def log_message(s,*a):pass
        def send_error(s,c,m=None,e=None):
            s.send_response(c);s.send_header('Content-Length','0');s.end_headers()
    v=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=v.serve_forever,daemon=True).start();return v.server_port
def browser_path():
    for x in [os.environ.get('FAMILY_BROWSER')]+[shutil.which(n) for n in('google-chrome','google-chrome-stable','chromium','chromium-browser','chrome')]+['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',r'C:\Program Files\Google\Chrome\Application\chrome.exe']+sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')):
        if x and os.path.exists(x):return x
class Page:
    def __init__(s,d):
        from playwright.sync_api import sync_playwright
        s.pw=sync_playwright().start();a=['--no-sandbox']
        try:s.b=s.pw.chromium.launch(args=a)
        except Exception:
            x=browser_path()
            if not x:sys.exit('No browser found. Run: bash tools/setup.sh')
            s.b=s.pw.chromium.launch(executable_path=x,args=a)
        s.g=s.b.new_page();s.err=[];s.g.on('pageerror',lambda m:(s.err.append(str(m)),print('PAGE ERROR:',m,flush=True)))
        s.g.goto(f'http://127.0.0.1:{serve(d)}/stage.html');s.g.evaluate('ready')
        f=os.path.join(d,'script.json');s.js=open(f,encoding='utf-8').read() if os.path.exists(f) else '[]'
    def total(s):return s.g.evaluate(f'total({s.js})')
    def shot(s,t):return base64.b64decode(s.g.evaluate(f'shot({s.js},{t})').split(',')[1])
    def close(s):s.b.close();s.pw.stop()
def part(a):
    d,ts,out=a;p=Page(d);R=[]
    ff=out and subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-vf','format=yuv420p','-c:v','libx264','-crf','21','-preset','veryfast','-threads','1',out],stdin=subprocess.PIPE)
    for t in ts:
        b=p.shot(t)
        if ff:ff.stdin.write(b)
        else:R.append((t,b))
    if ff:ff.stdin.close();assert ff.wait()==0
    p.close();return R
def pool(jobs):
    with get_context('spawn').Pool(len(jobs)) as p:return p.map(part,jobs)
def main():
    if len(sys.argv)<3:sys.exit(__doc__)
    d=os.path.abspath(sys.argv[1]);mode=sys.argv[2]
    if mode=='jumps':return jumps(d)
    out=os.path.abspath(sys.argv[3])
    if mode=='lineup':
        p=Page(d);open(out,'wb').write(base64.b64decode(p.g.evaluate('lineup()').split(',')[1]));p.close();return print('wrote',out)
    p=Page(d);T=p.total();p.close()
    if mode=='sheet':
        from PIL import Image,ImageDraw
        ts=[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else [round((i+.5)*T/12,2) for i in range(12)]
        k=min(CPUS,len(ts));R=sorted(sum(pool([(d,ts[i::k],None) for i in range(k)]),[]));w,h=(430,538) if len(R)>4 else (640,800);c=min(4,len(R));S=Image.new('RGB',(c*w,-(-len(R)//c)*h))
        for i,(t,b) in enumerate(R):
            m=Image.open(io.BytesIO(b)).resize((w,h));ImageDraw.Draw(m).text((8,8),f'{t}s',fill='black');S.paste(m,(i%c*w,i//c*h))
        S.save(out);return print('wrote',out,'| video length',round(T,2),'s')
    if mode!='video':sys.exit(__doc__)
    N=round(T*FPS);k=min(CPUS,N);t=tempfile.mkdtemp();J=[(d,[f/FPS for f in range(N*i//k,N*(i+1)//k)],f'{t}/p{i}.mp4') for i in range(k)];pool(J)
    open(t+'/l.txt','w').write(''.join(f"file 'p{i}.mp4'\n" for i in range(k)))
    snd=next((os.path.join(d,n) for n in('mix.wav','voice.wav') if os.path.exists(os.path.join(d,n))),None)
    a=['-i',snd,'-map','0:v','-map','1:a','-af',f'apad,atrim=0:{N/FPS}','-c:a','aac','-b:a','160k'] if snd else []
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',t+'/l.txt',*a,'-c:v','copy','-movflags','+faststart',out],check=True);shutil.rmtree(t)
    print('wrote',out,round(N/FPS,2),'s',round(os.path.getsize(out)/1e6,1),'MB','| sound:',os.path.basename(snd) if snd else 'NONE (run tools/sound.py first)')
def jumps(d):
    """a block that changes far more in one frame than in the frames around it"""
    import numpy as np
    from PIL import Image
    p=Page(d);T=p.total();p.close();N=int(T*FPS);k=min(CPUS,N);C=[(d,[f/FPS for f in range(N*i//k,N*(i+1)//k)],None) for i in range(k)];A=[]
    for t,b in sorted(sum(pool(C),[])):A.append(np.asarray(Image.open(io.BytesIO(b)).convert('L').resize((108,136)),float))
    D=[np.abs(b-a).reshape(34,4,27,4).mean((1,3)) for a,b in zip(A,A[1:])];hit=[]
    for i in range(2,len(D)-2):
        n=np.pad(np.maximum.reduce([D[j] for j in(i-2,i-1,i+1,i+2)]),1);n=np.maximum.reduce([n[1+y:35+y,1+x:28+x] for y in(-1,0,1) for x in(-1,0,1)]);x=D[i]-1.35*n
        if x.max()>9:y,q=np.unravel_index(x.argmax(),x.shape);hit.append((round((i+1)/FPS,2),int(x.max()),(int(q*40+20),int(y*40+20))))
    print('second, strength, (x,y):',hit or 'no jumps');print('Blinks, scene cuts and changes of expression also show up here; a hand, foot or shoe should not.')
if __name__=='__main__':main()
