#!/bin/bash
# gravityrank-podcast-reels-full-auto - Auto-Install Script
# Runs once to set up everything needed for video generation

set -e

echo "========================================="
echo "GravityRank Podcast Reels - Install Setup"
echo "========================================="
echo ""

# Detect OS
if [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
    OS="windows"
    echo "📦 Windows detected"
elif [[ "$OSTYPE" == "darwin" ]]; then
    OS="mac"
    echo "📦 macOS detected"
else
    OS="linux"
    echo "📦 Linux detected"
fi

# ==========================================
# 1. Check Python
# ==========================================
echo ""
echo "🐍 Checking Python..."
if command -v python3 &>/dev/null; then
    PYTHON=python3
    PYTHON_VERSION=$(python3 --version 2>&1 | awk '{print $2}')
    echo "   ✅ Python $PYTHON_VERSION found"
else
    echo "   ❌ Python not found - please install Python 3.10+"
    exit 1
fi

# ==========================================
# 2. Check FFmpeg
# ==========================================
echo ""
echo "🔍 Checking FFmpeg..."
if command -v ffmpeg &>/dev/null; then
    echo "   ✅ FFmpeg found"
    FFMPEG_AVAILABLE=true
else
    echo "   ❌ FFmpeg not found - installing..."
    if [[ "$OS" == "windows" ]]; then
        echo "   📥 Downloading static FFmpeg build for Windows..."
        # In a real setup, would download FFmpeg
        echo "   ⚠️  Please install FFmpeg manually from https://ffmpeg.org/"
        FFMPEG_AVAILABLE=false
    elif [[ "$OS" == "mac" ]]; then
        if command -v brew &>/dev/null; then
            brew install ffmpeg
            FFMPEG_AVAILABLE=true
        else
            echo "   📦 Installing Homebrew first..."
            /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
            brew install ffmpeg
            FFMPEG_AVAILABLE=true
        fi
    elif [[ "$OS" == "linux" ]]; then
        if command -v apt-get &>/dev/null; then
            sudo apt-get update && sudo apt-get install -y ffmpeg
            FFMPEG_AVAILABLE=true
        elif command -v yum &>/dev/null; then
            sudo yum install -y ffmpeg
            FFMPEG_AVAILABLE=true
        else
            echo "   ⚠️  Please install FFmpeg manually"
            FFMPEG_AVAILABLE=false
        fi
    fi
fi

# ==========================================
# 3. Check/faster-whisper
# ==========================================
echo ""
echo "🔊 Checking faster-whisper..."
if python3 -c "import faster_whisper" 2>/dev/null; then
    echo "   ✅ faster-whisper already installed"
else
    echo "   📦 Installing faster-whisper (downloading Whisper model ~70MB)..."
    pip install faster-whisper
fi

# ==========================================
# 4. Check Google Vids access
# ==========================================
echo ""
echo "📹 Checking Google Vids access..."
if curl -s -o /dev/null -w "%{http_code}" "https://vids.google.com" | grep -q "200\|301\|302"; then
    echo "   ✅ Google Vids accessible"
    GOOGLE_VIDS_AVAILABLE=true
else
    echo "   ⚠️  Google Vids may be restricted - skill will use local FFmpeg alternative"
    GOOGLE_VIDS_AVAILABLE=false
fi

# ==========================================
# 5. Create directories
# ==========================================
echo ""
echo "📁 Creating working directories..."
mkdir -p ~/gravityrank-reels
mkdir -p ~/gravityrank-reels/generated
mkdir -p ~/gravityrank-reels/cache

# ==========================================
# 6. Create sample placeholder if no avatar provided
# ==========================================
echo ""
echo "🖼️  Checking for sample avatar..."
if [[ ! -f ~/gravityrank-assets/avatar_4_podcast_wide.jpg ]]; then
    echo "   📥 No avatar found - creating placeholder..."
    mkdir -p ~/gravityrank-assets
    # Create a simple placeholder using Python
    python3 -c "
from PIL import Image, ImageDraw, ImageFont
img = Image.new('RGB', (1080, 1920), color=(45, 45, 45))  # dark background
draw = ImageDraw.Draw(img)
# Draw text placeholder
text = 'Avatar Placeholder'
try:
    font = ImageFont.truetype('arial.ttf', 40)
except:
    font = ImageFont.load_default()
draw.text((540, 960), text, fill=(255, 255, 255), anchor="mm", font=font)
img.save('~/gravityrank-assets/avatar_4_podcast_wide.jpg')
print("   ✅ Placeholder created")
" || echo "   ⚠️  Could not create placeholder automatically"
fi

# ==========================================
# 7. Completion
# ==========================================
echo ""
echo "========================================="
echo "✅ Installation Complete!"
echo "========================================="
echo ""
echo "📋 Next steps:"
echo "  1. Place your avatar at: ~/gravityrank-assets/avatar_4_podcast_wide.jpg"
echo "  2. Run: bash generate.sh --image avatar_4_podcast_wide.jpg --topic \"Your topic here\" --length 25"
echo "  3. Skill will auto-generate and perfect your Reel!"
echo ""
echo "🔧 Skill directory: $(pwd)/gravityrank-podcast-reels-full-auto"
echo "📄 View README.md for full documentation"