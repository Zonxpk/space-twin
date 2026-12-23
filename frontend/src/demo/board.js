import { AS_OF, describeUnit, monthsUntil, reconcile } from "./plan.js";
import { baht, describeIssue, months, sqm } from "./hunt.js";

export const COLUMNS = [
  { id: "check", name: "To check" },
  { id: "doing", name: "Doing" },
  { id: "waiting", name: "Waiting on tenant", short: "Waiting" },
  { id: "done", name: "Done" },
];
export const DOING_LIMIT = 3;
export const TYPES = { billing: "Billing", renew: "Renewal", fill: "Empty shop" };
const RENEW_WITHIN = 6;

/** The button that moves a card on from each column. */
export const ACTIONS = {
  check: ["Accept and start", "doing"],
  doing: ["Sent, now waiting", "waiting"],
  waiting: ["Mark as done", "done"],
  done: ["Open it again", "check"],
};

/** Made-up progress for the known work, so the sample board does not open as one long column. */
const SAMPLE_START = { renew: ["check", "doing", "waiting", "waiting"], fill: ["doing"] };

/** Written out because browsers and the build shorten September differently, and prebuilt pages must match. */
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const day = (date) => {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
export const RENT_ROLL_DATE = day(AS_OF);

const BILLING = {
  area: ({ row }) => [`Check the area billed for ${row.code}`, "Open the lease and see how it defines area. Change the bill only if the lease supports it."],
  label: ({ row }) => [`Confirm this shop is ${row.code}`, "Check the sign on site, then link the shop to its rent roll row."],
  merged: ({ row, partner }) => [`Settle ${row.code} and ${partner.code}`, "Ask the tenant if both codes are one shop. If so, keep one row."],
  norecord: ({ unit }) => [`Find a record for ${unit.label ?? "this space"}`, "Ask the site team if this space can be let, then add it to the rent roll or mark it as not for letting."],
  nospace: ({ row }) => [`Find ${row.code} on the plan`, "Check if the shop moved or closed, then correct the rent roll."],
};

/** How Space Twin got to each finding, as [what, from where]. */
const PAST = {
  area: ({ unit, row }) => {
    const gap = Math.round((unit.area - row.billedArea) * 10) / 10;
    return [[`${row.code} read`, "scan"], [`Measured ${sqm(unit.area)}`, "scan"], [`${sqm(Math.abs(gap))} ${gap > 0 ? "not billed" : "too much billed"}`, "rent roll"]];
  },
  label: ({ unit, row }) => [["Label too worn", "scan"], [`Measured ${sqm(unit.area)}`, "scan"], [`Area fits ${row.code}`, "rent roll"]],
  merged: ({ unit, row, partner }) => [[`${row.code} read`, "scan"], [`Measured ${sqm(unit.area)}`, "scan"], [`Fits ${row.code} and ${partner.code}`, "rent roll"]],
  norecord: ({ unit }) => [["Space traced", "scan"], [`Measured ${sqm(unit.area)}`, "scan"], ["No row for it", "rent roll"]],
  nospace: ({ row }) => [[`${row.code} is listed`, "rent roll"], ["No space fits it", "scan"]],
};

function billingCard(issue) {
  const [title, next] = BILLING[issue.kind](issue);
  const { rows, value, note } = describeIssue(issue);
  return {
    id: issue.id,
    type: "billing",
    shop: issue.unit?.id ?? null,
    code: issue.row?.code ?? issue.unit.label ?? "?",
    who: issue.row?.tenant ?? "No tenant on record",
    title, rows, value, note, next,
    past: PAST[issue.kind](issue),
    money: Math.abs(issue.monthly ?? 0),
    monthly: Math.abs(issue.monthly ?? 0),
    start: !issue.decision ? "check" : issue.decision === "raise" ? "doing" : "done",
  };
}

function renewCard({ unit, d, row }, i) {
  return {
    id: `renew:${row.code}`,
    type: "renew",
    shop: unit.id,
    code: row.code,
    who: row.tenant,
    title: `Renew ${row.tenant}`,
    rows: [["Lease ends", day(row.expires)], ["Time left", months(monthsUntil(row.expires))], ["Billed area", sqm(d.billedArea)]],
    value: baht(d.rent),
    note: "a month ends with this lease",
    monthly: d.rent,
    next: "Ask the tenant if they plan to stay, then agree the new rent and dates.",
    past: [[`Measured ${sqm(d.area)}`, "scan"], [`Lease ends ${day(row.expires)}`, "rent roll"]],
    due: day(row.expires),
    start: SAMPLE_START.renew[i] ?? "check",
  };
}

function fillCard({ unit, d, row }, i) {
  return {
    id: `fill:${row.code}`,
    type: "fill",
    shop: unit.id,
    code: row.code,
    who: "Empty",
    title: `Find a tenant for ${row.code}`,
    rows: [["Measured", sqm(d.area)], ["Asking rent per sqm", baht(row.rate)]],
    value: baht(d.area * row.rate),
    note: "a month at the asking rent",
    monthly: d.area * row.rate,
    past: [[`Measured ${sqm(d.area)}`, "scan"], ["No tenant", "rent roll"]],
    next: "List the shop with its measured area and asking rent, then book viewings.",
    start: SAMPLE_START.fill[i] ?? "check",
  };
}

/** Every piece of work in one sample: billing problems by money, renewals by date, then empty shops by rent. */
export function buildCards(sample, { metres, decisions = {} } = {}) {
  const { issues } = reconcile(sample, { metres, decisions });
  // A lease still ends while its label is in doubt, so its shop is found with every suggestion accepted.
  const accepted = Object.fromEntries(issues.map((i) => [i.id, i.options[0].id]));
  const units = reconcile(sample, { metres, decisions: accepted }).units
    .filter((unit) => unit.rows.length)
    .map((unit) => ({ unit, d: describeUnit(unit), row: unit.rows[0] }));

  const billing = issues.map(billingCard).sort((a, b) => b.money - a.money);
  const renew = units
    .filter(({ row }) => row.tenant && monthsUntil(row.expires) <= RENEW_WITHIN)
    .sort((a, b) => a.row.expires.localeCompare(b.row.expires))
    .map(renewCard);
  const fill = units
    .filter(({ row }) => !row.tenant)
    .sort((a, b) => b.d.area * b.row.rate - a.d.area * a.row.rate)
    .map(fillCard);
  return [...billing, ...renew, ...fill];
}

/**
 * The board is the starting columns plus a list of moves, so undo drops the last move and reset drops them all.
 * A move is `{ id, to, before }`: `before` is a card id, or null for the end of the column. Without it the card goes on top.
 */
export function layOut(cards, moves = []) {
  const board = Object.fromEntries(COLUMNS.map((c) => [c.id, cards.filter((card) => card.start === c.id)]));
  for (const { id, to, before } of moves) {
    const from = Object.values(board).find((list) => list.some((c) => c.id === id));
    if (!from) continue;
    const [card] = from.splice(from.findIndex((c) => c.id === id), 1);
    const at = before === undefined ? 0 : board[to].findIndex((c) => c.id === before);
    board[to].splice(at < 0 ? board[to].length : at, 0, card);
  }
  return board;
}

/** One pin per card, so a shop with two jobs carries two pins. */
export const pinsFor = (board) =>
  COLUMNS.flatMap(({ id }) => board[id].filter((c) => c.shop).map((c) => ({ id: c.id, shop: c.shop, status: id })));

const AT_REST = 3;
/**
 * Which cards of one column are on show. With a shop picked, its own work stays and the rest folds into “+n”.
 * With one kind of work picked, that kind stays instead.
 * With nothing picked, a long column shows its first cards. A fold always hides at least two when nothing is picked.
 */
export function fold(list, focus, open = false) {
  if (open) return { shown: list, rest: [] };
  if (!focus) return list.length > AT_REST + 1 ? { shown: list.slice(0, AT_REST), rest: list.slice(AT_REST) } : { shown: list, rest: [] };
  const mine = (c) => focus.type ? c.type === focus.type : c.id === focus.card || (c.shop !== null && c.shop === focus.shop);
  return { shown: list.filter(mine), rest: list.filter((c) => !mine(c)) };
}
