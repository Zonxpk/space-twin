/** The hero's short self-playing edit. Every frame is worked out from the time alone, so it can pause anywhere. */

const COLOUR = 500;
const PINS = 1250;
export const HIT = 1850;
const AGAIN = 2350;
const ROOM = 3050;
const SLICE = 3400;
const DRAW = 420;
const GRAB = 4550;
const DROP = 6350;
const RUN = 8400;
export const LENGTH = RUN + (RUN - AGAIN);
/** How long one cut takes, from the first touch of the line until the halves lie still. */
export const STRIKE = DRAW + 900;

const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

/** How far down the new wall its handle sits, clear of codes and names. */
export const HANDLE_AT = 0.86;

/** A place for the new wall, from 0 (as far left as it may go) to 1 (as far right). */
export const wallAt = ({ split: { low, high } }, share) => mix(low, high, share);
export const restWall = (room) => wallAt(room, 0.85);
const handleOf = ({ bounds: [, y0, , y1] }, x) => [x, y0 + (y1 - y0) * HANDLE_AT];
export const restBy = (room, x = restWall(room)) => handleOf(room, x).map((n, i) => n + [8, 20][i]);

/** One cut: the line runs down the room, then the halves knock apart and settle. */
export function strike(ms) {
  const after = ms - DRAW;
  return { drawn: smooth(clamp(ms / DRAW)), apart: after > 0 && ms < STRIKE ? 46 * Math.exp(-after / 190) * Math.abs(Math.sin(after / 95)) : 0 };
}

/** Where the new wall is while the cursor drags it: far left, far right, then a little back. */
function dragged(t, room) {
  const stops = [[GRAB + 80, 0.6], [5100, 0.3], [5800, 1], [DROP - 100, 0.85]];
  const next = stops.findIndex(([at]) => at > t);
  if (next === 0) return wallAt(room, 0.6);
  if (next < 0) return restWall(room);
  const [[from, a], [to, b]] = [stops[next - 1], stops[next]];
  return wallAt(room, mix(a, b, smooth((t - from) / (to - from))));
}

export function attract(ms, problem, room) {
  const second = ms >= RUN;
  const t = second ? Math.min(RUN, AGAIN + ms - RUN) : ms;
  const [px, py] = problem.bounds;
  const [, y0, , y1] = room.bounds;
  const pin = [px + 46, py + 52];
  const from = wallAt(room, 0.6);
  const wall = dragged(t, room);
  const [top, bottom] = [[from, y0 + 6], [from, y1]];

  let cursor;
  if (t >= SLICE && t < SLICE + DRAW) {
    cursor = [from, mix(top[1], bottom[1], strike(t - SLICE).drawn)];
  } else if (t >= GRAB) {
    const away = ease(clamp((t - DROP) / 400));
    cursor = handleOf(room, wall).map((n, i) => mix(n, restBy(room)[i], away));
  } else {
    const path = second
      ? [[AGAIN + 100, restBy(room)], [ROOM - 50, top], [SLICE, top]]
      : [[700, [1250, 1000]], [HIT - 80, pin], [AGAIN + 100, pin], [ROOM - 50, top], [SLICE, top]];
    path.push([SLICE + DRAW, bottom], [SLICE + DRAW + 250, bottom], [GRAB - 80, handleOf(room, from)], [GRAB, handleOf(room, from)]);
    const next = path.findIndex(([at]) => at > t);
    if (next <= 0) cursor = path[0][1];
    else {
      const [[a, start], [b, end]] = [path[next - 1], path[next]];
      cursor = start.map((n, i) => mix(n, end[i], ease((t - a) / (b - a))));
    }
  }

  const cutting = t >= SLICE;
  return {
    phase: t < COLOUR ? "scan" : t < PINS ? "read" : t < HIT ? "look" : "ready",
    cursor,
    pressed: (t > HIT - 80 && t < HIT + 90) || (t > ROOM - 40 && t < ROOM + 90) || (t > SLICE - 30 && t < SLICE + DRAW) || (t > GRAB && t < DROP),
    found: t >= HIT,
    room: second || t >= ROOM,
    cut: cutting || (second && t < AGAIN + 260) ? wall : null,
    ...(cutting ? strike(t - SLICE) : { drawn: second ? 0.999 * (1 - smooth(clamp((t - AGAIN) / 260))) : 0, apart: 0 }),
  };
}
