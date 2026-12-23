import { COLUMNS } from "./board.js";

const MOVED = { check: "Back to check", doing: "Started", waiting: "Waiting on tenant", done: "Marked as done" };
const BY = "Space Twin";

/** Every time a card changed column. `step` is how many moves the board had once it happened. Moves inside one column are left out. */
function columnChanges(cards, moves) {
  const at = Object.fromEntries(cards.map((c) => [c.id, c.start]));
  return moves.flatMap(({ id, to, at: when }, i) => {
    if (!(id in at) || at[id] === to) return [];
    at[id] = to;
    return [{ id: `move:${i}`, kind: to, title: MOVED[to], by: "You", when, step: i + 1, card: id }];
  });
}

/** What Space Twin found, then where the card began. Only the last of these is a state of the board, so only it has a step. */
function beginning(card) {
  const found = card.past.map(([title, source], i) => ({ id: `past:${i}`, kind: "scan", title, by: BY, source, step: null }));
  if (card.start === "check") return found.map((e, i) => (i === found.length - 1 ? { ...e, kind: "check", step: 0 } : e));
  const { name } = COLUMNS.find((c) => c.id === card.start);
  const start = card.type === "billing"
    ? { title: card.start === "doing" ? "Accepted" : "Settled", by: "You", source: "in Review" }
    : { title: `Starts in ${name}`, by: "Made up", source: "for this demo" };
  return [...found, { id: "start", kind: card.start, step: 0, ...start }];
}

/** The story of one card, oldest first. */
export const cardStory = (card, cards, moves) => [...beginning(card), ...columnChanges(cards, moves).filter((e) => e.card === card.id)];

/** The story of a shop that has no work. */
export const quietStory = (shop) => [
  { id: "read", kind: "scan", title: `${shop.code} read`, by: BY, source: "scan", step: null },
  { id: "area", kind: "scan", title: `Measured ${shop.area} sqm`, by: BY, source: "scan", step: null },
  { id: "fine", kind: "done", title: "No problem found", by: BY, source: "rent roll", step: null },
];

/** The story of the whole floor, oldest first. */
export const floorStory = (cards, moves, shops) => [
  { id: "scan", kind: "scan", title: `${shops} shops traced`, by: BY, source: "scan", step: null },
  { id: "found", kind: "scan", title: `${cards.filter((c) => c.type === "billing").length} problems found`, by: BY, source: "rent roll", step: null },
  { id: "board", kind: "check", title: `${cards.length} jobs on the board`, by: BY, source: "rent roll", step: 0 },
  ...columnChanges(cards, moves),
];

/** The newest event that had happened by a step of the board. Null means now. */
export const currentAt = (events, step) => (step === null ? events.length - 1 : events.findLastIndex((e) => e.step === null || e.step <= step));

export function ago(when, now) {
  const minutes = Math.floor((now - when) / 60_000);
  if (minutes < 1) return "just now";
  return minutes < 60 ? `${minutes} min ago` : `${Math.floor(minutes / 60)} h ago`;
}
