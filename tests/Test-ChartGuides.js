const assert = require('node:assert/strict');
const { chartGuide } = require('../webapp/comparison.js');
const { floorGuide } = require('../webapp/floor.js');
const fs = require('node:fs');

for (const metric of ['spl', 'c50_db', 't20_s']) {
  assert.ok(chartGuide(metric, 'compare').length > 0);
  assert.match(chartGuide(metric, 'difference'), /Above zero.*below zero/i);
  assert.match(floorGuide(metric), /Blue is lower and red is higher/);
}
assert.match(chartGuide('c50_db', 'old'), /50 milliseconds/);
assert.match(chartGuide('c50_db', 'old'), /0 dB.*equal/);
assert.match(chartGuide('t20_s', 'new'), /Higher values.*longer fade/);
const html = fs.readFileSync('webapp/index.html', 'utf8');
const chart = html.indexOf('id="chart"');
const map = html.indexOf('id="floor-map"');
for (const label of ['About the L+R prediction', 'What does this chart tell me?']) {
  assert.ok(chart >= 0 && html.indexOf(label) > chart, label + ' must follow the chart');
}
assert.ok(map >= 0 && html.indexOf('What does this map tell me?') > map);
assert.doesNotMatch(html, /combined-coverage/);
assert.doesNotMatch(html, /proposed locations|Placement preview|Placement is still a preview|Location preview values/i);
for (const metric of ['spl', 'c50_db', 't20_s']) {
  assert.match(floorGuide(metric), /measured location/);
  assert.doesNotMatch(floorGuide(metric), /proposed location/);
}
assert.doesNotMatch(html, /c80_db|C80/);
assert.doesNotMatch(fs.readFileSync('webapp/comparison.js', 'utf8'), /Approved prediction coverage per bin/);
console.log('Chart guide checks passed.');
