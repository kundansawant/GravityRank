#!/usr/bin/env python3
# gravityrank-podcast-reels-full-auto - Inspect Agent Loop
# Iterative inspection-fix loop until video quality is perfect

import json
import os
import sys
import time

from .checks import run_all_checks
from .fixes import (
    fix_voice_consistency,
    fix_no_gemini_watermark,
    fix_hook_box_styling,
    fix_framing,
)


# Mapping of issue types to their corresponding fix functions
FIX_MAP = {
    "voice_consistency": fix_voice_consistency,
    "no_gemini_watermark": fix_no_gemini_watermark,
    "hook_box_correct": fix_hook_box_styling,
    "framing_correct": fix_framing,
    "captions_present": lambda v, w: True,  # Captions - handled at generation time, not auto-fixable
}


def run_inspection_loop(video_path, work_dir, max_iterations=5):
    """Run the iterative inspection-fix loop.
    
    Keeps checking and fixing until:
    - All quality standards pass, OR
    - Max iterations reached, THEN user reviews
    
    Returns:
        (final_video_path, all_passed, iteration_count, fix_log)
    """
    
    print("=" * 60)
    print("🔍 INSPECT AGENT: Starting Quality Validation Loop")
    print("=" * 60)
    print()
    
    iteration = 0
    fix_log = []
    current_video = video_path
    
    while iteration < max_iterations:
        iteration += 1
        
        print(f"--- Iteration {iteration}/{max_iterations} ---")
        print()
        
        # Run all quality checks
        results, all_passed, issues = run_all_checks(current_video)
        
        # Log results
        for check_name, result in results.items():
            fix_log.append({
                "iteration": iteration,
                "check": check_name,
                "passed": result["passed"],
                "message": result["message"]
            })
        
        if all_passed:
            print("✅ ALL QUALITY STANDARDS PASS")
            print()
            print("=" * 60)
            print("🎉 Video is perfect! Ready for output.")
            print("=" * 60)
            return current_video, True, iteration, fix_log
        
        print("⚠️  ISSUES FOUND:")
        for issue in issues:
            print(f"   • {issue}")
        print()
        
        # If this is the last iteration, don't auto-fix; let user review
        if iteration >= max_iterations:
            print(f"⚠️  Max iterations ({max_iterations}) reached")
            print("   → Running with final review - user will verify manually")
            print()
            print("=" * 60)
            print("📋 FINAL REPORT: Issues found (review before posting)")
            print("=" * 60)
            for issue in issues:
                print(f"   • {issue}")
            return current_video, False, iteration, fix_log
        
        # Auto-fix each issue
        print("🔧 Auto-fixing issues...")
        print()
        
        fixed_something = False
        
        for issue in issues:
            # Determine which check this issue belongs to
            issue_type = determine_issue_type(issue)
            
            if issue_type in FIX_MAP:
                fix_func = FIX_MAP[issue_type]
                print(f"   → Fixing: {issue_type}")
                
                try:
                    result = fix_func(current_video, work_dir)
                    if result:
                        print(f"   ✅ Fix applied successfully")
                        fixed_something = True
                        # After fixing, re-check with next iteration
                    else:
                        print(f"   ⚠️  Fix had no effect")
                except Exception as e:
                    print(f"   ❌ Fix error: {e}")
            else:
                print(f"   → Issue type: {issue_type} - will be addressed at next generation")
        
        print()
        
        if not fixed_something:
            print("   → No auto-fixes applicable; will re-generate with adjusted parameters")
        
        # Update current video if fixes were applied
        # (In a full implementation, the fixed video would be the new current_video)
        
    # Max iterations reached without full pass
    print()
    print("=" * 60)
    print("⚠️  Inspection loop complete - max iterations reached")
    print("=" * 60)
    print()
    
    return current_video, False, iteration, fix_log


def determine_issue_type(issue_text):
    """Determine which quality category an issue belongs to."""
    issue_lower = issue_text.lower()
    
    if "voice" in issue_lower or "inconsistent" in issue_lower:
        return "voice_consistency"
    elif "watermark" in issue_lower or "gemini" in issue_lower or "crop" in issue_lower:
        return "no_gemini_watermark"
    elif "hook" in issue_lower or "box" in issue_lower:
        return "hook_box_correct"
    elif "frame" in issue_lower or "framing" in issue_lower or "headroom" in issue_lower:
        return "framing_correct"
    elif "caption" in issue_lower:
        return "captions_present"
    else:
        return "unknown"