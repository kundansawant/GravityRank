import os
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw, ImageFont

ASSET_DIR = "reddit_marketing_assets"
DEST_ARTIFACT = r"C:\Users\admin\.gemini\antigravity\brain\9b107242-01fa-4e22-aa27-7f3c9943176d"

def enhance_and_frame(image_path, output_name, title_text="GRAVITYRANK — LIVE AUDIT: notion.com"):
    # 1. Load original
    orig = Image.open(image_path).convert("RGBA")
    
    # Slight contrast & sharpness enhancement on the UI itself
    enh_c = ImageEnhance.Contrast(orig)
    orig = enh_c.enhance(1.04)
    enh_s = ImageEnhance.Sharpness(orig)
    orig = enh_s.enhance(1.25)
    
    # 2x High-Quality Resample for crisp retina rendering
    scale = 1.5
    w_new = int(orig.width * scale)
    h_new = int(orig.height * scale)
    orig_scaled = orig.resize((w_new, h_new), Image.Resampling.LANCZOS)
    
    # Canvas dimensions
    pad_x = 70
    pad_y = 60
    header_h = 44
    canvas_w = w_new + pad_x * 2
    canvas_h = h_new + pad_y * 2 + header_h
    
    # Create modern dark studio background canvas (#0B0F19)
    canvas = Image.new("RGBA", (canvas_w, canvas_h), (11, 15, 25, 255))
    draw = ImageDraw.Draw(canvas)
    
    # Window coordinates
    wx1 = pad_x
    wy1 = pad_y
    wx2 = canvas_w - pad_x
    wy2 = canvas_h - pad_y
    
    # Subtle Outer Glow / Shadow simulation
    for i in range(12, 0, -2):
        alpha = int((13 - i) * 3)
        draw.rounded_rectangle(
            [wx1 - i, wy1 - i, wx2 + i, wy2 + i],
            radius=16 + i,
            fill=(0, 0, 0, 0),
            outline=(0, 0, 0, alpha),
            width=2
        )
        
    # Draw Window Frame
    draw.rounded_rectangle([wx1, wy1, wx2, wy2], radius=14, fill=(248, 250, 252, 255), outline=(51, 65, 85, 255), width=2)
    
    # Browser Header Bar (#1E293B)
    draw.rounded_rectangle([wx1, wy1, wx2, wy1 + header_h + 10], radius=14, fill=(15, 23, 42, 255))
    draw.rectangle([wx1, wy1 + header_h, wx2, wy1 + header_h + 10], fill=(15, 23, 42, 255))
    draw.line([wx1, wy1 + header_h + 10, wx2, wy1 + header_h + 10], fill=(51, 65, 85, 255), width=1)
    
    # Window traffic lights
    dot_y = wy1 + 22
    draw.ellipse([wx1 + 22, dot_y - 6, wx1 + 34, dot_y + 6], fill=(239, 68, 68, 255))   # Red
    draw.ellipse([wx1 + 42, dot_y - 6, wx1 + 54, dot_y + 6], fill=(245, 158, 11, 255))  # Yellow
    draw.ellipse([wx1 + 62, dot_y - 6, wx1 + 74, dot_y + 6], fill=(16, 185, 129, 255))  # Green
    
    # Header Title
    try:
        font_hdr = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 15)
        font_url = ImageFont.truetype(r"C:\Windows\Fonts\consola.ttf", 13)
    except:
        font_hdr = ImageFont.load_default()
        font_url = ImageFont.load_default()
        
    draw.text((wx1 + 95, wy1 + 14), title_text, font=font_hdr, fill=(226, 232, 240, 255))
    
    # URL pill
    draw.rounded_rectangle([wx2 - 280, wy1 + 10, wx2 - 20, wy1 + 36], radius=6, fill=(30, 41, 59, 255), outline=(51, 65, 85, 255), width=1)
    draw.text((wx2 - 265, wy1 + 15), "🔒 https://gravityrank.io/audit", font=font_url, fill=(148, 163, 184, 255))
    
    # Paste actual app screenshot inside the window frame
    canvas.paste(orig_scaled, (wx1, wy1 + header_h + 11), orig_scaled)
    
    # Save output
    out_path = os.path.join(ASSET_DIR, output_name)
    canvas.convert("RGB").save(out_path, quality=95)
    print(f"Saved: {out_path} ({canvas.width}x{canvas.height})")
    
    # Also save to artifact directory
    art_path = os.path.join(DEST_ARTIFACT, output_name)
    canvas.convert("RGB").save(art_path, quality=95)
    print(f"Copied to artifact: {art_path}")


if __name__ == "__main__":
    enhance_and_frame(
        os.path.join(ASSET_DIR, "real_notion_audit_part1.png"), 
        "notion_audit_slide1_clean.png",
        "GRAVITYRANK — AI READINESS & SCORE CHECK: notion.com"
    )
    enhance_and_frame(
        os.path.join(ASSET_DIR, "real_notion_audit_part2.png"), 
        "notion_audit_slide2_clean.png",
        "GRAVITYRANK — GEO, RAG CHUNKING & SENTIMENT: notion.com"
    )
    print("Done enhancing screenshots!")

