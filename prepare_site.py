"""Compatibility entry point: build the current checkout without importing old external files."""
from pathlib import Path
import subprocess
import sys

if __name__ == "__main__":
    subprocess.run([sys.executable, str(Path(__file__).with_name("build.py")), *sys.argv[1:]], check=True)
