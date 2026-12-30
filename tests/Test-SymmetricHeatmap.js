const assert = require('node:assert/strict');
const fs = require('node:fs');
const { floorSamples, floorMapValue, floorPointLabel } = require('../webapp/floor.js');
const read = path => JSON.parse(fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const plan = read('webapp/floor-locations.json');
const data = read('webapp/floor-data.json');
const combined = read('webapp/combined-data.json');
const bands = read('webapp/floor-bands.json');
const original = JSON.stringify({ plan, data });
const valueAt = (number, side) => floorMapValue(plan, data, combined, number, 'old', side, 'spl', 1000, bands);
for (const side of ['L', 'R']) {
  const plain = floorSamples(plan, side, valueAt);
  assert.equal(plain.length, plan.points.length);
  assert.ok(plain.every(p => p.source === 'measured'));
  const samples = floorSamples(plan, side, valueAt, true);
  const mirrored = samples.filter(p => p.source === 'mirrored');
  assert.ok(mirrored.length > 0);
  for (const p of mirrored) {
    const source = plan.points.find(q => q.number === p.number);
    assert.equal(p.x, 2 * plan.symmetry.axis_x - source.x);
    assert.equal(p.y, source.y);
    assert.equal(p.speaker, side === 'L' ? 'R' : 'L');
    assert.equal(p.value, valueAt(p.number, p.speaker));
  }
}
const small = { width: 20, symmetry: { axis_x: 10 }, points: [
  { number: 1, x: 2, y: 3 }, { number: 2, x: 18, y: 3 }, { number: 3, x: 10, y: 4 }
] };
assert.equal(floorSamples(small, 'L', n => n, true).length, 3);
assert.equal(floorSamples(small, 'L', () => null, true).length, 0);
assert.equal(floorSamples({ ...small, symmetry: null }, 'L', n => n, true).length, 3);
assert.equal(floorSamples(plan, 'LR', () => 1, true).filter(p => p.source === 'mirrored').length, plan.points.length);
assert.equal(JSON.stringify({ plan, data }), original);
const html = fs.readFileSync('webapp/index.html', 'utf8');
assert.match(html, /type="checkbox" id="floor-symmetry"(?![^>]*checked)/);
assert.match(html, /id="floor-mirrored-points"/);
assert.match(html, /Measured value \(circle\)/);
assert.match(html, /Calculated value or difference \(square\)/);
assert.match(html, /Mirrored estimate \(outlined dashed diamond\)/);
assert.match(html, /opposite speaker's value from the same numbered measurement point/);
assert.match(html, /not represent measurements from the opposite side of the room/);
assert.equal(floorPointLabel(10), 'Point 10 · Tech alcove area (not a seating location)');
console.log('Symmetric heatmap checks passed.');
