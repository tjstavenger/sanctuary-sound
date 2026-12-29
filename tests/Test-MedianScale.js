const assert = require('node:assert/strict');
const { floorMedianScale, floorColor } = require('../webapp/floor.js');

assert.equal(floorMedianScale([null, NaN]), null);
assert.deepEqual(floorMedianScale([1, 2, 9]), { median: 2, low: 1, high: 9 });
assert.deepEqual(floorMedianScale([8, 0, 2, 0, 1, 1]), { median: 1, low: 0, high: 8 });
assert.deepEqual(floorMedianScale([3.7, 6.1]), { median: 4.9, low: 3.7, high: 6.1 });
assert.deepEqual(floorMedianScale([4, 4, null]), { median: 4, low: 4, high: 4 });
assert.equal(floorColor(0, 0, 0), 'rgb(255,224,115)');
const scale = floorMedianScale([0, 1, 2, 3, 20]);
assert.equal(floorColor(scale.median, scale.low, scale.high, scale.median), 'rgb(255,224,115)');
assert.equal(floorColor(scale.low, scale.low, scale.high, scale.median), 'rgb(36,89,166)');
assert.equal(floorColor(scale.high, scale.low, scale.high, scale.median), 'rgb(181,31,54)');
console.log('Median scale checks passed.');
