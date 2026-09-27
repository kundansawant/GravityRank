import os
import json
import subprocess

def run_workflow(user_prompt):
    print(f"--- Phase 8: Orchestrator Triggered ---")
    print(f"Prompt: {user_prompt}")
    
    # 1. Load context rules
    with open("project-brain/system/system.md", "r") as f:
        system_rules = f.read()
        
    # 2. Mock Graph/Memory Retrieval (Phase 2 & 3)
    # Yahan AI ko sirf wahi files milti hain jo zaroori hain
    print("[Brain] Loading modular memory context...")
    
    # 3. Static Validation Layer (Phase 12)
    # AI ke code likhne ke baad ye check chalao
    def validate_code():
        print("[Brain] Running Static Validation (Lint/Tests)...")
        # Apni command ke hisab se badal lena (e.g., 'npm run lint' ya 'pytest')
        result = subprocess.run(["python", "-m", "py_compile", "setup_brain.py"], capture_output=True)
        if result.returncode != 0:
            print("Validation Failed! Back to Execution Phase.")
            return False
        print("Validation Passed! Moving to AI Review.")
        return True

    # 4. Sync Phase (Phase 15)
    def sync_knowledge(task_name):
        print(f"[Brain] Incremental sync for: {task_name}")
        with open("project-brain/tasks/changelog.md", "a") as f:
            f.write(f"\n- Task completed: {task_name}")
            
    # Workflow Logic
    print("Executing standard pipeline...")
    # (Yahan Antigravity ka AI agent integration call hoga)
    
    if validate_code():
        sync_knowledge(user_prompt)
        print("Task Successfully Completed and Synced!")

if __name__ == "__main__":
    prompt = input("Enter what you want to build: ")
    run_workflow(prompt)
    