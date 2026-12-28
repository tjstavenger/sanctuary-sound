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

// The hull is convex and ordered by floorHull. Boundary points count as inside.
function floorInsideHull(hull, x, y) {
  if (hull.length < 3) return false;
  let positive = false, negative = false;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length];
    const cross = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
    if (cross > 1e-8) positive = true;
    if (cross < -1e-8) negative = true;
    if (positive && negative) return false;
  }
  return true;
}

// Markers take precedence over the estimated surface, even when a value is missing.
function floorHoverResult(markers, samples, hull, x, y, inSeating, estimated) {
  let nearest = null, distance = 28 ** 2;
  for (const marker of markers) {
    const d = (marker.x - x) ** 2 + (marker.y - y) ** 2;
    if (d <= distance) { nearest = marker; distance = d; }
  }
  if (nearest) return { ...nearest };
  if (!estimated || !inSeating || !hull.length) return null;
  return { source: floorInsideHull(hull, x, y) ? 'estimated' : 'extrapolated', value: floorEstimate(samples, x, y) };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { floorHull, floorEstimate, floorInsideHull, floorHoverResult };
