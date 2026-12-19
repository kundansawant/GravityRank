import moviepy.editor as mpe
import subprocess
import os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Simple approach: generate base video, then try to add punch-in via FFmpeg filter after
# First, create the base video

clip = mpe.ImageClip(r'assets/avatar_4_podcast_wide.jpg', duration=8)
clip = clip.set_fps(30)
clip = clip.resize(newsize=(1080, 1920))

# Write base video
clip.write_videofile('base_simple.mp4', fps=30, codec='libx264')
print('Base video generated')

# Verify
r = subprocess.run(
    ['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', 'base_simple.mp4'],
    capture_output=True, text=True, timeout=10
)
print('Probe:', r.stdout[:300])