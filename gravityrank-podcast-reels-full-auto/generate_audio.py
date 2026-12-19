import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Try different audio generation methods

# Method 1: Using sine filter
cmd1 = ['ffmpeg', '-y', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=8', '-c:a', 'aac', '-b:a', '64k', 'audio_sine.mp3']
result1 = subprocess.run(cmd1, capture_output=True, timeout=30)
print('Method 1 (sine) RC:', result1.returncode)
print('Method 1 output exists:', result1.returncode == 0 and os.path.exists('audio_sine.mp3'))

# Method 2: Using anullsrc
cmd2 = ['ffmpeg', '-y', '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-t', '8', '-c:a', 'aac', '-b:a', '64k', 'audio_anullsrc.mp3']
result2 = subprocess.run(cmd2, capture_output=True, timeout=30)
print('Method 2 (anullsrc) RC:', result2.returncode)
print('Method 2 output exists:', result2.returncode == 0 and os.path.exists('audio_anullsrc.mp3'))

# Method 3: Using file source (if we have a WAV)
# Method 4: Using the working approach from earlier - raw PCM
import struct
sample_rate = 44100
duration = 8
num_channels = 2
n_frames = sample_rate * duration * num_channels
silence_data = struct.pack('<' + str(n_frames) + 'h', *[0] * n_frames)
with open('test_silence2.raw', 'wb') as f:
    f.write(silence_data)
cmd3 = ['ffmpeg', '-y', '-f', 's16le', '-ar', str(sample_rate), '-ac', num_channels, '-i', 'test_silence2.raw', '-c:a', 'aac', '-b:a', '64k', 'audio_raw.mp3']
result3 = subprocess.run(cmd3, capture_output=True, timeout=30)
print('Method 3 (raw) RC:', result3.returncode)
print('Method 3 output exists:', result3.returncode == 0 and os.path.exists('audio_raw.mp3'))