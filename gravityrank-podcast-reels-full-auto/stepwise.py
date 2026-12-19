import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Step 1: Apply crop + hook box (we know this works from earlier)
crop_filter = 'crop=iw:ih-0.09*ih:0:0.09*ih'
hook_drawtext = "drawtext=text='AI search is changing how founders find customers':fontsize=32:fontcolor=white:boxcolor=black@0.8:box=1:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=50:enable='between(t,0,3.5)'"

step1_filter = crop_filter + ',' + hook_drawtext
step1_output = 'step1_crop_hookbox.mp4'

cmd1 = ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4', '-vf', step1_filter, '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', step1_output]
result1 = subprocess.run(cmd1, capture_output=True, timeout=120)

print('Step 1 (crop + hookbox) RC:', result1.returncode)
if result1.returncode == 0 and os.path.exists(step1_output):
    print('Step 1 output generated, size:', os.path.getsize(step1_output), 'bytes')
    # Verify
    result1v = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', step1_output], capture_output=True, text=True, timeout=10)
    print('Step 1 probe:', result1v.stdout[:300])
else:
    print('Step 1 stderr:', result1.stderr.decode()[:300] if result1.stderr else 'none')

# Step 2: Apply punch-in to the step1 output
# Simpler punch-in: just use zoom filter without enable parameter for now
step2_filter = 'zoom=z=1:x=(iw-1080)/2:y=(ih-1920)/2'  # identity zoom for testing
step2_output = 'step2_with_punchin.mp4'

# Actually, let me try the punch-in on the original video, then combine
# Or, let me try the punch-in on the step1 output

# Let me try a simpler approach - just the zoom filter for punch-in
# The punch-in alternates between 1.00x and 1.07x every 2s
# Let me try the full filter chain but with the punch-in part simplified

step2_filter = crop_filter + ',' + hook_drawtext + ',zoom=z=if(lt(t,2.0),1.00,1):x=(iw-1080)/2:y=(ih-1920)/2'
step2_output = 'step2_test.mp4'

cmd2 = ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4', '-vf', step2_filter, '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', step2_output]
result2 = subprocess.run(cmd2, capture_output=True, timeout=120)

print('Step 2 RC:', result2.returncode)
if result2.returncode == 0 and os.path.exists(step2_output):
    print('Step 2 output generated, size:', os.path.getsize(step2_output), 'bytes')
    result2v = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', step2_output], capture_output=True, text=True, timeout=10)
    print('Step 2 probe:', result2v.stdout[:300])
else:
    print('Step 2 stderr:', result2.stderr.decode()[:300] if result2.stderr else 'none')