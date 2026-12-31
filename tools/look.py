#!/usr/bin/env python3
"""look.py VIDEO DIR   Pictures out of the video, to see who is in it and what happens.
DIR/look/sheet_NN.jpg  small frames every half second, with the time written on each
DIR/look/big_NN.jpg    8 large frames, for faces, hair and clothes"""
import sys,os,json,subprocess,glob
from PIL import Image,ImageDraw
v,d=sys.argv[1],os.path.join(sys.argv[2],'look');os.makedirs(d,exist_ok=True)
i=json.loads(subprocess.run(['ffprobe','-v','error','-show_format','-show_streams','-of','json',v],capture_output=True,text=True,check=True).stdout)
T=float(i['format']['duration']);A=any(s['codec_type']=='audio' for s in i['streams'])
step=.5 if T<=60 else T/120
for f in glob.glob(d+'/*'):os.remove(f)
subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f'fps=1/{step}:start_time=0,scale=300:300:force_original_aspect_ratio=decrease',d+'/f%04d.jpg'],check=True)
F=sorted(glob.glob(d+'/f*.jpg'));w,h=Image.open(F[0]).size
for n in range(0,len(F),20):
    S=Image.new('RGB',(5*w,-(-len(F[n:n+20])//5)*h))
    for k,f in enumerate(F[n:n+20]):
        m=Image.open(f);q=ImageDraw.Draw(m);q.rectangle((0,0,58,16),fill='black');q.text((4,3),f'{(n+k)*step:.1f}s',fill='white');S.paste(m,(k%5*w,k//5*h))
    S.save(f'{d}/sheet_{n//20:02d}.jpg',quality=88)
for f in F:os.remove(f)
for k in range(8):
    t=(k+.5)*T/8;subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.2f}','-i',v,'-frames:v','1','-vf','scale=1100:1100:force_original_aspect_ratio=decrease',f'{d}/big_{k}_{t:.1f}s.jpg'],check=True)
print(f'length {T:.1f}s, sound: {"yes" if A else "NO"}');print('\n'.join(sorted(glob.glob(d+'/*'))))
