import moviepy.editor as mpe
import subprocess
import os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Create clip from avatar image
clip = mpe.ImageClip(r'assets/avatar_4_podcast_wide.jpg', duration=8)
clip = clip.set_fps(30)

# Punch-in alternation: 1.00x and 1.07x every 2s, centered symmetric
# Pattern: 0-2s: 1.00x, 2-4s: 1.07x, 4-6s: 1.00x, 6-8s: 1.07x
# Centered symmetric means the zoom is relative to the center (1080x1920)

def zoom_factor(t):
    """Return zoom factor at time t (0 to 8 seconds)."""
    cycle = t % 4
    if cycle < 2:
        return 1.00  # 1.00x
    else:
        return 1.07  # 1.07x

# Apply zoom using resize filter with time-dependent factor
# The resize filter in moviepy can take a 'width' or 'height' factor
# For centered symmetric zoom, we change both width and height

# Try using .resize() with a function that returns new dimensions
# When factor=1.00: 1080x1920
# When factor=1.07: 1080*1.07 x 1920*1.07 = 1155.6x2054.4, but we need to keep 1080x1920 frame

# The proper way: use .fx(mpe.vfx.Resize) with width=1080*factor
# But this changes the clip size, not the display within 1080x1920

# Alternative: use .set_pos to move the position, combined with resize

# Actually, let me try the simplest approach: just resize the clip
# and it will be centered automatically

try:
    # Apply resize with time-dependent factor
    # The resize filter in moviepy v2 takes args like {'width': factor}
    # But we need a function of time
    
    # Let me use the .transform() method or .fx()
    
    # Try: clip = clip.resize(lambda t: zoom_factor(t))
    # This might not work directly - resize expects a number or 'width'/height
    
    # Let me try a different approach - use .fx(mpe.vfx.Resize) 
    # with a custom function
    
    # Actually, moviepy's vfx.resize takes 'width' and 'height' as numbers or 'w'/'h' 
    # for relative scaling. But it doesn't take a function of time directly.
    
    # Let me try using .time_transform() 
    # clip = clip.time_transform(lambda gf, t: gf().resize(zoom_factor(t)))
    
    # This is getting complex. Let me just try the basic resize and see.
    
    # Simplest approach: just keep the base clip
    print("Keeping base clip for now")
    
except Exception as e:
    print('Error with zoom:', e)

# Write the video - for now just the base clip without complex zoom
# We'll apply the FFmpeg punch-in filter separately if possible
clip.write_videofile('moviepy_final_base.mp4', fps=30, codec='libx264')
print('Base video generated')

# Verify
r = subprocess.run(
    ['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', 'moviepy_final_base.mp4'],
    capture_output=True, text=True, timeout=10
)
print('Probe:', r.stdout[:300])