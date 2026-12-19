import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Test zoom filter with time-based expression
r = subprocess.run(
    ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4',
     '-vf', 'zoom=z=\'1+0.07*t\'',
     '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8',
     'test_zoom_expr.mp4'],
    capture_output=True, timeout=120
)
print('RC:', r.returncode)
if r.returncode == 0 and os.path.exists('test_zoom_expr.mp4'):
    print('Output exists, size:', os.path.getsize('test_zoom_expr.mp3') if os.path.exists('test_zoom_expr.mp3') else 'N/A')
    # Verify
    r2 = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', 'test_zoom_expr.mp4'],
        capture_output=True, text=True, timeout=10
    )
    print('Probe:', r2.stdout[:300])
else:
    print('Stderr:', r.stderr.decode()[:300] if r.stderr else 'none')