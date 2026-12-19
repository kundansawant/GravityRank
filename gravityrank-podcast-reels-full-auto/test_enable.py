import subprocess, os

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Test 1: drawtext without enable parameter
cmd1 = ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4',
        '-vf', 'crop=iw:ih-0.09*ih:0:0.09*ih,drawtext=text=\'AI search is changing how founders find customers\':fontsize=32:fontcolor=white:boxcolor=black@0.8:box=1:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=50',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', 'test_no_enable.mp4']
result1 = subprocess.run(cmd1, capture_output=True, timeout=120)
print('Test 1 (no enable) RC:', result1.returncode)
print('Test 1 output exists:', result1.returncode == 0 and os.path.exists('test_no_enable.mp4'))

# Test 2: drawtext with enable parameter
cmd2 = ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4',
        '-vf', 'crop=iw:ih-0.09*ih:0:0.09*ih,drawtext=text=\'AI search is changing how founders find customers\':fontsize=32:fontcolor=white:boxcolor=black@0.8:box=1:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=50:enable=between(t,0,3.5)',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', 'test_with_enable.mp4']
result2 = subprocess.run(cmd2, capture_output=True, timeout=120)
print('Test 2 (with enable) RC:', result2.returncode)
if result2.returncode != 0:
    print('Test 2 stderr:', result2.stderr.decode()[:300] if result2.stderr else 'none')
print('Test 2 output exists:', result2.returncode == 0 and os.path.exists('test_with_enable.mp4'))

# Test 3: Check if the between function works in a different way
# Maybe use a string without the function call
cmd3 = ['ffmpeg', '-y', '-i', 'demo_moviepy.mp4',
        '-vf', 'crop=iw:ih-0.09*ih:0:0.09*ih,drawtext=text=\'AI search is changing how founders find customers\':fontsize=32:fontcolor=white:boxcolor=black@0.8:box=1:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=50:enable=\\'t\\'>=0 \':enable=\\'t\\'<=3.5',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', 'test_expr.mp4']
# Actually this won't work, let me just test with a simpler enable syntax