import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Test: format filter
r = subprocess.run(['ffmpeg', '-y', '-i', 'demo_moviepy.mp4', '-vf', 'format=pix_fmt=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', 'test_format.mp4'], capture_output=True, timeout=120)
print('RC:', r.returncode)
print('Exists:', r.returncode == 0 and os.path.exists('test_format.mp4'))
if r.returncode == 0:
    r2 = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', 'test_format.mp4'], capture_output=True, text=True, timeout=10)
    print('Probe:', r2.stdout[:300])