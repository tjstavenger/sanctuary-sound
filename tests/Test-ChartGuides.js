const assert = require('node:assert/strict');
const { chartGuide } = require('../webapp/comparison.js');
const { floorGuide } = require('../webapp/floor.js');
const fs = require('node:fs');

for (const metric of ['spl', 'c50_db', 't20_s']) {
  assert.ok(chartGuide(metric, 'compare').length > 0);
  assert.match(chartGuide(metric, 'difference'), /Above zero.*below zero/i);
  assert.ok(floorGuide(metric).length > 0);
  assert.match(floorGuide(metric, 'L', 'difference'), /matching locations/);
}
assert.match(chartGuide('c50_db', 'old'), /0 dB.*equal/);
assert.match(chartGuide('t20_s', 'new'), /longer fade/);
assert.match(floorGuide('spl', 'LR'), /measured.*predicted.*mono input/);

const html = fs.readFileSync('webapp/index.html', 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'IDs must be unique');
for (const id of ['chart-guide-text', 'floor-guide-text', 'floor-band-limits']) {
  assert.ok(ids.includes(id), 'Missing dynamic description: ' + id);
}
assert.ok(html.indexOf('id="chart"') < html.indexOf('id="chart-guide-text"'));
assert.ok(html.indexOf('id="floor-map"') < html.indexOf('id="floor-guide-text"'));
assert.match(html, /github\.com\/tjstavenger\/sanctuary-sound\/blob\/main\/docs\/EXPLORER_GUIDE\.md#floor-plan/);
assert.doesNotMatch(html, /class="notes"|id="combined-help"|id="explanation"|c80_db|C80/);
assert.doesNotMatch(html, /href="\.\.\/(docs|data|source-data)\//);
console.log('Chart guide checks passed.');
