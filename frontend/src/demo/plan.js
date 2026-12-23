// Fixed rules that run in the browser over the saved OCR and tracing results.

export const AS_OF = "2026-12-01";
export const AREA_TOLERANCE = 0.05;
const LINK_TOLERANCE = 0.05;
const MERGE_TOLERANCE = 0.03;

const UNIT_CODE = /^[A-Z][A-Z0-9]?-\d{2}$/;
const PRINTED_AREA = /^(\d+(?:\.\d+)?)\s*sqm$/i;

const round1 = (n) => Math.round(n * 10) / 10;
const gap = (a, b) => a / b - 1;

export function polygonArea(points) {
  let sum = 0;
  points.forEach(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    sum += x * ny - nx * y;
  });
  return Math.abs(sum) / 2;
}

export function readSpaces(sample, metres = sample.dimension.metres) {
  const pxPerMetre = (sample.dimension.x1 - sample.dimension.x0) / metres;
  return sample.regions.map((region, index) => {
    const tokens = region.tokens.map((n) => sample.tokens[n]);
    const code = tokens.find((t) => UNIT_CODE.test(t.text));
    const printed = tokens.find((t) => PRINTED_AREA.test(t.text));
    const pixels = polygonArea(region.polygon) - region.holes.reduce((sum, hole) => sum + polygonArea(hole), 0);
    const xs = region.polygon.map((p) => p[0]);
    const ys = region.polygon.map((p) => p[1]);
    return {
      id: `space-${index}`,
      polygon: region.polygon,
      holes: region.holes,
      bounds: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      lettable: Boolean(code || printed),
      label: code?.text ?? null,
      confidence: code?.confidence ?? null,
      misread: code ? null : (tokens.find((t) => t !== printed)?.text ?? null),
      name: code || printed ? null : (tokens[0]?.text ?? "Unlabelled"),
      anchor: tokens.length ? tokens[0].box : null,
      printedArea: printed ? Number(printed.text.match(PRINTED_AREA)[1]) : null,
      area: round1(pixels / pxPerMetre ** 2),
    };
  });
}

function suggestRow(space, rows) {
  const ranked = rows
    .map((row) => ({ row, difference: Math.abs(gap(space.area, row.billedArea)) }))
    .sort((a, b) => a.difference - b.difference);
  return ranked[0]?.difference <= LINK_TOLERANCE ? ranked[0] : null;
}

/**
 * Links spaces on the plan to rent-roll rows and lists what a person has to settle.
 * `decisions` maps an issue id to the id of the chosen option.
 */
export function reconcile(sample, { metres, decisions = {} } = {}) {
  const spaces = readSpaces(sample, metres).filter((s) => s.lettable);
  const rows = sample.rentRoll;
  const free = new Set(rows);
  const issues = [];

  const units = spaces.map((space) => {
    const row = space.label ? rows.find((r) => r.code === space.label) : undefined;
    if (row) free.delete(row);
    return { ...space, code: space.label, rows: row ? [row] : [], linkedBy: row ? "label" : null, notLettable: false };
  });

  for (const unit of units.filter((u) => !u.rows.length && !u.label)) {
    const match = suggestRow(unit, [...free]);
    if (!match) continue;
    free.delete(match.row);
    const id = `label:${unit.id}`;
    issues.push({ id, kind: "label", unit, row: match.row, difference: match.difference });
    unit.suggested = match.row;
    if (decisions[id] === "link") Object.assign(unit, { code: match.row.code, rows: [match.row], linkedBy: "you" });
  }

  for (const unit of units.filter((u) => u.rows.length)) {
    const [row] = unit.rows;
    const difference = gap(unit.area, row.billedArea);
    if (Math.abs(difference) <= AREA_TOLERANCE) continue;
    const partner = [...free].find(
      (r) => r.tenant && r.tenant === row.tenant && Math.abs(gap(unit.area, r.billedArea + row.billedArea)) <= MERGE_TOLERANCE,
    );
    if (partner) {
      free.delete(partner);
      const id = `merged:${row.code}`;
      issues.push({ id, kind: "merged", unit, row, partner, difference });
      if (decisions[id] === "combine") unit.rows = [row, partner];
      else unit.orphan = partner;
    } else {
      const id = `area:${row.code}`;
      issues.push({ id, kind: "area", unit, row, difference, monthly: Math.round((unit.area - row.billedArea) * row.rate) });
      unit.raised = decisions[id] === "raise";
    }
  }

  for (const unit of units.filter((u) => !u.rows.length && !u.suggested)) {
    const id = `norecord:${unit.id}`;
    issues.push({ id, kind: "norecord", unit });
    unit.notLettable = decisions[id] === "exclude";
    unit.unlet = decisions[id] === "include";
  }

  for (const row of free) issues.push({ id: `nospace:${row.code}`, kind: "nospace", row });

  return {
    units,
    issues: issues.map((issue) => ({ ...issue, options: OPTIONS[issue.kind](issue), decision: decisions[issue.id] ?? null })),
    unplaced: [...free],
  };
}

const OPTIONS = {
  label: ({ row }) => [
    { id: "link", label: `Link to ${row.code}` },
    { id: "skip", label: "Leave unlinked" },
  ],
  area: () => [
    { id: "raise", label: "Raise for lease check" },
    { id: "keep", label: "Keep billed area" },
  ],
  merged: ({ row, partner }) => [
    { id: "combine", label: `Combine ${row.code} and ${partner.code}` },
    { id: "keep", label: "Keep two rows" },
  ],
  norecord: () => [
    { id: "include", label: "Count as unlet space" },
    { id: "exclude", label: "Not for letting" },
  ],
  nospace: () => [
    { id: "raise", label: "Raise for lease check" },
    { id: "keep", label: "Keep the row" },
  ],
};

const isLet = (unit) => unit.rows.some((r) => r.tenant);
const monthlyRent = (unit) => unit.rows.reduce((sum, r) => sum + (r.tenant ? r.billedArea * r.rate : 0), 0);

export function monthsUntil(date, from = AS_OF) {
  const [y, m] = date.split("-").map(Number);
  const [fy, fm] = from.split("-").map(Number);
  return (y - fy) * 12 + (m - fm);
}

export function describeUnit(unit) {
  const rent = monthlyRent(unit);
  const first = unit.rows[0];
  return {
    id: unit.id,
    code: unit.code ?? "Unread label",
    status: unit.notLettable ? "excluded" : unit.unlet ? "vacant" : !unit.rows.length ? "unlinked" : isLet(unit) ? "let" : "vacant",
    tenant: first?.tenant ?? null,
    category: first?.category ?? null,
    expires: first?.expires ?? null,
    months: first?.expires ? monthsUntil(first.expires) : null,
    area: unit.area,
    printedArea: unit.printedArea,
    billedArea: unit.rows.length ? round1(unit.rows.reduce((sum, r) => sum + r.billedArea, 0)) : null,
    rent: Math.round(rent),
    rentPerSqm: rent ? Math.round(rent / unit.area) : null,
    askingRate: first && !first.tenant ? first.rate : null,
    raised: Boolean(unit.raised),
  };
}

export function summarise({ units, issues }) {
  const rows = units.map(describeUnit).filter((u) => u.status !== "excluded");
  const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);
  const let_ = rows.filter((u) => u.status === "let");
  const vacant = rows.filter((u) => u.status === "vacant");
  const raised = issues.filter((i) => i.kind === "area" && i.decision === "raise");
  return {
    area: round1(sum(rows, (u) => u.area)),
    letArea: round1(sum(let_, (u) => u.area)),
    occupancy: sum(let_, (u) => u.area) / sum(rows, (u) => u.area),
    monthlyRent: sum(let_, (u) => u.rent),
    vacantRent: Math.round(sum(vacant, (u) => u.area * u.askingRate)),
    vacant,
    expiring: let_.filter((u) => u.months <= 6).sort((a, b) => a.months - b.months),
    underBilled: sum(raised.filter((i) => i.monthly > 0), (i) => i.monthly),
    overBilled: -sum(raised.filter((i) => i.monthly < 0), (i) => i.monthly),
    raised,
    open: issues.filter((i) => !i.decision).length,
  };
}

const csvCell = (value) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export function toCsv(result) {
  const head = ["Unit", "Status", "Tenant", "Plan area sqm", "Billed area sqm", "Monthly rent THB", "Lease ends", "Raised for lease check"];
  const body = result.units.map(describeUnit).map((u) => [
    u.code, u.status, u.tenant, u.area, u.billedArea, u.rent || "", u.expires, u.raised ? "yes" : "",
  ]);
  return [head, ...body].map((line) => line.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
