import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Try using testsrc video filter which also generates audio
cmd = ['ffmpeg', '-y', '-f', 'lavfi', '-i', 'tests=duration=8:size=1080x1920:rate=30', '-t', '8', '-c:a', 'aac', '-b:a', '64k', 'audio_testsrc.mp3']
result = subprocess.run(cmd, capture_output=True, timeout=30)
print('testsrc RC:', result.returncode)
if result.returncode == 0 and os.path.exists('audio_testsrc.mp3'):
    print('Audio generated, size:', os.path.getsize('audio_testsrc.mp3'), 'bytes')
else:
    print('Stderr:', result.stderr.decode()[:200] if result.stderr else 'none')