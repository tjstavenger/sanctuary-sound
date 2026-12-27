/* Spatial estimates in annotated-plan pixel coordinates. */
function floorHull(points) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
    .filter((p, i, all) => !i || p.x !== all[i - 1].x || p.y !== all[i - 1].y);
  if (sorted.length < 3) return [];
  const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const half = list => {
    const result = [];
    for (const p of list) {
      while (result.length > 1 && cross(result.at(-2), result.at(-1), p) <= 0) result.pop();
      result.push(p);
    }
    return result.slice(0, -1);
  };
  const hull = [...half(sorted), ...half([...sorted].reverse())];
  return hull.length >= 3 ? hull : [];
}

function floorEstimate(points, x, y) {
  let weighted = 0, weights = 0, exact = 0, count = 0;
  for (const p of points) {
    if (!Number.isFinite(p.value)) continue;
    const distanceSquared = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (distanceSquared === 0) { exact += p.value; count++; continue; }
    const weight = 1 / distanceSquared;
    weighted += weight * p.value;
    weights += weight;
  }
  return count ? exact / count : weights ? weighted / weights : null;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { floorHull, floorEstimate };
