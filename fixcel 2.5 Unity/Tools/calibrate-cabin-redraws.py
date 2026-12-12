"""Calibrate all four authored cabin views without resampling their PNGs.

The group is installed only when every candidate passes the same footprint limits.
Candidate files live in Docs/ArtReview/cabins/<name>-candidate.png.
"""
from pathlib import Path
import hashlib
import json
import math
import shutil
import argparse
from PIL import Image

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description="Measure an authored four-view building family without resampling")
parser.add_argument("--family", choices=["house_cabin", "house_hut", "house_stone_house", "village_council"], default="house_cabin")
parser.add_argument("--check-view", type=int, choices=range(4), default=None, help="Measure one view without installing a partial family")
args = parser.parse_args()
family = args.family
review = root / ("Docs/ArtReview/cabins" if family == "house_cabin" else ("Docs/ArtReview/civic/" if family == "village_council" else "Docs/ArtReview/residential/") + family)
data = root / "Assets/StreamingAssets/Fixcel25D"
names = [family + suffix for suffix in ["", "_r1", "_r3", "_r2"]]
if args.check_view is not None:
    names = [names[args.check_view]]
entries, reports, failures = [], [], []
for name in names:
    guide = json.loads((review / (name + "-sketch.json")).read_text(encoding="utf-8"))
    source = review / (name + "-candidate.png")
    if guide.get("mirrorX") and guide.get("mirrorOf"):
        shutil.copyfile(review / (guide["mirrorOf"] + "-candidate.png"), source)
    image = Image.open(source).convert("RGBA")
    pixels = image.load()
    width, height = image.size
    bottom = {}
    for x in range(width):
        ys = [y for y in range(int(height * .55), int(height * .98)) if pixels[width - 1 - x if guide.get("mirrorX", False) else x, y][3] > 220]
        if ys:
            bottom[x] = max(ys)
    approx_corner = max(bottom, key=bottom.get)
    left_span = (guide["corner"][0] - guide["left"][0]) / 1280 * width
    right_span = (guide["right"][0] - guide["corner"][0]) / 1280 * width

    def fit(lo, hi):
        points = [(x, bottom[x]) for x in range(int(lo), int(hi) + 1) if x in bottom]
        if len(points) < 50:
            raise ValueError("Insufficient foundation contour")
        mx = sum(x for x, y in points) / len(points)
        my = sum(y for x, y in points) / len(points)
        a = sum((x - mx) * (y - my) for x, y in points) / sum((x - mx) ** 2 for x, y in points)
        b = my - a * mx
        return a, b, max(abs(y - a * x - b) for x, y in points), len(points)

    a, b, lr, ln = fit(approx_corner - left_span * .85, approx_corner - left_span * .15)
    c, d, rr, rn = fit(approx_corner + right_span * .15, approx_corner + right_span * .85)
    cx = (d - b) / (a - c)
    cy = a * cx + b
    lx = min(x for x, y in bottom.items() if x < cx - 20 and abs(y - a * x - b) < 12)
    rx = max(x for x, y in bottom.items() if x > cx + 20 and abs(y - c * x - d) < 12)
    left, corner, right = [lx, a * lx + b], [cx, cy], [rx, c * rx + d]
    observed = [lx - cx, left[1] - cy, rx - cx, right[1] - cy]
    w, dep, q = guide["width"], guide["depth"], math.sqrt(.5)
    expected = [-w*q, -w*q*.5, dep*q, -dep*q*.5]
    scale = sum(o*e for o, e in zip(observed, expected)) / sum(o*o for o in observed)
    errors = [math.hypot(observed[i]*scale-expected[i], observed[i+1]*scale-expected[i+1]) for i in (0, 2)]
    passed = abs(a-.5) <= .025 and abs(c+.5) <= .025 and max(errors) <= .12 and max(lr, rr) <= 3
    report = dict(name=name, passed=passed, canvas=[width, height], left=left, corner=corner, right=right,
                  leftSlope=a, rightSlope=c, contourSamples=ln+rn, maxContourResidualPixels=max(lr, rr),
                  worldFitErrors=errors, worldFitTolerance=.12, imageHeight=height*scale,
                  sha256=hashlib.sha256(source.read_bytes()).hexdigest(), resampling="none",
                  sourceFootprint=[w, dep], gableFace=guide["gableFace"], front=guide["front"],
                  mirrorX=guide.get("mirrorX", False), mirrorOf=guide.get("mirrorOf"), endpointSearchMarginPixels=12)
    (review / (name + "-fit.json")).write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(name, "PASS" if passed else "FAIL", "slopes", a, c, "fit", max(errors), "residual", max(lr, rr))
    reports.append(report)
    if not passed:
        failures.append(name)
    entries.append(dict(sourceMap="openworld-art/public-buildings/"+name+".png",
                        map="building-redraws/"+name+".png", width=w, depth=dep, imageHeight=height*scale,
                        corner=[cx/width, cy/height], left=[left[0]/width, left[1]/height],
                        right=[right[0]/width, right[1]/height], mirrorX=guide.get("mirrorX", False)))
if failures:
    raise RuntimeError(family + " group not installed; rejected: " + ", ".join(failures))
if args.check_view is not None:
    print("SINGLE_VIEW_MEASURED_NOT_INSTALLED")
    raise SystemExit(0)
manifest = data / "building-redraws.json"
existing = json.loads(manifest.read_text(encoding="utf-8-sig"))["entries"]
source_maps = {entry["sourceMap"] for entry in entries}
existing = [entry for entry in existing if entry["sourceMap"] not in source_maps]
for name, entry in zip(names, entries):
    shutil.copyfile(review / (name + "-candidate.png"), data / entry["map"])
manifest.write_text(json.dumps(dict(entries=existing+entries), indent=2), encoding="utf-8")
(review / "group-fit.json").write_text(json.dumps(dict(views=4, installed=True, reports=reports), indent=2), encoding="utf-8")
print(family.upper() + "_GROUP_CALIBRATED_AND_INSTALLED")
