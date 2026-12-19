import subprocess
import os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Test: Generate cropped video
cmd = ['ffmpeg', '-y', '-i', 'test_video_input.mp4', '-vf', 'crop=iw:ih-0.09*ih:0:0.09*ih', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', 'cropped_video.mp4']
result = subprocess.run(cmd, capture_output=True, timeout=120)
print('Return code:', result.returncode)
print('File exists:', result.returncode == 0 and os.path.exists('cropped_video.mp4'))
if result.stderr:
    print('Stderr:', result.stderr.decode()[:300] if result.stderr else 'none')