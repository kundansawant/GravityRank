import subprocess
import os
import json

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Check cropped video properties
cmd = ['ffprobe', '-v', 'quiet', '-print_format', 'json', '-show_format', 'cropped_video.mp4']
result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
print('Return code:', result.returncode)
if result.returncode == 0:
    data = json.loads(result.stdout)
    print('Format:', data.get('format', {}).get('duration'), 'seconds')
    # Show streams
    if 'streams' in data:
        for stream in data['streams']:
            print(f"Stream: {stream.get('codec_type', '?')}, {stream.get('codec_name', '?')}, {stream.get('width', '?')}x{stream.get('height', '?')}")
else:
    print('Stderr:', result.stderr[:200])