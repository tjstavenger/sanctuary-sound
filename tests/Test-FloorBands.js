const assert = require('node:assert/strict');
const fs = require('node:fs');
const { floorMapValue, floorBandValue } = require('../webapp/floor.js');
const { floorHull } = require('../webapp/interpolation.js');
const read = path => JSON.parse(fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const bands = read('webapp/floor-bands.json');
assert.deepEqual(bands.bands.map(b => b.id), ['bass', 'mid', 'treble', 'full']);
assert.ok(bands.bands[3].effective_hz[1] > 19000);
assert.deepEqual(bands.bands[0].effective_hz, [150, 250]);
assert.equal(bands.bands[3].effective_hz[0], 150);
assert.ok(Math.abs(bands.bands[3].effective_hz[1] - 19999.87793) < 0.00001);
assert.equal(bands.records.length, 60);
for (const r of bands.records) {
  for (const b of bands.bands) {
    assert.ok(Number.isFinite(r.values[b.id]), `${r.session} ${r.speaker} ${r.number} ${b.id} missing`);
  }
}
const actualPlan = read('webapp/floor-locations.json');
const actualData = read('webapp/floor-data.json');
const actualCombined = read('webapp/combined-data.json');
for (const session of ['old', 'new']) {
  for (const band of bands.bands) {
    const samples = actualPlan.points.map(p => ({ ...p,
      value: floorMapValue(actualPlan, actualData, actualCombined, p.number, session, 'LR', 'spl', band.id, bands)
    })).filter(p => Number.isFinite(p.value));
    assert.equal(samples.length, actualPlan.points.length);
    assert.ok(floorHull(samples).length >= 3, `${session} ${band.id} heatmap lacks coverage`);
  }
}
const plan = { placement_status: 'unconfirmed', points: [{ number: 1 }],
  physical_mapping: { status: 'unconfirmed', matches: [] } };
const fixture = { bands: [{ id: 'mid' }], records: [
  { session: 'old', speaker: 'L', number: 1, values: { mid: 2 } },
  { session: 'new', speaker: 'L', number: 1, values: { mid: 5 } },
  { session: 'new', speaker: 'LR', number: 1, values: { mid: null } }
] };
const value = session => floorMapValue(plan, {}, {}, 1, session, 'L', 'spl', 'mid', fixture);
assert.equal(value('old'), 2);
assert.equal(value('new'), 5);
assert.equal(value('difference'), null);
assert.equal(floorBandValue(fixture, 'new', 'LR', 1, 'mid'), null);
plan.placement_status = 'confirmed';
plan.physical_mapping = { status: 'confirmed', evidence: 'Synthetic mapping',
  matches: [{ point: 1, old_number: 1, new_number: 1 }] };
assert.equal(value('difference'), 3);
assert.equal(floorMapValue(plan, {}, {}, 1, 'old', 'L', 'c50_db', 'mid', fixture), null);
const html = fs.readFileSync('webapp/index.html', 'utf8');
for (const id of ['bass', 'mid', 'treble', 'full']) assert.ok(html.includes('value="' + id + '"'));
assert.match(html, /Individual frequency/);
console.log('Floor band map checks passed.');
