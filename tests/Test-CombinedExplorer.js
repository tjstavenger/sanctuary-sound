// Run with Node.js: node tests/Test-CombinedExplorer.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const data = require('../webapp/combined-data.json');
const comparison = require('../webapp/comparison-data.json');
const { combinedSeries, combinedBounds } = require('../webapp/combined.js');
const html = fs.readFileSync('webapp/index.html', 'utf8');
const speakerRadios = [...html.matchAll(/<input\b[^>]*name="speaker"[^>]*>/g)].map(m => m[0]);
assert.equal(speakerRadios.filter(radio => /\bchecked\b/.test(radio)).length, 1);
assert.match(speakerRadios.find(radio => /\bchecked\b/.test(radio)), /value="L"/);
assert.match(html, /L\+R \(Old predicted · New measured\)/);
const select = id => html.match(new RegExp('<select id="' + id + '">([\\s\\S]*?)</select>'))[1];
assert.match(select('range'), /<option value="speech" selected>Speech \(250 Hz–8 kHz\)<\/option>/);
assert.doesNotMatch(select('range'), /<option value="all" selected>/);
assert.match(select('chart-location'), /<option value="all" selected>All locations \(average\)<\/option>/);
assert.match(select('chart-location'), /<option value="10">10<\/option>/);
const viewRadios = [...html.matchAll(/<input\b[^>]*name="view"[^>]*>/g)].map(m => m[0]);
assert.equal(viewRadios.filter(radio => /\bchecked\b/.test(radio)).length, 1);
assert.match(viewRadios.find(radio => /\bchecked\b/.test(radio)), /value="new"/);
assert.match(select('floor-speaker'), /<option value="L" selected>Left<\/option>/);
assert.match(select('floor-speaker'), /L\+R \(Old predicted · New measured\)/);
assert.match(select('floor-session'), /Old \(Jan 3, 2026\)/);
assert.match(select('floor-session'), /<option value="new" selected>New \(Dec 29, 2026\)<\/option>/);
assert.match(select('floor-frequency'), /<option value="speech" selected>Speech \(250 Hz–8 kHz\)<\/option>/);
assert.doesNotMatch(select('floor-frequency'), /<option value="full" selected>/);
assert.match(select('floor-mode'), /<option value="estimated" selected>Estimated heatmap<\/option>/);
assert.doesNotMatch(select('floor-mode'), /<option value="measured" selected>/);
assert.deepEqual(data.frequency_hz, comparison.frequency_hz);
assert.equal(data.schema_version, 1);
assert.equal(comparison.schema_version, 2);
for (const pair of data.pairs) {
  assert.ok(['old', 'new'].includes(pair.session));
  assert.equal(pair.values.length, data.frequency_hz.length);
  assert.ok(pair.values.every(v => v === null || Number.isFinite(v)));
}
// Synthetic approved pairs exercise the UI even while real pairs are withheld.
const fixture = { frequency_hz: [100, 1000, 5000], pairs: [] };
for (const session of ['old', 'new']) {
  for (let id = 1; id <= 10; id++) {
    fixture.pairs.push({ session, location_id: id, values: [id + (session === 'new' ? 2 : 0), id === 1 ? null : 0, -id] });
  }
}
assert.deepEqual(combinedSeries(fixture, 'difference').series[0].values, [2, null, 0]);
assert.equal(combinedSeries(fixture, 'old').series[0].label, 'Old · Jan 3, 2026 · predicted');
assert.equal(combinedSeries(fixture, 'new').series[0].label, 'New · Dec 29, 2026 · measured');
assert.match(combinedSeries(fixture, 'difference').series[0].label, /measured.*predicted/);
assert.deepEqual(combinedSeries(fixture, 'old', '1').series[0].values, [1, null, -1]);
assert.deepEqual(combinedSeries(fixture, 'compare', '1').series.map(item => item.values),
  [[1, null, -1], [3, null, -1]]);
assert.deepEqual(combinedSeries(fixture, 'compare', '1').counts.old, [1, 0, 1]);
assert.deepEqual(combinedSeries(fixture, 'difference', '1').series[0].values, [2, null, 0]);
assert.match(combinedSeries(fixture, 'difference', '1').series[0].label, /Location 1$/);
assert.deepEqual(combinedSeries(fixture, 'old').series[0].values, [5.5, 0, -5.5]);
fixture.pairs.pop();
assert.deepEqual(combinedSeries(fixture, 'difference').series[0].values, [null, null, null]);
const [low, high] = combinedBounds(fixture, 'old');
assert.ok(low <= -10 && high >= 12);
const [diffLow, diffHigh] = combinedBounds(fixture, 'difference');
assert.equal(diffLow, -diffHigh);
assert.ok(diffHigh >= 5);
assert.deepEqual(combinedSeries({ frequency_hz: [100], pairs: [] }, 'compare').series[0].values, [null]);
console.log('Combined explorer checks passed.');
