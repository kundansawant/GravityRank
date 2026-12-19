import os, json, subprocess, glob

oskill_dir = os.getcwd()

oskill_chdir = True

import json, subprocess, glob
with open( configs/quality-standards.json) as f: qs = json.load(f)
with open(configs/prompt-templates.json) as f: pt = json.load(f)
print(Configs loaded)
