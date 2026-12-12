"""Measure the unmodified draft-03 foundation and emit its Unity contact metadata.

Run from any directory with Pillow installed. This reads pixels; it never warps,
resamples or rewrites the candidate PNG. Ranges identify the two unobstructed
foundation edges of this specific authored view, not arbitrary buildings.
"""
from pathlib import Path
import hashlib
import json
import math
import shutil
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root / "Docs/ArtReview/weapon-shop-draft-03.png"
image = Image.open(source).convert("RGBA")
pixels = image.load()
width, height = image.size
bottom = {}
for x in range(width):
    occupied = [y for y in range(780, min(height, 1140)) if pixels[x, y][3] > 220]
    if occupied:
        bottom[x] = max(occupied)


def fit(lo, hi):
    points = [(x, bottom[x]) for x in range(lo, hi + 1) if x in bottom]
    mx = sum(x for x, y in points) / len(points)
    my = sum(y for x, y in points) / len(points)
    slope = sum((x - mx) * (y - my) for x, y in points) / sum((x - mx) ** 2 for x, y in points)
    intercept = my - slope * mx
    residual = max(abs(y - slope * x - intercept) for x, y in points)
    return slope, intercept, residual, len(points)


a, b, left_residual, nl = fit(240, 560)
c, d, right_residual, nr = fit(620, 1040)
cx = (d - b) / (a - c)
cy = a * cx + b
left_x = min(x for x, y in bottom.items() if x < cx - 20 and abs(y - a * x - b) < 3)
right_x = max(x for x, y in bottom.items() if x > cx + 20 and abs(y - c * x - d) < 3)
left, right, corner = [left_x, a * left_x + b], [right_x, c * right_x + d], [cx, cy]
observed = [left[0] - cx, left[1] - cy, right[0] - cx, right[1] - cy]
q = math.sqrt(0.5)
expected = [-6 * q, -3 * q, 8 * q, -4 * q]
scale = sum(o * e for o, e in zip(observed, expected)) / sum(o * o for o in observed)
errors = [math.hypot(observed[i] * scale - expected[i], observed[i + 1] * scale - expected[i + 1]) for i in (0, 2)]
if abs(a - .5) > .025 or abs(c + .5) > .025 or max(errors) > .12 or max(left_residual, right_residual) > 3:
    raise RuntimeError("Painted foundation failed the grid-fit limits")

relative = "building-redraws/village_weapon_shop_r1.png"
destination = root / "Assets/StreamingAssets/Fixcel25D" / relative
destination.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(source, destination)
entry = dict(sourceMap="openworld-art/public-buildings/village_weapon_shop_r1.png", map=relative,
             width=6, depth=8, imageHeight=height * scale, corner=[cx / width, cy / height],
             left=[left[0]/width, left[1]/height], right=[right[0]/width, right[1]/height])
manifest = destination.parent.parent / "building-redraws.json"
existing = json.loads(manifest.read_text(encoding="utf-8-sig"))["entries"] if manifest.exists() else []
existing = [old for old in existing if old["sourceMap"] != entry["sourceMap"]]
manifest.write_text(json.dumps(dict(entries=existing+[entry]), indent=2), encoding="utf-8")
report = dict(status="measured grid-fit candidate; not all house views fixed", canvas=[width, height],
              left=left, corner=corner, right=right, leftSlope=a, rightSlope=c,
              maxContourResidualPixels=max(left_residual, right_residual), contourSamples=nl + nr,
              worldFitErrors=errors, worldFitTolerance=.12, imageHeight=height * scale,
              sha256=hashlib.sha256(source.read_bytes()).hexdigest(),
              resampling="none; copied generated PNG byte-for-byte")
(root / "Docs/ArtReview/weapon-shop-draft-03-fit.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print("WEAPON_SHOP_GRID_FIT_PASSED max_world_error=" + str(max(errors)))
