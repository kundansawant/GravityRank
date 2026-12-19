import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Test various punch-in filter approaches

# Approach 1: Simple fixed zoom (no time variation)
f1 = 'crop=iw:ih-0.09*ih:0:0.09*ih,drawtext=text=AI\ search\ is\ changing\ how\ founders\ find\ customers:fontsize=32:fontcolor=white:boxcolor=black@0.8:box=1:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=50:enable=\'between(t,0,3.5)\''
cmd1 = ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4', '-vf', f1, '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', 'test1.mp4']
r1 = subprocess.run(cmd1, capture_output=True, timeout=120)
print('Approach 1 (simple drawtext) RC:', r1.returncode)

# Approach 2: Zoom filter with time-based expression
# Try just the zoom part without the complex if() expression
f2 = 'crop=iw:ih-0.09*ih:0:0.09*ih,drawtext=text=\'AI search is changing how founders find customers\':fontsize=32:fontcolor=white:boxcolor=black@0.8:box=1:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=50:enable=\'between(t,0,3.5)\',zoom=z=1.01'
cmd2 = ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4', '-vf', f2, '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', 'test2.mp4']
r2 = subprocess.run(cmd2, capture_output=True, timeout=120)
print('Approach 2 (simple zoom) RC:', r2.returncode)
if r2.returncode == 0 and os.path.exists('test2.mp4'):
    print('Approach 2 output exists')

# Approach 3: Use the fps filter to create the punch-in effect
# Or use the select filter

# Approach 4: Try the zoom filter with a different syntax
f3 = 'crop=iw:ih-0.09*ih:0:0.09*ih,drawtext=text=\'AI search is changing how founders find customers\':fontsize=32:fontcolor=white:boxcolor=black@0.8:box=1:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=50:enable=\'between(t,0,3.5)\',zoom=zoom=\'1.01\''
cmd3 = ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4', '-vf', f3, '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', 'test3.mp4']
r3 = subprocess.run(cmd3, capture_output=True, timeout=120)
print('Approach 3 (zoom filter) RC:', r3.returncode)
if r3.returncode == 0 and os.path.exists('test3.mp4'):
    print('Approach 3 output exists')

# Check what outputs we have
for f in ['test1.mp4', 'test2.mp4', 'test3.mp4']:
    if os.path.exists(f):
        print(f'{f}: {os.path.getsize(f)} bytes')
        # Probe
        r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', f], capture_output=True, text=True, timeout=10)
        print(f'  Probe: {r.stdout[:200]}')