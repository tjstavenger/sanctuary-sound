const assert = require('node:assert/strict');
const fs = require('node:fs');
const { floorMapValue, floorBandValue } = require('../webapp/floor.js');
const { floorHull } = require('../webapp/interpolation.js');
const read = path => JSON.parse(fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const bands = read('webapp/floor-bands.json');
const floorData = read('webapp/floor-data.json');
assert.equal(floorData.spl_sample_hz, undefined);
assert.ok(floorData.records.every(record => record.spl === undefined));
assert.deepEqual(bands.bands.map(b => b.id), ['bass', 'mid', 'treble', 'full', 'speech']);
assert.deepEqual(bands.bands.find(b => b.id === 'speech').effective_hz, [250, 8000]);
assert.ok(bands.bands[3].effective_hz[1] > 19000);
assert.deepEqual(bands.bands[0].effective_hz, [150, 250]);
assert.equal(bands.bands[3].effective_hz[0], 150);
assert.ok(Math.abs(bands.bands[3].effective_hz[1] - 19999.87793) < 0.00001);
assert.equal(bands.records.length, 60);
assert.equal(bands.smoothing.octave_fraction, 6);
assert.deepEqual(bands.smoothing.centers_hz, [500, 1000, 2000, 4000, 8000]);
for (const r of bands.records) for (const hz of bands.smoothing.centers_hz) {
  assert.ok(Number.isFinite(r.smoothed[String(hz)]), `Missing smoothed ${r.session} ${r.speaker} ${r.number} ${hz}`);
}
// Independently integrate the location 5 REW export over the 1 kHz band.
const source = readSource('source-data/rew/exports/spl/new-speakers-2026-12-29/L+R 5 Dec 29.txt');
function readSource(path) {
  return fs.readFileSync(path, 'utf8').split(/\r?\n/).filter(line => /^\d/.test(line))
    .map(line => line.trim().split(/\s+/).slice(0, 2).map(Number));
}
const lo = 1000 / 2 ** (1 / 12), hi = 1000 * 2 ** (1 / 12);
let power = 0, weight = 0;
for (let i = 1; i < source.length - 1; i++) {
  const left = Math.max(lo, Math.sqrt(source[i-1][0] * source[i][0]));
  const right = Math.min(hi, Math.sqrt(source[i][0] * source[i+1][0]));
  if (right <= left) continue;
  const w = Math.log(right / left);
  power += w * 10 ** (source[i][1] / 10);
  weight += w;
}
const csv = fs.readFileSync('data/processed/measurements.csv', 'utf8').trim().split(/\r?\n/);
const refs = csv.filter(line => /^"new-[LR]-\d+","new","[LR]",/.test(line)).map(line => Number(line.split(',')[5]));
assert.equal(refs.length, 20);
const expected = 10 * Math.log10(power / weight) - refs.reduce((a, b) => a + b, 0) / refs.length;
const location5 = bands.records.find(r => r.session === 'new' && r.speaker === 'LR' && r.number === 5);
assert.ok(Math.abs(location5.smoothed['1000'] - expected) < 1e-8);
assert.equal(floorMapValue({}, {}, {}, 5, 'new', 'LR', 'spl', 1000, bands), location5.smoothed['1000']);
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
for (const id of ['bass', 'mid', 'treble', 'full', 'speech']) assert.ok(html.includes('value="' + id + '"'));
for (const hz of ['500', '1000', '2000', '4000', '8000']) {
  assert.ok(html.includes('value="' + hz + '"'));
}
assert.match(html, /Individual frequency/);
console.log('Floor band map checks passed.');
