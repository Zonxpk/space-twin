import { AS_OF, describeUnit, reconcile } from "./plan.js";
import { MONTHS, TYPES, day } from "./board.js";

/** Kiosks in the corridor are this small on the plan. Their rate is not compared with the rate of a full shop. */
const KIOSK = 100;
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

/** What the rent roll and the plan know about each shop, by shop id. Every suggested match is accepted. */
export function buildFacts(sample, metres) {
  const { issues } = reconcile(sample, { metres });
  const decisions = Object.fromEntries(issues.map((i) => [i.id, i.options[0].id]));
  const units = reconcile(sample, { metres, decisions }).units.map((unit) => {
    const d = describeUnit(unit);
    const isLet = d.status === "let";
    return {
      id: unit.id,
      code: d.code,
      isLet,
      kiosk: unit.bounds[3] - unit.bounds[1] <= KIOSK,
      name: isLet ? d.tenant : "No tenant",
      category: isLet ? d.category : null,
      area: d.area,
      /** The area the rent is worked out from. */
      basis: isLet ? d.billedArea : d.area,
      rate: isLet ? d.rent / d.billedArea : d.askingRate,
      rent: d.rent,
      ends: isLet ? day(d.expires) : null,
      months: isLet ? d.months : null,
    };
  });
  const full = units.filter((u) => u.isLet && !u.kiosk);
  return new Map(units.map((u) => [u.id, {
    ...u,
    rate: u.rate && Math.round(u.rate),
    market: u.kiosk ? null : Math.round(middle(full.filter((o) => o !== u).map((o) => o.rate))) || null,
  }]));
}

const YEAR = 12;
/** The next twelve months, each with the shops whose lease ends in it, and how many leases end after that. */
export function leaseMonths(facts) {
  const shops = [...facts.values()].filter((s) => s.isLet);
  const [y, m] = AS_OF.split("-").map(Number);
  const months = Array.from({ length: YEAR }, (_, i) => {
    const month = (m - 1 + i) % 12;
    return {
      id: i,
      name: MONTHS[month],
      year: i === 0 || month === 0 ? y + Math.floor((m - 1 + i) / 12) : null,
      shops: shops.filter((s) => s.months === i),
    };
  });
  return { months, later: shops.filter((s) => s.months >= YEAR).length };
}

/** What a shop would pay at another rent per sqm. An empty shop earns nothing now, so all of it is new. */
export function tryRent({ isLet, basis, rate, market }, next) {
  const rent = Math.round(basis * next);
  return {
    rent,
    change: isLet ? rent - Math.round(basis * rate) : rent,
    against: market ? Math.round((next / market - 1) * 100) : null,
  };
}

/** How far the rent slider goes. It always reaches the middle rate. */
export function rentRange({ rate, market }) {
  const [low, high] = [Math.min(rate * 0.7, market ?? rate), Math.max(rate * 1.4, market ?? rate)];
  return { min: Math.floor(low / 50) * 50, max: Math.ceil(high / 50) * 50 };
}

/** The floor in a few numbers, with the open work of each kind and the rent a month it touches. */
export function floorFacts(facts, board) {
  const shops = [...facts.values()];
  const sum = (list, key) => list.reduce((total, item) => total + (item[key] ?? 0), 0);
  const open = [...board.check, ...board.doing, ...board.waiting];
  return {
    rent: sum(shops, "rent"),
    letShare: Math.round((sum(shops.filter((s) => s.isLet), "area") / sum(shops, "area")) * 100),
    kinds: Object.entries(TYPES).map(([id, name]) => {
      const mine = open.filter((c) => c.type === id);
      return { id, name, count: mine.length, money: sum(mine, "monthly") };
    }),
  };
}
