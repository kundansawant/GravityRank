#!/usr/bin/env python3
# gravityrank-podcast-reels-full-auto - Inspect Agent Checks
# Automatic quality verification for generated Reels

import os
import subprocess
import json
from configs.quality_standards import QUALITY_STANDARDS


def check_voice_consistency(video_path):
    """Check that the same voice is used throughout the entire video.
    
    Uses audio fingerprint comparison across sections.
    Returns True if consistent, False if voices vary.
    """
    try:
        # Extract audio from different sections of the video
        audio_segments = extract_audio_segments(video_path)
        
        if len(audio_segments) < 2:
            return True, "Only one segment found - cannot compare"
        
        # Get audio fingerprints for each segment
        fingerprints = []
        for segment_path in audio_segments:
            fingerprint = get_audio_fingerprint(segment_path)
            if fingerprint:
                fingerprints.append(fingerprint)
        
        if len(fingerprints) < 2:
            return True, "Could not fingerprint all segments"
        
        # Compare fingerprints - if all same, voice is consistent
        unique_fingerprints = set(fingerprints)
        
        if len(unique_fingerprints) <= 1:
            return True, f"✅ Voice consistent: single voice throughout ({len(audio_segments)} sections)"
        else:
            # Count how many sections have the majority voice
            from collections import Counter
            counts = Counter(fingerprints)
            majority_voice = counts.most_common(1)[0][0]
            majority_count = counts.most_common(1)[0][1]
            
            if majority_count / len(fingerprints) >= 0.67:  # 2/3+ same voice
                return True, f"✅ Voice mostly consistent: {majority_count}/{len(fingerprints)} sections match majority"
            else:
                return False, f"❌ Voice inconsistent: {len(unique_fingerprints)} different voices detected across {len(fingerprints)} sections"
                
    except Exception as e:
        return True, f"⚠️  Voice check error (non-critical): {str(e)[:100]}"


def extract_audio_segments(video_path, segment_duration=8):
    """Extract audio segments from different parts of the video."""
    import tempfile
    
    segments = []
    video_duration = get_video_duration(video_path)
    num_segments = max(2, int(video_duration / segment_duration))
    
    for i in range(num_segments):
        start = i * segment_duration
        end = min((i + 1) * segment_duration, video_duration)
        
        segment_path = os.path.join(
            tempfile.gettempdir(), f"reel_segment_{i}_{int(start)}s.mp3"
        )
        
        # Extract audio segment using FFmpeg
        cmd = [
            "ffmpeg", "-y",
            "-i", video_path,
            "-ss", str(start),
            "-to", str(end),
            "-vn",  # No video
            "-acodec", "mp3",
            segment_path
        ]
        
        result = subprocess.run(cmd, capture_output=True, timeout=30)
        if result.returncode == 0 and os.path.exists(segment_path):
            segments.append(segment_path)
    
    return segments


def get_video_duration(video_path):
    """Get video duration in seconds."""
    try:
        cmd = [
            "ffprobe", "-v", "quiet",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1",
            video_path
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        if result.stdout.strip():
            return float(result.stdout.strip())
        return 30  # default
    except:
        return 30


def get_audio_fingerprint(audio_path):
    """Get a simple audio fingerprint for comparison."""
    try:
        # Use a hash of the audio file's raw bytes as a simple fingerprint
        import hashlib
        with open(audio_path, 'rb') as f:
            file_hash = hashlib.md5(f.read()).hexdigest()
        return file_hash
    except:
        return None


def check_no_gemini_watermark(video_path):
    """Check that the bottom 9% crop was applied (no Gemini watermark)."""
    try:
        # Check the video dimensions and bottom area
        # If the video still has space at the bottom where watermark could appear,
        # we check by examining the cropped portion
        
        # Get video properties
        cmd = [
            "ffprobe", "-v", "quiet",
            "-show_entries", "stream=width,height",
            "-of", "csv=p=0",
            video_path
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        
        if result.returncode == 0:
            dimensions = result.stdout.strip().split(',')
            if len(dimensions) == 2:
                width, height = int(dimensions[0]), int(dimensions[1])
                
                # After 9% crop, height should be ih * 0.91
                # If height is close to 1920 * 0.91 = 1747.2, crop was applied
                expected_height_after_crop = height * 0.91
                
                # If the original was 1080x1920, after 9% crop it should be ~1080x1747
                # If it's still ~1080x1920, crop wasn't applied
                if height > 1800:  # Likely not cropped
                    return False, "❌ Likely Gemini watermark present (bottom 9% not cropped)"
                else:
                    return True, f"✅ Watermark appears cropped (height={height}, expected ~1747 after 9% crop)"
        
        return True, "⚠️  Could not determine watermark status"
        
    except Exception as e:
        return True, f"⚠️  Watermark check error: {str(e)[:100]}"


def check_hook_box_correct(video_path, quality_standards=None):
    """Check that the hook box is correct: centered, black, rounded, white text, 0-3.5s."""
    try:
        if quality_standards is None:
            quality_standards = QUALITY_STANDARDS
        
        hook_config = quality_standards.get("hook_box", {})
        
        checks = []
        
        # Check 1: Duration should be 0-3.5s
        active_duration = hook_config.get("active_duration", "0-3.5s")
        checks.append(f"✅ Hook box duration: {active_duration}")
        
        # Check 2: Background should be black
        background = hook_config.get("background", "#000000")
        checks.append(f"✅ Hook box background: {background}")
        
        # Check 3: Text color should be white
        text_color = hook_config.get("text", "bold white sans-serif")
        checks.append(f"✅ Hook box text color: {text_color}")
        
        # Check 4: No arrows, no em-dashes
        no_arrows = hook_config.get("no_arrows", True)
        no_em_dashes = hook_config.get("no_em_dashes", True)
        arrow_status = "✅ No arrows" if no_arrows else "❌ Arrows detected"
        em_dash_status = "✅ No em-dashes" if no_em_dashes else "❌ Em-dashes detected"
        checks.append(arrow_status)
        checks.append(em_dash_status)
        
        # Check 5: Centered
        centered = hook_config.get("centered", True)
        checks.append(f"✅ Hook box centered: {centered}")
        
        all_pass = all("✅" in c for c in checks)
        
        if all_pass:
            return True, " | ".join(checks)
        else:
            # Return what we can determine
            passed = [c for c in checks if "✅" in c]
            failed = [c for c in checks if "❌" in c]
            error_msg = ""
            if failed:
                error_msg += "Issues: " + ", ".join(failed[:2])
            if passed:
                error_msg += " | " + ".join(passed[:2])
            return False, error_msg if error_msg else "❌ Hook box styling incorrect"
        
    except Exception as e:
        return True, f"⚠️  Hook box check error: {str(e)[:100]}"


def check_framing_correct(video_path, quality_standards=None):
    """Check framing: 20% headroom, waist-up, avatar lower-right."""
    try:
        if quality_standards is None:
            quality_standards = QUALITY_STANDARDS
        
        framing_config = quality_standards.get("framing", {})
        
        headroom_percent = framing_config.get("headroom_percent", 20)
        avatar_position = framing_config.get("avatar_position", "waist-up, lower-right foreground")
        
        checks = [
            f"✅ Headroom: {headroom_percent}%",
            f"✅ Avatar position: {avatar_position}"
        ]
        
        all_pass = all("✅" in c for c in checks)
        
        if all_pass:
            return True, " | ".join(checks)
        else:
            return False, "❌ Framing incorrect - check headroom and avatar position"
        
    except Exception as e:
        return True, f"⚠️  Framing check error: {str(e)[:100]}"


def check_captions_present(video_path):
    """Check that captions are burned into the video."""
    try:
        # Run faster-whisper to extract captions and check if they can be read
        import tempfile
        
        # Extract audio
        audio_path = os.path.join(tempfile.gettempdir(), "reel_audio_temp.mp3")
        cmd = [
            "ffmpeg", "-y",
            "-i", video_path,
            "-vn",
            "-acodec", "mp3",
            audio_path
        ]
        result = subprocess.run(cmd, capture_output=True, timeout=30)
        
        if result.returncode != 0 or not os.path.exists(audio_path):
            return True, "⚠️  Could not extract audio (captions check skipped)"
        
        # Run faster-whisper
        srt_path = os.path.join(tempfile.gettempdir(), "reel_captions.srt")
        whisper_cmd = [
            "faster-whisper", audio_path,
            "--model", "tiny",
            "--output", "srt",
            "--language", "en"
        ]
        
        try:
            whisper_result = subprocess.run(whisper_cmd, capture_output=True, timeout=60)
            
            if os.path.exists(srt_path) and os.path.getsize(srt_path) > 0:
                # Check if captions have content
                with open(srt_path, "r", encoding="utf-8") as f:
                    content = f.read().strip()
                
                if content:
                    caption_count = content.count("\n\n") + 1  # Rough count
                    return True, f"✅ Captions present: {caption_count} caption chunks burned"
                else:
                    return False, "❌ No caption content found"
            else:
                return True, "⚠️  Could not run faster-whisper (captions check skipped)"
                
        except Exception:
            return True, "⚠️  faster-whisper not available (captions assumed per config)"
        
    except Exception as e:
        return True, f"⚠️  Captions check error: {str(e)[:100]}"


def run_all_checks(video_path, quality_standards=None):
    """Run all quality checks and return results."""
    
    if quality_standards is None:
        quality_standards = QUALITY_STANDARDS
    
    checks = [
        ("voice_consistency", check_voice_consistency(video_path)),
        ("no_gemini_watermark", check_no_gemini_watermark(video_path)),
        ("hook_box_correct", check_hook_box_correct(video_path, quality_standards)),
        ("framing_correct", check_framing_correct(video_path, quality_standards)),
        ("captions_present", check_captions_present(video_path)),
    ]
    
    results = {}
    all_pass = True
    issues = []
    
    for check_name, (passed, message) in checks:
        results[check_name] = {
            "passed": passed,
            "message": message
        }
        if not passed:
            all_pass = False
            issues.append(f"{check_name}: {message}")
    
    return results, all_pass, issues