const assert = require('node:assert/strict');
const { floorHull, floorEstimate } = require('../webapp/interpolation.js');
const { floorColor, floorMapValue } = require('../webapp/floor.js');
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
assert.equal(floorColor(null, 0, 10), '#c7cfcc');
assert.equal(floorColor(-1, 0, 10), 'rgb(36,89,166)');
assert.equal(floorColor(5, 0, 10), 'rgb(255,224,115)');
assert.equal(floorColor(11, 0, 10), 'rgb(181,31,54)');
assert.ok(Number.isFinite(floorEstimate(points, 5, 5))); // Outside the measured hull
const html = fs.readFileSync('webapp/index.html', 'utf8');
assert.match(html, /id="floor-heat" clip-path="url\(#floor-seating-clip\)"/);
for (const id of ['seat-left', 'seat-left-center', 'seat-right-center', 'seat-right']) {
  assert.ok(html.includes('href="#' + id + '"') && html.includes('id="' + id + '"'));
}
const readJson = path => JSON.parse(fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const plan = readJson('webapp/floor-locations.json');
const data = readJson('webapp/floor-data.json');
const combined = readJson('webapp/combined-data.json');
const bands = readJson('webapp/floor-bands.json');
assert.equal(data.spl_sample_hz, undefined);
assert.ok(data.records.every(record => record.spl === undefined));
for (const session of ['old', 'new']) for (const speaker of ['L', 'R']) {
  const samples = plan.points.map(p => ({
    ...p, value: floorMapValue(plan, data, combined, p.number, session, speaker, 'spl', 1000, bands)
  })).filter(p => Number.isFinite(p.value));
  assert.ok(floorHull(samples).length >= 3);
  for (const p of samples) assert.equal(floorEstimate(samples, p.x, p.y), p.value);
  const estimate = floorEstimate(samples, 750, 950);
  assert.ok(estimate >= Math.min(...samples.map(p => p.value)) && estimate <= Math.max(...samples.map(p => p.value)));
}
console.log('Interpolation checks passed.');
