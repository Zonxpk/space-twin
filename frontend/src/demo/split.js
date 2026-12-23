import { baht, months, sqm } from "./hunt.js";

/** Neighbouring shops on the scan stand about this far apart. */
const WALL = 8;

/** The part of a polygon on one side of an upright line. */
function side(polygon, x, left) {
  const inside = ([px]) => (left ? px <= x : px >= x);
  return polygon.flatMap((p, i) => {
    const q = polygon[(i + 1) % polygon.length];
    const out = inside(p) ? [p] : [];
    if (inside(p) !== inside(q)) out.push([x, p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0])]);
    return out;
  });
}
export const size = (polygon) => Math.abs(polygon.reduce((sum, [x, y], i) => {
  const [nx, ny] = polygon[(i + 1) % polygon.length];
  return sum + x * ny - nx * y;
}, 0)) / 2;
export const boundsOf = (polygon) => {
  const [xs, ys] = [0, 1].map((i) => polygon.map((p) => p[i]));
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

/**
 * One shop cut in two by an upright wall at `x`. The tenant keeps the left part at the same rent per sqm,
 * and the right part becomes a new shop to let at the mall's middle rent per sqm.
 */
export function splitShop(shop, x) {
  const { rate, market, tenant, months: left } = shop.split;
  const share = size(side(shop.polygon, x, true)) / size(shop.polygon);
  const kept = Math.round(shop.area * share * 10) / 10;
  const freed = Math.round((shop.area - kept) * 10) / 10;
  const part = (key, polygon, area, rest) => ({
    ...shop, id: `${shop.id}:${key}`, of: shop.id, code: `${shop.code}${key.toUpperCase()}`, polygon, bounds: boundsOf(polygon), area, labelAt: 0.34, ...rest,
  });
  const parts = [
    part("a", side(shop.polygon, x - WALL / 2, true), kept),
    part("b", side(shop.polygon, x + WALL / 2, false), freed, { name: "To let", tones: Object.fromEntries(Object.keys(shop.tones).map((lens) => [lens, "empty"])) }),
  ];
  const change = Math.round(freed * (market - rate));
  return {
    parts,
    change,
    card: {
      title: `Split ${shop.code} in two`,
      rows: [[`${parts[0].code}, ${tenant}`, sqm(kept)], [`${parts[1].code}, to let`, sqm(freed)], ["Lease left", months(left)]],
      value: `${change < 0 ? "−" : "+"}${baht(Math.abs(change))}`,
      note: `a month, if ${parts[1].code} lets at ${baht(market)} per sqm, the middle rate here`,
    },
  };
}
