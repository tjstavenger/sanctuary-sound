const assert = require('node:assert/strict');
const { chartGuide } = require('../webapp/comparison.js');
const { floorGuide } = require('../webapp/floor.js');

for (const metric of ['spl', 'c50_db', 'c80_db', 't20_s']) {
  assert.ok(chartGuide(metric, 'compare').length > 0);
  assert.match(chartGuide(metric, 'difference'), /Above zero.*below zero/);
  assert.match(floorGuide(metric), /Blue is lower and red is higher/);
}
assert.match(chartGuide('c50_db', 'old'), /50 milliseconds/);
assert.match(floorGuide('c80_db'), /80 milliseconds/);
assert.match(chartGuide('t20_s', 'new'), /Higher values.*longer fade/);
console.log('Chart guide checks passed.');
