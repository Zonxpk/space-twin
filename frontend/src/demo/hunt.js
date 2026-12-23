import { describeUnit, readSpaces, reconcile } from "./plan.js";

export const baht = (n) => `฿${Math.round(n).toLocaleString("en-US")}`;
export const sqm = (n) => `${n} sqm`;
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

/** Everything the landing hero shows, worked out from one saved sample. */
export function buildHunt(sample) {
  const { issues } = reconcile(sample);
  const decisions = Object.fromEntries(issues.map((i) => [i.id, i.options[0].id]));
  const settled = reconcile(sample, { decisions });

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
    };
  });

  return {
    shops,
    halls: readSpaces(sample).filter((s) => !s.lettable).map((s) => s.polygon),
    hunt: shops.filter((s) => s.problem).sort((a, b) => b.money - a.money),
  };
}
