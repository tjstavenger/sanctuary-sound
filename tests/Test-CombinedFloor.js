// Run with Node.js: node tests/Test-CombinedFloor.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { floorMappingConfirmed, floorLocation, floorPrediction, floorMapValue, floorBounds, floorGuide } = require('../webapp/floor.js');
const plan = {
  placement_status: 'unconfirmed',
  points: [{ number: 1 }, { number: 2 }],
  physical_mapping: { status: 'unconfirmed', evidence: '', matches: [] }
};
const data = { records: [
  { session: 'old', speaker: 'L', number: 1, bands: [{ hz: 1000, c50_db: 4, t20_s: 1 }] },
  { session: 'new', speaker: 'L', number: 2, bands: [{ hz: 1000, c50_db: 5, t20_s: 2 }] }
] };
const displayBands = { bands: [], smoothing: { centers_hz: [1000] }, records: [
  { session: 'old', speaker: 'L', number: 1, smoothed: { '1000': 2 } },
  { session: 'new', speaker: 'L', number: 2, smoothed: { '1000': 5 } }
] };
const combined = { frequency_hz: [500, 1000, 2000], pairs: [
  { session: 'old', location_id: 1, usable_range_hz: [500, 2000], values: [1, 3, null] },
  { session: 'new', location_id: 2, usable_range_hz: [500, 2000], values: [2, 7, 8] }
] };
const value = (session, speaker, metric = 'spl', hz = 1000) =>
  floorMapValue(plan, data, combined, 1, session, speaker, metric, hz, speaker === 'LR' ? null : displayBands);
assert.equal(value('old', 'L'), 2);
assert.equal(value('old', 'LR'), 3);
assert.equal(value('difference', 'L'), null);
assert.equal(value('old', 'LR', 'c50_db'), null);
assert.equal(value('old', 'LR', 'spl', 2000), null);
assert.equal(floorPrediction(combined, 'old', 1, 3000), null);
assert.equal(floorPrediction(combined, 'new', 1, 1000), null);
plan.placement_status = 'confirmed';
plan.physical_mapping = { status: 'confirmed', evidence: 'Synthetic test mapping', matches: [
  { point: 1, old_number: 1, new_number: 2 }, { point: 2, old_number: 2, new_number: 1 }
] };
assert.ok(floorMappingConfirmed(plan));
assert.equal(floorLocation(plan, 1, 'new'), 2);
assert.equal(value('difference', 'L'), 3);
assert.equal(value('difference', 'LR'), 4);
assert.equal(value('difference', 'LR', 't20_s'), null);
plan.physical_mapping.matches[1].new_number = 2;
assert.equal(floorMappingConfirmed(plan), false);
assert.equal(value('difference', 'LR'), null);
assert.deepEqual(floorBounds([null, -3, 2], true), [-3, 3]);
assert.deepEqual(floorBounds([1, 8, null]), [1, 8]);
assert.equal(floorBounds([null]), null);
assert.match(floorGuide('spl', 'LR'), /measured with both speakers/);
assert.match(floorGuide('spl', 'LR'), /Jan 3, 2026.*predicted/);
assert.match(floorGuide('c50_db', 'R', 'old'), /historical and cannot be remeasured or corrected/);
assert.match(floorGuide('c50_db', 'R', 'old'), /This includes Old Right/);
assert.match(floorGuide('c50_db', 'R', 'old'), /C50 alone does not establish speech intelligibility/);
assert.match(floorGuide('spl', 'L', 'new'), /Dec 29, 2026/);
assert.match(floorGuide('spl', 'L', 'difference'), /New \(Dec 29, 2026\).*Old \(Jan 3, 2026\)/);
const html = fs.readFileSync('webapp/index.html', 'utf8');
assert.match(html, /value="L" checked/);
assert.match(html, /value="LR">L\+R \(Old predicted · New measured\)/);
assert.match(html, /value="L" selected>Left/);
assert.match(html, /<option value="difference">New − old<\/option>/);
assert.match(html, /name="view" value="new" checked/);
assert.match(html, /<option value="speech" selected>Speech \(250 Hz–8 kHz\)<\/option>/);
assert.match(html, /id="floor-session">[\s\S]*?<option value="new" selected>New \(Dec 29, 2026\)<\/option>/);
const readJson = path => JSON.parse(fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const actualPlan = readJson('webapp/floor-locations.json');
const actualCombined = readJson('webapp/combined-data.json');
const actualData = readJson('webapp/floor-data.json');
const actualBands = readJson('webapp/floor-bands.json');
assert.equal(floorMappingConfirmed(actualPlan), true);
let availableDifferences = 0;
for (const { number } of actualPlan.points) {
  for (const speaker of ['L', 'R', 'LR']) {
    for (const metric of ['spl', 'c50_db', 'c80_db', 't20_s']) {
      const at = session => floorMapValue(actualPlan, actualData, actualCombined, number, session, speaker, metric, 1000, actualBands);
      const old = at('old'), fresh = at('new');
      assert.equal(at('difference'), Number.isFinite(old) && Number.isFinite(fresh) ? fresh - old : null);
    }
    for (const { id } of actualBands.bands) {
      const at = session => floorMapValue(actualPlan, actualData, actualCombined, number, session, speaker, 'spl', id, actualBands);
      const old = at('old'), fresh = at('new');
      if (floorMappingConfirmed(actualPlan) && Number.isFinite(old) && Number.isFinite(fresh)) {
        assert.equal(at('difference'), fresh - old);
        availableDifferences++;
      } else assert.equal(at('difference'), null);
    }
  }
}
assert.ok(availableDifferences > 0);
console.log('Combined floor checks passed.');
