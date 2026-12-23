/** The hero's short self-playing edit. Every frame is worked out from the time alone, so it can pause anywhere. */

const COLOUR = 600;
const PINS = 1900;
const CLICK = 2700;
const PULL = 3650;
const WALL = 5000;
const SEND = 5500;
const RUN = 9800;
const RUNS = 2;
export const LENGTH = RUN + (RUNS - 1) * (RUN - PINS);

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const between = (t, from, to) => ease(Math.min(1, Math.max(0, (t - from) / (to - from))));

/** How far down the wall its handle sits, clear of the shop's name. */
export const HANDLE_AT = 0.3;

/** Where the cursor waits once the edit is done, next to the wall the visitor can pull. */
export const restBy = ([, y0, x1, y1]) => [x1 + 4, y0 + (y1 - y0) * (HANDLE_AT + 0.05)];

export function attract(ms, shop) {
  const second = ms >= RUN;
  const t = Math.min(RUN, second ? PINS + ((ms - RUN) % (RUN - PINS)) : ms);
  const [x0, y0, x1, y1] = shop.bounds;
  const billed = shop.edit.billed / shop.area;
  const handle = y0 + (y1 - y0) * HANDLE_AT;
  const edge = (share) => [x0 + (x1 - x0) * share, handle];
  const spot = [x0 + (x1 - x0) * 0.45, y0 + (y1 - y0) * 0.68];
  const rest = restBy(shop.bounds);
  const share = t < CLICK ? 1 : billed + (1 - billed) * between(t, PULL, WALL);

  const path = [[1100, second ? rest : [1250, 1080]], [second ? PINS : 1100, second ? rest : [1250, 1080]], [2500, spot], [2800, spot], [3450, edge(billed)], [PULL, edge(billed)]];
  let cursor;
  if (t >= PULL) {
    const [x, y] = edge(share);
    const away = between(t, WALL + 200, WALL + 800);
    cursor = [x + (rest[0] - x) * away, y + (rest[1] - y) * away];
  } else {
    const next = Math.max(1, path.findIndex(([at]) => at > t));
    const [[from, a], [to, b]] = [path[next - 1], path[next]];
    const done = to === from ? 1 : between(t, from, to);
    cursor = a.map((n, i) => n + (b[i] - n) * done);
  }

  return {
    phase: t < COLOUR ? "scan" : second || t >= CLICK ? "ready" : t < PINS ? "read" : "look",
    cursor,
    pressed: (t > 2600 && t < 2800) || (t > 3520 && t < WALL + 80),
    share,
    carded: t >= SEND || (second && t < CLICK),
  };
}
