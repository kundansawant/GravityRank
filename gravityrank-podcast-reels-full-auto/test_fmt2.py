import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Test: format filter with full paths
input_file = r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto\demo_moviepy.mp4'
output_file = r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto\test_format2.mp4'

r = subprocess.run(['ffmpeg', '-y', '-i', input_file, '-vf', 'format=pix_fmt=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', output_file], capture_output=True, timeout=120)
print('RC:', r.returncode)
print('Exists:', r.returncode == 0 and os.path.exists(output_file))
if r.returncode == 0:
    r2 = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', output_file], capture_output=True, text=True, timeout=10)
    print('Probe:', r2.stdout[:300])