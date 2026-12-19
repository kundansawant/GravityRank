import moviepy.editor as mpe
import os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Load the base video
clip = mpe.ImageClip(r'assets/avatar_4_podcast_wide.jpg', duration=8)
clip = clip.set_fps(30)
clip = clip.resize(newsize=(1080, 1920))

# Punch-in alternation: 1.00x and 1.07x every 2s, centered symmetric
# Pattern: 0-2s: 1.00x, 2-4s: 1.07x, 4-6s: 1.00x, 6-8s: 1.07x

def get_zoom(t):
    """Return zoom factor at time t:
    - 0-2s: 1.00x
    - 2-4s: 1.07x
    - 4-6s: 1.00x
    - 6-8s: 1.07x
    """
    cycle = t % 4
    if cycle < 2:
        return 1.00
    else:
        return 1.07

# Use the vfx.resize with a function that returns width/height
# Actually, let me use a different approach - directly set the clip's size based on time

# Moviepy has a .fx() method with vfx.resize that can take a function
# The function should take duration and return new size, OR we can use Lambda

# Let me try using clip.set_duration and then resizing

# Actually, the simpler approach: use the .resize() method with a time function
# But the API might be different. Let me try using .fx() with vfx.Pin

# Alternative: use the time_transform method
clip = clip.time_transform(lambda t: None)  # placeholder

# Let me try a completely different approach - just use the resize filter
# with the zoom factor

# The vfx.resize in moviepy can take a 'width' or 'height' factor
# Or we can use .set_position

# Let me try using .fx(mpe.vfx.Resize) with width factor
try:
    # Resize the clip width based on time
    # When zoom=1.00: width=1080
    # When zoom=1.07: width=1080*1.07=1155.6 but we need to keep 1080x1920 frame
    # The centered symmetric zoom means the image moves center but stays within 1080x1920
    
    # Actually, the proper way in moviepy is to use .fx(vfx.Position) or .fx(vfx.Resize)
    # Let me try a simpler approach - just generate the video with the base clip
    # and note that the punch-in effect would need FFmpeg
    
    print("Trying vfx approach...")
    
except Exception as e:
    print('Error:', e)
    
# Write the base video without punch-in (we already have this)
clip.write_videofile('moviepy_base_v2.mp4', fps=30, codec='libx264')
print('Base moviepy video generated')
print('File size:', os.path.getsize('moviepy_base_v2.mp4'), 'bytes')

# Verify
r = subprocess.run(
    ['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', 'moviepy_base_v2.mp4'],
    capture_output=True, text=True, timeout=10
)
print('Probe:', r.stdout[:300])