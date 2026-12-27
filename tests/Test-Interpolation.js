const assert = require('node:assert/strict');
const { floorHull, floorEstimate } = require('../webapp/interpolation.js');
const fs = require('node:fs');
const points = [
  { x: 0, y: 0, value: 0 }, { x: 2, y: 0, value: 10 },
  { x: 2, y: 2, value: 20 }, { x: 0, y: 2, value: 10 },
  { x: 1, y: 1, value: 10 }
];
assert.equal(floorHull(points).length, 4);
assert.equal(floorHull([...points, points[0]]).length, 4);
assert.deepEqual(floorHull(points.slice(0, 2)), []);
assert.deepEqual(floorHull([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }]), []);
assert.equal(floorEstimate(points, 0, 0), 0);
assert.equal(floorEstimate(points.slice(0, 4), 1, 1), 10);
assert.equal(floorEstimate([], 0, 0), null);
assert.equal(floorEstimate([{ x: 0, y: 0, value: null }], 0, 0), null);
assert.equal(floorEstimate([{ x: 0, y: 0, value: 2 }, { x: 0, y: 0, value: 4 }], 0, 0), 3);
const readJson = path => JSON.parse(fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const plan = readJson('webapp/floor-locations.json');
const data = readJson('webapp/floor-data.json');
for (const session of ['old', 'new']) for (const speaker of ['L', 'R']) {
  const samples = plan.points.map(p => ({
    ...p, value: data.records.find(r => r.session === session && r.speaker === speaker && r.number === p.number)?.spl['1000']
  })).filter(p => Number.isFinite(p.value));
  assert.ok(floorHull(samples).length >= 3);
  for (const p of samples) assert.equal(floorEstimate(samples, p.x, p.y), p.value);
  const estimate = floorEstimate(samples, 750, 950);
  assert.ok(estimate >= Math.min(...samples.map(p => p.value)) && estimate <= Math.max(...samples.map(p => p.value)));
}
console.log('Interpolation checks passed.');
