import subprocess, os, glob

os.chdir(r'C:\Users\admin\Documents\Timepass\GravityRank\gravityrank-podcast-reels-full-auto')

# Find a TTF font
ttf_files = glob.glob('C:/Windows/Fonts/*.ttf')
font_path = ttf_files[0] if ttf_files else None

hook_text = 'AI search is changing how founders find customers'

drawtext = ''
if font_path:
    drawtext = "drawtext=fontfile='" + font_path + "':text='" + hook_text + "':fontsize=32:fontcolor=white:boxcolor=black@0.8:box=1:shadowcolor=black:shadowx=2:shadowy=2:x=(w-text_w)/2:y=50:enable=between(t,0,3.5)"
else:
    drawtext = ''

print('Font path:', font_path)
print('Drawtext filter:', drawtext)
print()

# Apply crop + drawtext filters to demo_moviepy.mp4
input_file = r'demo_moviepy.mp4'
output_file = r'with_hookbox.mp4'

complex_filter = 'crop=iw:ih-0.09*ih:0:0.09*ih,' + drawtext if drawtext else 'crop=iw:ih-0.09*ih:0:0.09*ih'

cmd = ['ffmpeg', '-y', '-i', input_file, '-vf', complex_filter, '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-t', '8', output_file]
result = subprocess.run(cmd, capture_output=True, timeout=120)

print('Return code:', result.returncode)
if result.returncode == 0 and os.path.exists(output_file):
    print('Output file size:', os.path.getsize(output_file), 'bytes')
    # Verify output
    result2 = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration', '-show_entries', 'format=duration', '-of', 'default', output_file], capture_output=True, text=True, timeout=10)
    print('Output probe:', result2.stdout[:300])
else:
    print('Error:', result.stderr.decode()[:300] if result.stderr else 'none')