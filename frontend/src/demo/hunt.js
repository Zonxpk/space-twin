import { describeUnit, readSpaces, reconcile } from "./plan.js";

export const baht = (n) => `฿${Math.round(n).toLocaleString("en-US")}`;
export const sqm = (n) => `${n} sqm`;
/** The letter most codes on a floor start with, such as "G-". A small plan leaves it out. */
export function sharedStart(codes) {
  const starts = codes.map((c) => c.match(/^[A-Z]+-(?=\d)/)?.[0]).filter(Boolean);
  return starts.find((a) => starts.filter((b) => b === a).length > codes.length / 2) ?? "";
}
export const months = (n) => `${n} ${n === 1 ? "month" : "months"}`;

const TYPES = {
  "Food & drink": "food",
  Fashion: "style",
  Lifestyle: "style",
  Services: "care",
  Fitness: "care",
  Supermarket: "family",
  Kids: "family",
};

const EMPTY = { tone: "empty", name: "No tenant" };

/** What the plan can be coloured by. Each lens names its key and picks a tone for a let shop. */
export const LENSES = [
  {
    id: "type",
    name: "Shop type",
    key: [
      { tone: "food", name: "Food" },
      { tone: "style", name: "Fashion, home" },
      { tone: "care", name: "Health, care" },
      { tone: "family", name: "Grocery, kids" },
      EMPTY,
    ],
    tone: (d) => TYPES[d.category],
  },
  {
    id: "rent",
    name: "Rent",
    key: [
      { tone: "step1", name: "Under ฿50k a month" },
      { tone: "step2", name: "฿50k to ฿110k" },
      { tone: "step3", name: "Over ฿110k" },
      EMPTY,
    ],
    tone: (d) => (d.rent < 50_000 ? "step1" : d.rent <= 110_000 ? "step2" : "step3"),
  },
  {
    id: "lease",
    name: "Lease left",
    key: [
      { tone: "soon", name: "6 months or less" },
      { tone: "mid", name: "7 to 18 months" },
      { tone: "late", name: "Over 18 months" },
      EMPTY,
    ],
    tone: (d) => (d.months <= 6 ? "soon" : d.months <= 18 ? "mid" : "late"),
  },
];

const FINDINGS = {
  area: ({ unit, row, monthly }) => ({
    title: `${row.code} ${row.tenant}`,
    rows: [["Billed", sqm(row.billedArea)], ["Measured", sqm(unit.area)]],
    bars: [row.billedArea, unit.area],
    value: baht(Math.abs(monthly)),
    note: `a month, possibly ${monthly > 0 ? "unbilled" : "overbilled"}`,
  }),
  label: ({ unit, row }) => ({
    title: `Probably ${row.code} ${row.tenant}`,
    rows: [["Measured", sqm(unit.area)], [`${row.code} billed`, sqm(row.billedArea)]],
    value: "Label unreadable",
    note: "The scan is too worn here, so the area gave it away.",
  }),
  merged: ({ unit, row, partner }) => ({
    title: `Is ${partner.code} part of ${row.code}?`,
    rows: [["Measured as one", sqm(unit.area)], [`${row.code} billed`, sqm(row.billedArea)], [`${partner.code} billed`, sqm(partner.billedArea)]],
    value: "Two rows, one space",
    note: `The rent roll splits ${row.tenant} into two codes. The plan shows one space.`,
  }),
  norecord: ({ unit }) => ({
    title: `${unit.label ?? "This space"} has no record`,
    rows: [["Measured", sqm(unit.area)], ["On the rent roll", "No"]],
    value: "Nobody is billed",
    note: "It is drawn on the plan, but no row matches it.",
  }),
  nospace: ({ row }) => ({
    title: `${row.code} is not on the plan`,
    rows: [["Billed", sqm(row.billedArea)], ["On the plan", "No"]],
    value: "No space found",
    note: "The rent roll lists it, but no space on the plan fits.",
  }),
};
export const describeIssue = (issue) => FINDINGS[issue.kind](issue);

function shopCard(unit, d) {
  const read = unit.confidence ? [["Label read with", `${Math.round(unit.confidence * 100)}% confidence`]] : [];
  if (d.status !== "let") {
    return { title: `${d.code} is empty`, rows: [["Measured", sqm(d.area)], ...read], value: baht(d.askingRate), note: "asking rent per sqm" };
  }
  return {
    title: `${d.code} ${d.tenant}`,
    rows: [["Measured", sqm(d.area)], ["Lease left", months(d.months)], ...read],
    value: baht(d.rent),
    note: "billed a month",
  };
}

/** The part of the scan that holds shops and corridors, with a small margin. */
export function frameOf(shops, halls) {
  const points = [...shops.map((s) => s.polygon), ...halls].flat();
  const [xs, ys] = [0, 1].map((i) => points.map((p) => p[i]));
  const [x, y] = [Math.min(...xs) - 20, Math.min(...ys) - 20];
  return [x, y, Math.max(...xs) + 20 - x, Math.max(...ys) + 20 - y];
}

const NARROWEST = 90;
/** Where a new wall may go. It stays left of any inside corner, so both halves keep a front on the corridor. */
export function wallRange({ polygon, bounds: [x0, , x1] }) {
  const corners = polygon.map(([x]) => x).filter((x) => x > x0 + 1 && x < x1 - 1);
  const [low, high] = [x0 + NARROWEST, Math.min(x1 - NARROWEST, ...corners.map((x) => x - NARROWEST * 0.65))];
  return high - low > 40 ? { low, high } : null;
}
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

/** Everything the landing hero shows, worked out from one saved sample. */
export function buildHunt(sample, metres) {
  const { issues } = reconcile(sample, { metres });
  const decisions = Object.fromEntries(issues.map((i) => [i.id, i.options[0].id]));
  const settled = reconcile(sample, { metres, decisions });

  const rates = settled.units.filter((u) => describeUnit(u).status === "let" && u.bounds[3] - u.bounds[1] > 100);
  const shops = settled.units.map((unit) => {
    const d = describeUnit(unit);
    const issue = issues.find((i) => i.unit?.id === unit.id);
    return {
      id: unit.id,
      polygon: unit.polygon,
      bounds: unit.bounds,
      area: unit.area,
      code: d.code,
      readable: Boolean(unit.label),
      name: d.tenant ?? (d.status === "vacant" && !issue ? "Empty" : null),
      tones: Object.fromEntries(LENSES.map((lens) => [lens.id, d.status === "let" ? lens.tone(d) : "empty"])),
      problem: Boolean(issue),
      card: issue ? describeIssue(issue) : shopCard(unit, d),
      money: issue?.monthly ?? 0,
      /** Rent per sqm that someone pays today. */
      rate: d.status === "let" ? unit.rows[0].rate : 0,
      billed: unit.polygon.length === 4 && unit.rows.length === 1 ? unit.rows[0].billedArea : null,
      split: d.status === "let" && !issue && wallRange(unit)
        ? { ...wallRange(unit), rate: unit.rows[0].rate, market: middle(rates.filter((u) => u !== unit).map((u) => u.rows[0].rate)), tenant: d.tenant, months: d.months }
        : null,
    };
  });

  return {
    shops,
    halls: readSpaces(sample).filter((s) => !s.lettable).map((s) => s.polygon),
    hunt: shops.filter((s) => s.problem).sort((a, b) => Math.abs(b.money) - Math.abs(a.money)),
  };
}
