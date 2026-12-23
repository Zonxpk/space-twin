import { baht, sqm, wallRange } from "./hunt.js";
import { boundsOf, size } from "./split.js";

/** Two walls this close are the two faces of one wall, so they move together. */
const WALL = 8.5;
const SAME_WALL = 12;
/** Wide enough for a shop code on a phone. */
const NARROWEST = 142;
const SHALLOWEST = 110;
const SMALLEST_KIOSK = 45;
/** How far a shop front may step into the corridor, and how much clear floor a kiosk keeps around it. */
const STEP_OUT = 22;
const CLEAR = 38;

const round1 = (n) => Math.round(n * 10) / 10;

/** The rooms of one plan before anyone moved a wall. */
export function planOf(shops, halls) {
  const building = boundsOf([...shops.map((s) => s.polygon), ...halls].flat());
  const spans = (hall) => boundsOf(hall)[2] - boundsOf(hall)[0] > (building[2] - building[0]) * 0.9;
  const corridor = halls.findIndex(spans);
  const [, top, , bottom] = boundsOf(halls[corridor]);
  return { shops, halls, building, corridor, top, bottom };
}

/** The sides of a room that run along one axis: 0 for upright walls, 1 for level ones. */
function sides(polygon, axis) {
  return polygon.flatMap((p, i) => {
    const j = (i + 1) % polygon.length;
    const q = polygon[j];
    if (Math.abs(p[axis] - q[axis]) > 1) return [];
    const along = [p[1 - axis], q[1 - axis]].sort((a, b) => a - b);
    return [{ ends: [i, j], at: p[axis], along }];
  });
}
const rooms = ({ shops, halls, corridor }) => [
  ...shops.map((s, i) => ({ list: "shops", i, polygon: s.polygon })),
  ...halls.flatMap((polygon, i) => (i === corridor ? [] : [{ list: "halls", i, polygon }])),
];
const meet = (a, b) => Math.min(a[1], b[1]) - Math.max(a[0], b[0]) > 2;

/** Every side that has to move with this one, through the walls the rooms share. */
function wallWith(all, room, side, axis) {
  const wall = [{ room, side }];
  for (const one of wall) {
    for (const other of all) {
      for (const s of sides(other.polygon, axis)) {
        const known = wall.some((w) => w.room === other && w.side.ends[0] === s.ends[0]);
        if (!known && other !== one.room && Math.abs(s.at - one.side.at) <= SAME_WALL && meet(s.along, one.side.along)) wall.push({ room: other, side: s });
      }
    }
  }
  return wall;
}

/** How far a wall may move, as [least, most]. Null when it is an outer wall of the building. */
function reach(plan, all, wall, axis) {
  const { building, top, bottom } = plan;
  const edges = [building[axis], building[axis + 2]];
  if (wall.some(({ side }) => edges.some((e) => Math.abs(side.at - e) < 3))) return null;
  let [least, most] = [-Infinity, Infinity];
  const within = (at, low, high) => { least = Math.max(least, low - at); most = Math.min(most, high - at); };
  const inCorridor = ({ polygon }) => boundsOf(polygon)[1] > top && boundsOf(polygon)[3] < bottom;
  for (const { room, side } of wall) {
    const { polygon } = room;
    const kiosk = inCorridor(room);
    const small = kiosk ? SMALLEST_KIOSK : axis ? SHALLOWEST : NARROWEST;
    const before = polygon.at(side.ends[0] - 1)[axis];
    const after = polygon[(side.ends[1] + 1) % polygon.length][axis];
    for (const far of [before, after]) {
      const keep = Math.min(small, Math.abs(side.at - far));
      if (side.at > far) within(side.at, far + keep, Infinity);
      else within(side.at, -Infinity, far - keep);
    }
    if (kiosk && axis) within(side.at, top + CLEAR, bottom - CLEAR);
    else if (kiosk) {
      within(side.at, edges[0] + CLEAR, edges[1] - CLEAR);
      for (const other of all.filter((r) => r !== room && inCorridor(r))) {
        const [x0, , x1] = boundsOf(other.polygon);
        if (x0 > side.at) within(side.at, -Infinity, x0 - CLEAR);
        else within(side.at, x1 + CLEAR, Infinity);
      }
    } else if (axis && boundsOf(polygon)[1] < top) within(side.at, -Infinity, top + STEP_OUT);
    else if (axis) within(side.at, bottom - STEP_OUT, Infinity);
  }
  return [Math.min(0, least), Math.max(0, most)];
}

function wallsAt(plan, id, corner) {
  const all = rooms(plan);
  const room = all.find((r) => r.list === "shops" && plan.shops[r.i].id === id);
  return [0, 1].map((axis) => {
    const side = sides(room.polygon, axis).find((s) => s.ends.includes(corner));
    const wall = side && wallWith(all, room, side, axis);
    const range = wall && reach(plan, all, wall, axis);
    return range ? { wall, range } : null;
  });
}

/** Which ways a corner can go: "both", "across", "depth", or null for a corner of the building. */
export function waysOf(plan, id, corner) {
  const [x, y] = wallsAt(plan, id, corner);
  return x && y ? "both" : x ? "across" : y ? "depth" : null;
}

/** The corridor follows shop fronts that moved. */
function corridorFor(original, shops) {
  const polygon = original.halls[original.corridor];
  const [left, top, right, bottom] = boundsOf(polygon);
  const edge = (upper) => shops.flatMap((shop, i) => {
    const was = original.shops[i].bounds;
    const face = upper ? 3 : 1;
    if ((upper ? was[3] > top : was[1] < bottom) || shop.bounds[face] === was[face]) return [];
    const front = sides(shop.polygon, 1).find((s) => s.at === shop.bounds[face]);
    const [y, home] = upper ? [front.at + WALL, top] : [front.at - WALL, bottom];
    return [[[front.along[0], home], [front.along[0], y], [front.along[1], y], [front.along[1], home]]];
  }).sort((a, b) => a[0][0] - b[0][0]).flat();
  return [[left, top], ...edge(true), [right, top], [right, bottom], ...edge(false).reverse(), [left, bottom]];
}

/**
 * The plan with one corner of a shop moved towards `to`. The walls that meet there stay square and move whole,
 * so the shops next door gain or lose the same strip.
 */
export function moveCorner(original, plan, id, corner, to) {
  const walls = wallsAt(plan, id, corner);
  const from = plan.shops.find((s) => s.id === id).polygon[corner];
  const polygons = { shops: plan.shops.map((s) => s.polygon), halls: [...plan.halls] };
  walls.forEach((found, axis) => {
    if (!found) return;
    const by = Math.min(found.range[1], Math.max(found.range[0], to[axis] - from[axis]));
    for (const { room, side } of found.wall) {
      polygons[room.list][room.i] = polygons[room.list][room.i].map((p, i) => (side.ends.includes(i) ? p.map((n, a) => (a === axis ? n + by : n)) : p));
    }
  });
  const shops = plan.shops.map((shop, i) => {
    const polygon = polygons.shops[i];
    if (polygon === shop.polygon) return shop;
    const first = original.shops[i];
    const next = { ...shop, polygon, bounds: boundsOf(polygon), area: round1(first.area * (size(polygon) / size(first.polygon))) };
    const range = first.split && wallRange(next);
    return { ...next, split: range ? { ...first.split, ...range } : null };
  });
  const halls = polygons.halls;
  halls[original.corridor] = corridorFor(original, shops);
  return { ...plan, shops, halls };
}

/** What the moved walls change: each shop's size, and the rent if every tenant keeps the same rate. */
export function describeMove(original, plan, id, split = null) {
  const changed = plan.shops
    .map((now, i) => ({ now, was: original.shops[i] }))
    .filter(({ now, was }) => now.area !== was.area)
    .sort((a, b) => (b.now.id === id) - (a.now.id === id));
  const { code } = plan.shops.find((s) => s.id === id);
  const sizes = changed.map(({ now, was }) => [now.code, `${was.area} → ${sqm(now.area)}`]);
  const rent = Math.round(changed.reduce((sum, { now, was }) => sum + (now.area - was.area) * was.rate, 0));
  const total = rent + (split?.change ?? 0);
  const paid = split || changed.some(({ was }) => was.rate);
  return {
    title: split ? split.card.title : `New walls for ${code}`,
    rows: split ? [...split.card.rows.slice(0, 2), ...sizes.filter(([c]) => c !== code)] : sizes.length ? sizes : [["Measured", sqm(plan.shops.find((s) => s.id === id).area)]],
    value: paid ? `${total < 0 ? "−" : "+"}${baht(Math.abs(total))}` : "No rent changes",
    note: split ? `a month, if ${split.parts[1].code} lets at the middle rate and the others keep theirs` : paid ? "a month, if each tenant keeps the same rent per sqm" : "Nobody pays rent for this space today.",
  };
}
