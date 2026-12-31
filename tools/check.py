"""Draws one example frame, to be sure that everything is installed."""
import os,sys,shutil
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
try:
    import render
    p=render.Page(os.path.join(os.path.dirname(render.KIT),'examples','realistic'));b=p.shot(1);p.close()
    assert len(b)>20000 and not p.err
except SystemExit as e:print(e);sys.exit(1)
except Exception as e:print('Not ready yet:',str(e)[:200]);sys.exit(1)
print('READY' if shutil.which('ffmpeg') else 'Drawing works, ffmpeg is missing');sys.exit(0 if shutil.which('ffmpeg') else 1)
