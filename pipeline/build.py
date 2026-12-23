# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = [
#   "numpy==2.2.6",
#   "opencv-python-headless==4.11.0.86",
#   "pymupdf==1.26.3",
#   "rapidocr-onnxruntime==1.4.4",
# ]
# ///
"""Builds the saved sample results behind /demo.

    uv run pipeline/build.py            all sheets
    uv run pipeline/build.py --debug    also writes overlays to pipeline/out/

draw() makes a clean sheet, damage() turns it into a poor scan, and read_scan()
sees only that scan. The drawn geometry is used again only in score().
"""

import json
import math
import re
import sys
from pathlib import Path

import cv2
import fitz
import numpy as np
from rapidocr_onnxruntime import RapidOCR

from sheets import SHEETS

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "frontend/public/plans"
RESULTS = ROOT / "frontend/src/demo/samples"
WIDTH = 2000
WALL = 0.28
DOOR = 1.1
MARGIN = (3.2, 6.4, 3.2, 3.4)
CODE = re.compile(r"^[A-Z]")


def inset(points, d):
    """Offset a clockwise (y-down) rectilinear or chamfered polygon inwards by d."""
    out, n = [], len(points)
    for i in range(n):
        (ax, ay), (bx, by), (cx, cy) = points[i - 1], points[i], points[(i + 1) % n]
        l1, l2 = math.hypot(bx - ax, by - ay), math.hypot(cx - bx, cy - by)
        n1 = (-(by - ay) / l1, (bx - ax) / l1)
        n2 = (-(cy - by) / l2, (cx - bx) / l2)
        k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1])
        out.append((bx + (n1[0] + n2[0]) * k, by + (n1[1] + n2[1]) * k))
    return out


def area(points):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(points, points[1:] + points[:1]))) / 2


def label_anchor(points):
    """Centre of the tallest-widest part of a shape, so an L-shaped unit is labelled inside itself."""
    grid = np.zeros((400, 900), np.uint8)
    cv2.fillPoly(grid, [np.array([(x * 10, y * 10) for x, y in points], np.int32)], 255)
    grid = cv2.copyMakeBorder(grid, 1, 1, 1, 1, cv2.BORDER_CONSTANT)
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    centre = ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)
    dist = cv2.distanceTransform(grid, cv2.DIST_L2, 5)
    if dist[int(centre[1] * 10), int(centre[0] * 10)] > 0.6 * dist.max():
        return centre
    y, x = np.unravel_index(dist.argmax(), dist.shape)
    return x / 10, y / 10


def draw(sheet):
    w, h = sheet["size"]
    left, top, right, bottom = MARGIN
    s = 20
    page = fitz.open().new_page(width=(w + left + right) * s, height=(h + top + bottom) * s)

    def pt(x, y):
        return fitz.Point((x + left) * s, (y + top) * s)

    def line(a, b, width=0.05, color=(0, 0, 0)):
        page.draw_line(pt(*a), pt(*b), width=width * s, color=color)

    def text(x, y, value, size, bold=False):
        font = "hebo" if bold else "helv"
        length = fitz.get_text_length(value, fontname=font, fontsize=size * s)
        p = pt(x, y)
        page.insert_text((p.x - length / 2, p.y), value, fontname=font, fontsize=size * s)

    for x in range(0, w, 3):
        if x % 6 == 0:
            line((x, -1.6), (x, -0.5), 0.03)
    for _, points, _ in sheet["spaces"]:
        page.draw_polyline([pt(*p) for p in points + points[:1]], width=WALL * s, lineJoin=0, closePath=True)
    page.draw_polyline([pt(*p) for p in sheet["concourse"] + sheet["concourse"][:1]], width=WALL * s, closePath=True)

    for _, _, door in sheet["spaces"]:
        if not door:
            continue
        x, y = door
        vertical = any(
            abs(a[0] - x) < 1e-6 and abs(b[0] - x) < 1e-6 and min(a[1], b[1]) < y < max(a[1], b[1])
            for _, pts, d in sheet["spaces"] if d == door
            for a, b in zip(pts, pts[1:] + pts[:1])
        )
        r = DOOR / 2
        a, b = ((x, y - r), (x, y + r)) if vertical else ((x - r, y), (x + r, y))
        line(a, b, WALL * 1.3, (1, 1, 1))
        leaf = (x + DOOR, y - r) if vertical else (x - r, y + DOOR)
        line(a, leaf, 0.04)
        page.draw_curve(pt(*leaf), pt((leaf[0] + b[0]) / 2 + (0.3 if vertical else 0.3), (leaf[1] + b[1]) / 2 + 0.3), pt(*b), width=0.04 * s)

    for code, points, _ in sheet["spaces"]:
        net = area(inset(points, WALL / 2))
        x, y = label_anchor(points)
        narrow = max(p[1] for p in points) - min(p[1] for p in points) < 3
        if CODE.match(code) and any(c.isdigit() for c in code):
            if narrow:
                text(x, y + 0.35, code, 0.95, True)
            else:
                text(x, y - 0.1, code, 1.15, True)
                text(x, y + 1.35, f"{net:.1f} sqm", 0.85)
        else:
            text(x, y + 0.3, code, 0.8)
    cx = [p[0] for p in sheet["concourse"]]
    cy = [p[1] for p in sheet["concourse"]]
    text((min(cx) + max(cx)) / 2, max(cy) - 1.1, "CONCOURSE", 0.8)

    for x0, y0, x1, y1 in sheet["escalators"]:
        for a, b in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
            line(a, b, 0.05)
        for i in range(1, 12):
            x = x0 + (x1 - x0) * i / 12
            line((x, y0), (x, y1), 0.03)
        line((x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2), 0.05)
    for x, y in sheet["tables"]:
        page.draw_circle(pt(x, y), 0.45 * s, width=0.04 * s)
        for dx, dy in ((0.8, 0), (-0.8, 0), (0, 0.8), (0, -0.8)):
            page.draw_circle(pt(x + dx, y + dy), 0.2 * s, width=0.03 * s)

    line((0, -2.2), (w, -2.2), 0.05)
    for x in (0, w):
        line((x, -2.6), (x, -1.8), 0.08)
    text(w / 2, -2.6, f"{w:.2f} m", 1.0)
    text(7.6, -3.9, f"{sheet['name'].upper()}  {sheet['level'].upper()}", 1.0, True)
    text(w - 5, -3.9, "SAMPLE DRAWING", 0.8)
    text(w / 2, h + 2.2, "SYNTHETIC PLAN FOR DEMONSTRATION. NOT A REAL PROPERTY.", 0.7)

    zoom = WIDTH / page.rect.width
    pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), colorspace=fitz.csGRAY)
    image = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.stride)[:, : pix.width].copy()
    px = zoom * s
    return image, lambda pts: np.array([((x + left) * px, (y + top) * px) for x, y in pts], np.float64)


def damage(clean, sheet, to_px, rng):
    scan = sheet["scan"]
    h, w = clean.shape
    img = clean.astype(np.float32)
    img = scan["fade"] + img * (236 - scan["fade"]) / 255
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    img -= 12 * ((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2) * 2
    if scan["stains"]:
        img -= 26 * np.exp(-((xx - w * 0.36) ** 2) / 18)
    for x, y, r in scan["stains"]:
        (cx, cy), (ex, _) = to_px([(x, y), (x + r, y)])
        d = np.hypot(xx - cx, yy - cy) / (ex - cx)
        img -= 62 * np.exp(-((d - 1) ** 2) / 0.006) + 34 * (d < 1)
    for x, y, half_w, half_h, strength in scan["smudges"]:
        (cx, cy), (ex, ey) = to_px([(x, y), (x + half_w, y + half_h)])
        weight = np.exp(-(((xx - cx) / (ex - cx)) ** 4 + ((yy - cy) / (ey - cy)) ** 4))
        img = img * (1 - weight) + (cv2.GaussianBlur(img, (0, 0), strength) - 14) * weight
    turn = cv2.getRotationMatrix2D((w / 2, h / 2), scan["angle"], 1)
    img = cv2.warpAffine(img, turn, (w, h), flags=cv2.INTER_CUBIC, borderValue=float(np.median(img)))
    img = cv2.GaussianBlur(img, (0, 0), scan["blur"])
    img += cv2.GaussianBlur(rng.normal(0, scan["noise"] * 1.6, (h, w)).astype(np.float32), (0, 0), 0.7)
    return np.clip(img, 0, 255).astype(np.uint8), turn


def skew_angle(gray):
    ink = cv2.threshold(cv2.GaussianBlur(gray, (5, 5), 0), 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)[1]
    lines = cv2.HoughLinesP(ink, 1, np.pi / 3600, 300, minLineLength=gray.shape[1] // 5, maxLineGap=12)
    angles = [math.degrees(math.atan2(y1 - y0, x1 - x0)) for x0, y0, x1, y1 in lines[:, 0]]
    return float(np.median([a for a in angles if abs(a) < 8]))


def square_up(points, tolerance=4):
    """Snap near-horizontal and near-vertical edges to the axes and rebuild corners where edges meet."""
    edges = []
    for a, b in zip(points, np.roll(points, -1, 0)):
        dx, dy = (b - a).astype(float)
        angle = math.degrees(math.atan2(abs(dy), abs(dx)))
        kind = "h" if angle < tolerance else "v" if angle > 90 - tolerance else "d"
        length = math.hypot(dx, dy)
        at = (a + b) / 2
        if edges and kind != "d" and edges[-1][0] == kind:
            _, was, long = edges[-1]
            edges[-1] = (kind, (was * long + at * length) / (long + length), long + length)
        elif kind == "d":
            edges.append((kind, (a.astype(float), b.astype(float)), length))
        else:
            edges.append((kind, at, length))
    if len(edges) > 1 and edges[0][0] == edges[-1][0] != "d":
        _, at, length = edges.pop()
        kind, was, long = edges[0]
        edges[0] = (kind, (was * long + at * length) / (long + length), long + length)

    def meet(e, f):
        if {e[0], f[0]} == {"h", "v"}:
            h, v = (e, f) if e[0] == "h" else (f, e)
            return [v[1][0], h[1][1]]
        if e[0] == f[0]:
            return list(e[1][1])
        d, axis = (e, f) if e[0] == "d" else (f, e)
        (x0, y0), (x1, y1) = d[1]
        if axis[0] == "h":
            return [x0 + (x1 - x0) * (axis[1][1] - y0) / (y1 - y0), axis[1][1]]
        return [axis[1][0], y0 + (y1 - y0) * (axis[1][0] - x0) / (x1 - x0)]

    return [[round(float(v), 1) for v in meet(edges[i - 1], edges[i])] for i in range(len(edges))]


def fit_edges(gray, points, reach=9):
    """Move each edge to where the averaged grey profile across it is halfway from paper to wall."""
    pts = np.array(points, np.float64)
    steps = np.arange(-reach, reach + 0.25, 0.25)
    lines = []
    for a, b in zip(pts, np.roll(pts, -1, 0)):
        along = (b - a) / np.hypot(*(b - a))
        normal = np.array([along[1], -along[0]])
        if cv2.pointPolygonTest(pts.astype(np.float32), tuple(map(float, (a + b) / 2 + normal * 2)), False) > 0:
            normal = -normal
        spots = a + (b - a) * np.linspace(0.08, 0.92, 160)[:, None]
        at = (spots[:, None] + normal * steps[None, :, None]).astype(np.float32)
        profile = np.median(cv2.remap(gray, at[..., 0], at[..., 1], cv2.INTER_LINEAR), 0)
        middle = (np.median(profile[:12]) + profile.min()) / 2
        crossing = np.argmax(profile < middle)
        lines.append((a + normal * steps[crossing], along))
    out = []
    for (p, u), (q, v) in zip(lines[-1:] + lines[:-1], lines):
        t = np.linalg.solve(np.column_stack([u, -v]), q - p)[0]
        out.append([round(float(c), 1) for c in p + u * t])
    return out


def read_scan(scan, ocr):
    h, w = scan.shape
    skew = skew_angle(scan)
    level = cv2.getRotationMatrix2D((w / 2, h / 2), skew, 1)
    gray = cv2.warpAffine(scan, level, (w, h), flags=cv2.INTER_CUBIC, borderValue=float(np.median(scan)))

    smooth = cv2.medianBlur(gray, 5)
    ink = cv2.adaptiveThreshold(smooth, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 61, 24)
    # Wall faces sit halfway between paper and ink, or small units trace undersized.
    paper = cv2.resize(cv2.medianBlur(cv2.resize(smooth, None, fx=0.25, fy=0.25), 41), (w, h)).astype(np.float32)
    solid = ((smooth < (paper + np.percentile(smooth, 1)) / 2) * 255).astype(np.uint8)
    walls = cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    count, labels, stats, _ = cv2.connectedComponentsWithStats(walls)
    keep = [i for i in range(1, count) if max(stats[i, 2], stats[i, 3]) > w * 0.035]
    walls = np.isin(labels, keep).astype(np.uint8) * 255

    tokens = []
    for quad, value, confidence in ocr(cv2.cvtColor(gray, cv2.COLOR_GRAY2BGR))[0] or []:
        q = np.array(quad)
        x0, y0 = q.min(0)
        x1, y1 = q.max(0)
        tokens.append(dict(text=value.strip(), confidence=round(float(confidence), 3),
                           box=[round(float(v), 1) for v in (x0, y0, x1 - x0, y1 - y0)]))

    dimension = None
    for i, t in enumerate(tokens):
        m = re.fullmatch(r"(\d+\.\d+)\s*m", t["text"], re.I)
        if not m:
            continue
        band_top = int(t["box"][1] + t["box"][3] * 0.6)
        band = ink[band_top: band_top + 40]
        joined = cv2.morphologyEx(band, cv2.MORPH_CLOSE, np.ones((3, 25), np.uint8))
        runs = cv2.morphologyEx(joined, cv2.MORPH_OPEN, np.ones((1, w // 4), np.uint8))
        ys, xs = np.nonzero(runs)
        if len(xs):
            dimension = dict(metres=float(m[1]), token=i,
                             x0=int(xs.min()), x1=int(xs.max()), y=int(band_top + np.median(ys)))
    if not dimension:
        raise SystemExit("no dimension line found")
    px_per_m = (dimension["x1"] - dimension["x0"]) / dimension["metres"]

    k = int(px_per_m * 1.35) | 1
    pad = k
    padded = cv2.copyMakeBorder(walls, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
    bridged = padded.copy()
    for kernel in (np.ones((1, k), np.uint8), np.ones((k, 1), np.uint8)):
        gaps = cv2.morphologyEx(padded, cv2.MORPH_CLOSE, kernel) & ~padded
        thickness = int(px_per_m * WALL * 1.6)
        strip = np.ones((thickness, 1), np.uint8) if kernel.shape[0] == 1 else np.ones((1, thickness), np.uint8)
        wide = cv2.morphologyEx(gaps, cv2.MORPH_OPEN, strip)
        wide = cv2.dilate(wide, np.ones((5, 5), np.uint8)) & gaps
        bridged |= gaps & ~wide
    bridged = bridged[pad:-pad, pad:-pad]

    count, labels, stats, _ = cv2.connectedComponentsWithStats(cv2.bitwise_not(bridged), connectivity=4)
    outside = labels[2, 2]
    regions = []
    for i in range(1, count):
        if i == outside or stats[i, 4] < 4 * px_per_m**2:
            continue
        mask = (labels == i).astype(np.uint8)
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
        contours, tree = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        outer = max((c for c, t in zip(contours, tree[0]) if t[3] < 0), key=cv2.contourArea)
        rings = [outer] + [c for c, t in zip(contours, tree[0]) if t[3] >= 0 and cv2.contourArea(c) > 4 * px_per_m**2]
        simple = [cv2.approxPolyDP(r, px_per_m * 0.3, True)[:, 0] for r in rings]
        inside = [n for n, t in enumerate(tokens)
                  if cv2.pointPolygonTest(outer, (t["box"][0] + t["box"][2] / 2, t["box"][1] + t["box"][3] / 2), False) >= 0
                  and mask[int(t["box"][1] + t["box"][3] / 2), int(t["box"][0] + t["box"][2] / 2)] >= 0]
        regions.append(dict(polygon=fit_edges(gray, square_up(simple[0])), holes=[square_up(r) for r in simple[1:]], tokens=inside))

    # A token belongs to the smallest region around it, so a kiosk's label is not the concourse's.
    size = [area(r["polygon"]) for r in regions]
    for n in range(len(tokens)):
        owners = [i for i, r in enumerate(regions) if n in r["tokens"]]
        for i in owners:
            if i != min(owners, key=lambda j: size[j]):
                regions[i]["tokens"].remove(n)

    regions.sort(key=lambda r: (min(p[1] for p in r["polygon"]) // 40, min(p[0] for p in r["polygon"])))
    return gray, dict(width=w, height=h, skew=round(skew, 2), tokens=tokens, dimension=dimension, regions=regions), level


def score(sheet, result, to_px, turn, level):
    def fill(points):
        mask = np.zeros((result["height"], result["width"]), np.uint8)
        cv2.fillPoly(mask, [np.round(points).astype(np.int32)], 1)
        return mask

    chain = level @ np.vstack([turn, [0, 0, 1]])
    traced = [fill(np.array(r["polygon"])) for r in result["regions"]]
    ious, errors, read = [], [], 0
    px_per_m = (result["dimension"]["x1"] - result["dimension"]["x0"]) / result["dimension"]["metres"]
    units = [s for s in sheet["spaces"] if any(c.isdigit() for c in s[0])]
    for code, points, _ in units:
        p = to_px(inset(points, WALL / 2))
        truth = fill(p @ chain[:, :2].T + chain[:, 2])
        scores = [float((truth & t).sum() / (truth | t).sum()) for t in traced]
        best = int(np.argmax(scores))
        ious.append(scores[best])
        net = area(inset(points, WALL / 2))
        errors.append(abs(area(result["regions"][best]["polygon"]) / px_per_m**2 / net - 1))
        texts = [result["tokens"][n]["text"] for n in result["regions"][best]["tokens"]]
        read += code in texts
        if scores[best] < 0.9 or code not in texts:
            print(f"   {code}: IoU {scores[best]:.3f}, text {texts}")
    return dict(units=len(units), meanIou=round(float(np.mean(ious)), 4), minIou=round(float(np.min(ious)), 4), labelsReadExactly=read,
                meanAreaError=round(float(np.mean(errors)), 4), maxAreaError=round(float(np.max(errors)), 4))


def main():
    IMAGES.mkdir(parents=True, exist_ok=True)
    RESULTS.mkdir(parents=True, exist_ok=True)
    ocr = RapidOCR()
    for n, sheet in enumerate(SHEETS):
        clean, to_px = draw(sheet)
        scan, turn = damage(clean, sheet, to_px, np.random.default_rng(100 + n))
        gray, result, level = read_scan(scan, ocr)
        quality = score(sheet, result, to_px, turn, level)
        print(sheet["id"], quality, f"skew {result['skew']} regions {len(result['regions'])} tokens {len(result['tokens'])}")
        cv2.imwrite(str(IMAGES / f"{sheet['id']}.webp"), gray, [cv2.IMWRITE_WEBP_QUALITY, 62])
        record = dict(
            **{k: sheet[k] for k in ("id", "name", "level", "kind", "condition")},
            image=f"/plans/{sheet['id']}.webp", **result, quality=quality, rentRoll=sheet["rent_roll"],
        )
        (RESULTS / f"{sheet['id']}.json").write_text(json.dumps(record, separators=(",", ":")) + "\n")
        if "--debug" in sys.argv:
            out = ROOT / "pipeline/out"
            out.mkdir(exist_ok=True)
            view = cv2.cvtColor(gray, cv2.COLOR_GRAY2BGR)
            for r in result["regions"]:
                cv2.polylines(view, [np.array(r["polygon"], np.int32)], True, (210, 80, 40), 4)
            for t in result["tokens"]:
                x, y, w, h = map(int, t["box"])
                cv2.rectangle(view, (x, y), (x + w, y + h), (40, 40, 220), 2)
            d = result["dimension"]
            cv2.line(view, (d["x0"], d["y"]), (d["x1"], d["y"]), (0, 160, 0), 4)
            cv2.imwrite(str(out / f"{sheet['id']}.png"), view)


main()
