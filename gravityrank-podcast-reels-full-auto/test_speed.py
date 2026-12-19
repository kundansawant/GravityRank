import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Test setpts filter (changes playback speed)
r = subprocess.run(
    ['ffmpeg', '-y', '-i', 'moviepy_final_base.mp4',
     '-vf', 'setpts=PTS/2',
     '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '4',
     'test_speed.mp4'],
    capture_output=True, timeout=120
)
print('RC:', r.returncode)
if r.returncode == 0 and os.path.exists('test_speed.mp4'):
    print('Output exists, size:', os.path.getsize('test_speed.mp4'), 'bytes')
    r2 = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', 'test_speed.mp4'],
        capture_output=True, text=True, timeout=10
    )
    print('Probe:', r2.stdout[:300])
else:
    print('Stderr:', r.stderr.decode()[:300] if r.stderr else 'none')