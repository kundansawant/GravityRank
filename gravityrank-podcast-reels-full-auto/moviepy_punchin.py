import moviepy.editor as mpe
import os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Load the base video
clip = mpe.ImageClip(r'assets/avatar_4_podcast_wide.jpg', duration=8)
clip = clip.set_fps(30)
clip = clip.resize(newsize=(1080, 1920))

# Try to add a punch-in effect using moviepy's resize/position
# Punch-in: start at 1.0x, zoom to 1.07x every 2s

# Moviepy doesn't have a built-in zoom filter that's easy to use with time mapping
# Let me try using vfx.Durations or vfx.Zoom

from moviepy.editor import vfx

# Try zoom effect
try:
    # Zoom in and out periodically
    def zoom_in_out(t):
        cycle = t % 4  # 4-second cycles
        if cycle < 2:
            # Zoom in from 1.0 to 1.07
            factor = 1.0 + 0.07 * (cycle / 2)
        else:
            # Zoom out from 1.07 to 1.0
            factor = 1.07 - 0.07 * ((cycle - 2) / 2)
        return factor
    
    # Use the fx method
    clip = clip.fx(vfx.resize, lambda t: zoom_in_out(t))
    
    # Write the video
    clip.write_videofile('moviepy_zoom.mp4', fps=30, codec='libx264')
    print('MoviePy zoom video generated')
    print('File size:', os.path.getsize('moviepy_zoom.mp4'), 'bytes')
except Exception as e:
    print('Error with moviepy zoom:', e)
    # Try a simpler approach - just use the base clip
    clip.write_videofile('moviepy_base.mp4', fps=30, codec='libx264')
    print('Base moviepy video generated')
    print('File size:', os.path.getsize('moviepy_base.mp4'), 'bytes')