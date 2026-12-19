import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Test: drawtext with enable using single quotes around the expression
cmd = ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4',
       '-vf', 'crop=iw:ih-0.09*ih:0:0.09*ih,drawtext=text=\'AI search is changing how founders find customers\':fontsize=32:fontcolor=white:boxcolor=black@0.8:box=1:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=50:enable=\'between(t,0,3.5)\'',
       '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', 'test_enable4.mp4']
result = subprocess.run(cmd, capture_output=True, timeout=120)
print('RC:', result.returncode)
if result.returncode == 0 and os.path.exists('test_enable4.mp4'):
    print('Output exists, size:', os.path.getsize('test_enable4.mp4'), 'bytes')
    result2 = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', 'test_enable4.mp4'], capture_output=True, text=True, timeout=10)
    print('Probe:', result2.stdout[:300])
else:
    print('Stderr:', result.stderr.decode()[:300] if result.stderr else 'none')