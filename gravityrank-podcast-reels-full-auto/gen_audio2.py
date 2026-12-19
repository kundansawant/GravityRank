import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Try generating audio using ffmpeg with the test_silence.raw file from earlier
# The raw file was created successfully before (1411200 bytes)

# Method: Use ffmpeg with an image as input to generate audio (trick)
# Or use Python to generate raw PCM and convert

# Let me try the exact approach that worked earlier with raw PCM
import struct
sample_rate = 44100
duration = 8  # seconds
num_channels = 2
n_frames = sample_rate * duration * num_channels

# Write raw 16-bit PCM silence data - fixed format
with open('silence_final.raw', 'wb') as f:
    for i in range(n_frames):
        f.write(struct.pack('<h', 0))

print('Raw file size:', os.path.getsize('silence_final.raw'), 'bytes')

# Convert raw PCM to MP3 using ffmpeg
cmd = ['ffmpeg', '-y', '-f', 's16le', '-ar', str(sample_rate), '-ac', str(num_channels), '-i', 'silence_final.raw', '-c:a', 'aac', '-b:a', '64k', 'audio_silence.mp3']
result = subprocess.run(cmd, capture_output=True, timeout=30)
print('Raw to MP3 RC:', result.returncode)
if result.returncode == 0 and os.path.exists('audio_silence.mp3'):
    print('Audio generated, size:', os.path.getsize('audio_silence.mp3'), 'bytes')
else:
    print('Stderr:', result.stderr.decode()[:200] if result.stderr else 'none')