// Bun's node:test shim ignores per-test timeouts on cold PDF.js loads.
const { test } = await (typeof Bun === "undefined" ? import("node:test") : import("bun:test"));
import assert from "node:assert/strict";
import { findFloors, splitRooms } from "../src/utils/segmentFloor.js";
import { matchRecords } from "../src/utils/hotelSample.js";

function page(divider) {
  const width = 600, height = 400;
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  function wall(x, y, w, h) {
    for (let i = y; i < y + h; i++) {
      for (let j = x; j < x + w; j++) {
        const pixel = (i * width + j) * 4;
        data.fill(0, pixel, pixel + 3);
      }
    }
  }
  if (divider) {
    wall(100, 50, 8, 300);
    wall(492, 50, 8, 300);
    wall(100, 50, 400, 8);
    wall(100, 342, 400, 8);
    wall(divider, 50, 6, 120);
    wall(divider, 200, 6, 150);
  }
  return findFloors({ data, width, height });
}

test("blank page cannot yield a sample twin", () => {
  assert.deepEqual(page().floors, []);
});

test("a doorway is bridged and the split moves with the drawn wall", () => {
  const plan = page(250);
  const floor = plan.floors[0];
  assert.deepEqual(floor, { x: 100, y: 50, width: 400, height: 300 });
  const regions = splitRooms(plan, floor);
  assert.equal(regions.length, 2);
  assert.ok(regions[0].count < regions[1].count);
  const moved = splitRooms(page(350), floor);
  assert.equal(moved.length, 2);
  assert.ok(moved[0].count > moved[1].count);
  assert.equal(matchRecords(moved, floor), null);
});

test("even seven components must match the reviewed layout", () => {
  const regions = Array.from({ length: 7 }, () => ({ cx: 10, cy: 10 }));
  assert.equal(matchRecords(regions, { width: 740, height: 569 }), null);
});

test("the bundled PDF produces the reviewed second floor and seven distinct interiors", async () => {
  const { readFile } = await import("node:fs/promises");
  const { createCanvas } = await import("@napi-rs/canvas");
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const data = new Uint8Array(await readFile(new URL("../public/harbor-house-floor-02.pdf", import.meta.url)));
  const task = getDocument({ data });
  try {
    const page = await (await task.promise).getPage(1);
    const viewport = page.getViewport({ scale: 2000 / page.getViewport({ scale: 1 }).width });
    const canvas = createCanvas(2000, Math.ceil(viewport.height));
    const ctx = canvas.getContext("2d");
    await page.render({ canvasContext: ctx, viewport }).promise;
    const plan = findFloors(ctx.getImageData(0, 0, canvas.width, canvas.height));
    const floor = plan.floors.at(-1);
    assert.ok(floor && Math.abs(floor.x - 104) < 6 && Math.abs(floor.y - 228) < 6);
    const rooms = matchRecords(splitRooms(plan, floor), floor);
    assert.equal(rooms?.length, 7);
    // Points read from the original plan's rooms, mapped onto the vector redraw.
    const probes = [[170,130], [615,140], [170,425], [615,420], [420,102], [415,490], [448,232]]
      .map(([x, y]) => [(56 + x) * viewport.scale, (123 + y) * viewport.scale]);
    const { Path2D } = await import("@napi-rs/canvas");
    for (const [i, [x, y]] of probes.entries()) {
      const hits = rooms.filter(r => ctx.isPointInPath(new Path2D(r.path), x - floor.x, y - floor.y));
      assert.deepEqual(hits.map(r => r.id), [["201"], ["202"], ["203"], ["204"], ["B1"], ["B2"], ["S1"]][i]);
    }
  } finally {
    await task.destroy();
  }
}, 60000);
