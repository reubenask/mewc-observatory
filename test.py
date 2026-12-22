"""Check reproducibility, menu interaction, bilingual views and local chat."""
import subprocess
import sys

sys.dont_write_bytecode = True
from build import ROOT, render

if __name__ == "__main__":
    if render() != (ROOT / "index.html").read_bytes():
        sys.exit("index.html differs from the source. Run python3 build.py first.")
    print("Verified the build byte for byte.", flush=True)
    for suite in ("menus.cjs", "run.cjs", "gaze.cjs", "reports.cjs", "brief.cjs", "parity.cjs"):
        subprocess.run(["node", "tests/" + suite], check=True, cwd=ROOT)
