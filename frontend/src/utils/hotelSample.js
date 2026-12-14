// Manually reviewed positions, in floor-relative fractions. These anchors
// associate fictional records with regions, never supply geometry.
const records = [
  ["201", .20, .22, "Guest room", "Turnover"],
  ["202", .84, .23, "Guest room", "Ready"],
  ["203", .20, .71, "Guest room", "Occupied"],
  ["204", .84, .73, "Guest room", "Inspect"],
  ["B1", .57, .18, "Bathroom", "Ready"],
  ["B2", .57, .85, "En-suite", "Turnover"],
  ["S1", .57, .52, "Stairs & landing", "Ready"],
];

export const types = [...new Set(records.map(r => r[3])), "Service", "Other"];
export const actions = {
  Turnover: "Housekeeping · Change linen and replenish supplies.",
  Inspect: "Supervisor · Check the space before releasing it.",
  Ready: "Front desk · No outstanding service tasks.",
  Occupied: "Guest services · Confirm access before entering.",
  Maintenance: "Engineering · Resolve the issue before release.",
};

export function matchRecords(regions, floor) {
  const remaining = new Set(regions);
  if (remaining.size !== records.length) return null;
  const rooms = [];
  for (const [id, x, y, type, status] of records) {
    const region = [...remaining].find(r => Math.hypot(r.cx / floor.width - x, r.cy / floor.height - y) < .105);
    if (!region) return null;
    remaining.delete(region);
    rooms.push({
      ...region, id, type, status, area: "",
      name: type === "Guest room" ? "Room " + id : type,
      source: type === "Guest room" ? "Guest room" : id === "S1" ? "Landing" : type,
    });
  }
  return rooms;
}
