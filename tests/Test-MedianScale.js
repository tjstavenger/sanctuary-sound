const assert = require('node:assert/strict');
const { floorMedianScale, floorColor } = require('../webapp/floor.js');

assert.equal(floorMedianScale([null, NaN]), null);
assert.deepEqual(floorMedianScale([1, 2, 9]), { median: 2, low: -7, high: 7 });
assert.deepEqual(floorMedianScale([8, 0, 2, 0, 1, 1]), { median: 1, low: -7, high: 7 });
assert.deepEqual(floorMedianScale([3.7, 6.1]), { median: 4.9, low: -1.2000000000000002, high: 1.2000000000000002 });
assert.deepEqual(floorMedianScale([4, 4, null]), { median: 4, low: -0, high: 0 });
assert.equal(floorColor(0, 0, 0), 'rgb(255,224,115)');
const scale = floorMedianScale([0, 1, 2, 3, 20]);
assert.equal(floorColor(2 - scale.median, scale.low, scale.high), 'rgb(255,224,115)');
console.log('Median scale checks passed.');
