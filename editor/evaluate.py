"""Offline development check. See BENCHMARK.md for methods and limitations."""
import argparse
from pathlib import Path
from research import extract, examples

# Reference targets are kept outside the extractor. None means no explicit pair expected.
TARGETS = {
    "GH": ("2024-12-07", (119,801)),
    "BW": ("2024-10-30", (28,264)),
    "CF": ("2025-12-28", (86,687)),
    "DZ": ("2026-07-02", (2032,9854)),
    "ET": ("2026-06-01", (481,2080)),
    "BJ": ("2026-01-11", (146,545)),
    "SN": ("2024-11-17", None),
    "MW": ("2025-09-16", None),
    "ZM": ("2026-08-13", None),
}


def evaluate(inputs, full=True):
    issues = 0
    extras = 0
    for code, text in inputs.items():
        date, pair = TARGETS[code]
        rows = extract(text)
        for target, expected, options in [
            ("candidates",pair,[(r["women"],r["total"]) for r in rows if r["metric"]=="candidates"]),
            ("election_date",date,[r["date"] for r in rows if r["metric"]=="election_date"])
        ]:
            if not full and target == "election_date":
                continue
            ok = expected in options if expected else not options
            issues += int(not ok)
            extra = [item for item in options if item != expected]
            extras += len(extra)
            print(code,target,"found" if ok else "CHECK","expected",expected,"extra",extra)
    print("Reports checked",len(inputs),"missed or unexpected targets",issues,"suggestions outside scope",extras)
    return issues


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder",type=Path,nargs="?",help="Folder containing UTF-8 plain-text reports such as GH.txt")
    args = parser.parse_args()
    if args.folder is None:
        print("Bundled excerpt check only. Supply a folder for article dates and additional suggestions.")
        raise SystemExit(bool(evaluate(examples(), full=False)))
    files = {k:args.folder/(k+".txt") for k in TARGETS}
    inputs = {k:p.read_text(encoding="utf-8-sig") for k,p in files.items() if p.is_file()}
    if not inputs:
        parser.error("No matching article files. See BENCHMARK.md for the expected names.")
    print("Skipped",sorted(set(files)-set(inputs)))
    raise SystemExit(bool(evaluate(inputs)))
