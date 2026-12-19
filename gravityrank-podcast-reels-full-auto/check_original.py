import subprocess
import os
import json

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Check original video properties
cmd = ['ffprobe', '-v', 'quiet', '-print_format', 'json', '-show_format', 'test_video_input.mp4']
result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
print('Return code:', result.returncode)
if result.returncode == 0:
    data = json.loads(result.stdout)
    print('Duration:', data['format']['duration'], 'seconds')
    print('Width x Height:', data['streams'][0]['width'], 'x', data['streams'][0]['height'])
    print('Codec:', data['streams'][0]['codec_name'])
else:
    print('Stderr:', result.stderr[:200])