import os

# Folders banao
folders = [
    "project-brain/system",
    "project-brain/memory",
    "project-brain/graph",
    "project-brain/standards",
    "project-brain/reviews",
    "project-brain/tasks",
    "project-brain/cache"
]

for folder in folders:
    os.makedirs(folder, exist_ok=True)

# Baseline files write karo
with open("project-brain/system/system.md", "w") as f:
    f.write("# Global Engineering Workflow\n- Enforce execution order.\n- Never store implementation details.")

with open("project-brain/system/workflow.md", "w") as f:
    f.write("Receive Prompt -> Retrieve Context -> Planning -> Execution -> Review -> Sync")

with open("project-brain/memory/overview.md", "w") as f:
    f.write("# Project Overview\nAdd your high-level project description here.")

print("Project Brain setup complete!")