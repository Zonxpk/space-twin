// PDF raster coordinates throughout. This detector targets upright plans with
// continuous exterior side walls. Only the floor choice and review labels
// belong to the sample. No room coordinates come from the label records.
function scan(length, dark, visit) {
  let start = 0;
  for (let i = 0; i <= length; i++) {
    if (i === length || !dark(i)) {
      if (i > start) visit(start, i);
      start = i + 1;
    }
  }
}

export function findFloors({ data, width, height }) {
  const ink = new Uint8Array(width * height);
  for (let i = 0; i < ink.length; i++) {
    const j = i * 4;
    ink[i] = data[j + 3] > 200 && Math.max(data[j], data[j + 1], data[j + 2]) < 120;
  }
  // Group adjacent long columns into exterior walls, ignoring thin rules.
  const sides = [];
  for (let x = 0; x < width; x++) {
    scan(height, y => ink[y * width + x], (top, bottom) => {
      if (bottom - top < height * 0.28) return;
      const prev = sides.at(-1);
      if (prev && x === prev.right + 1 && Math.abs(prev.top - top) < 6) {
        prev.right = x;
        prev.bottom = Math.min(bottom, prev.bottom);
      } else sides.push({ left: x, right: x, top, bottom });
    });
  }
  const walls = sides.filter(s => s.right - s.left >= width * 0.003);
  const floors = [];
  for (let i = walls.length - 2; i >= 0; i--) {
    const a = walls[i], b = walls[i + 1];
    if (b.right - a.left < width * 0.2 || Math.abs(a.top - b.top) + Math.abs(a.bottom - b.bottom) > height * 0.02) continue;
    floors.unshift({ x: a.left, y: a.top, width: b.right - a.left + 1, height: a.bottom - a.top });
    i--;
  }
  return { floors, ink, stride: width };
}

// Preserve full runs of wall ink and bridge short breaks along the same
// axis only. A short stub can close a door but cannot start a wall.
function traceWalls(ink, floor, stride) {
  const { x, y, width: w, height: h } = floor;
  const mask = new Uint8Array(w * h);
  const unit = Math.min(w, h);
  function trace(start, step, offset, delta, length) {
    const runs = [];
    scan(length, i => ink[start + i * step], (a, b) => {
      if (b - a >= unit * 0.011) runs.push({ a, b, long: b - a >= unit * 0.075 });
    });
    runs.forEach(({ a, b, long }, i) => {
      if (!long) return;
      const mid = start + Math.floor((a + b) / 2) * step;
      const across = step === 1 ? stride : 1;
      if (!ink[mid + across] && !ink[mid - across]) return;
      if (!ink[mid + 2 * across] && !ink[mid - 2 * across] && !(ink[mid + across] && ink[mid - across])) return;
      const prev = runs[i - 1], next = runs[i + 1];
      if (prev && a - prev.b < unit * 0.14) a = prev.a;
      if (next && next.a - b < unit * 0.14) b = next.b;
      for (let j = a; j < b; j++) mask[offset + j * delta] = 1;
    });
  }
  for (let i = 0; i < h; i++) trace((y + i) * stride + x, 1, i * w, 1, w);
  for (let i = 0; i < w; i++) trace(y * stride + x + i, stride, i, w, h);
  // Close window gaps with a band based on the outer wall thickness.
  const band = Math.round(unit * 0.021) * w;
  mask.fill(1, 0, band);
  mask.fill(1, -band);
  return mask;
}

export function splitRooms({ ink, stride }, floor) {
  const { width: w, height: h } = floor;
  const seen = traceWalls(ink, floor, stride);
  const queue = new Int32Array(w * h);
  const regions = [];
  for (let seed = 0; seed < seen.length; seed++) {
    if (seen[seed]) continue;
    let count = 0, left = w, right = 0, top = h, bottom = 0;
    function visit(i) {
      if (!seen[i]) {
        seen[i] = 1;
        queue[count++] = i;
      }
    }
    visit(seed);
    for (let j = 0; j < count; j++) {
      const i = queue[j], x = i % w, y = Math.floor(i / w);
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      if (x) visit(i - 1);
      if (x + 1 < w) visit(i + 1);
      if (y) visit(i - w);
      if (y + 1 < h) visit(i + w);
    }
    if (count < w * h * 0.045) continue;
    const width = right - left + 1, height = bottom - top + 1;
    // Encode the actual component as horizontal spans, retaining alcoves.
    const rows = new Uint8Array(width * height);
    for (let k = 0; k < count; k++) {
      const pos = queue[k];
      rows[(Math.floor(pos / w) - top) * width + pos % w - left] = 1;
    }
    let path = "";
    for (let row = 0; row < height; row++) {
      scan(width, col => rows[row * width + col], (a, b) => {
        path += `M${left + a} ${top + row}h${b - a}v1H${left + a}Z`;
      });
    }
    regions.push({ cx: left + width / 2, cy: top + height / 2, count, path });
  }
  return regions;
}
