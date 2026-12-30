const assert = require('node:assert/strict');
const bands = require('../webapp/floor-bands.json');
const { floorMedianScale, floorResponseScale, floorDifferenceScale, floorColor, floorScaleLabels, floorValueText, floorHoverValueText } = require('../webapp/floor.js');

assert.equal(floorMedianScale([null, NaN]), null);
assert.deepEqual(floorMedianScale([1, 2, 9]), { median: 2, low: 1, high: 9 });
assert.deepEqual(floorMedianScale([8, 0, 2, 0, 1, 1]), { median: 1, low: 0, high: 8 });
assert.deepEqual(floorMedianScale([3.7, 6.1]), { median: 4.9, low: 3.7, high: 6.1 });
assert.deepEqual(floorMedianScale([4, 4, null]), { median: 4, low: 4, high: 4 });
assert.deepEqual(floorResponseScale([1.2, 1.8, 2.4]), { median: 1.8, low: -1.2, high: 4.8 });
assert.equal(floorResponseScale([null, NaN]), null);
assert.equal(floorColor(0, 0, 0), 'rgb(255,224,115)');
const scale = floorMedianScale([0, 1, 2, 3, 20]);
assert.equal(floorColor(scale.median, scale.low, scale.high, scale.median), 'rgb(255,224,115)');
assert.equal(floorColor(scale.low, scale.low, scale.high, scale.median), 'rgb(36,89,166)');
assert.equal(floorColor(scale.high, scale.low, scale.high, scale.median), 'rgb(181,31,54)');
assert.deepEqual(floorScaleLabels({ low: -8, median: -2, high: 1.5 }, 'dB'),
  { low: '-6.0 dB', mid: '0.0 dB', high: '+3.5 dB' });
assert.deepEqual(floorScaleLabels({ low: 4, median: 4, high: 4 }, 'dB'),
  { low: '', mid: '0.0 dB', high: '' });
assert.deepEqual(floorScaleLabels({ low: 0.5, median: 0.8, high: 1.2 }, 's'),
  { low: '0.5 s', mid: '0.8 s', high: '1.2 s' });
assert.deepEqual(floorDifferenceScale([-2, 0, 3]), { median: 0, low: -3, high: 3 });
assert.deepEqual(floorDifferenceScale([-2, 0, 3], 3), { median: 0, low: -3, high: 3 });
assert.equal(floorColor(0, -3, 3, 0), 'rgb(255,224,115)');
assert.equal(floorColor(-3, -3, 3, 0), 'rgb(36,89,166)');
assert.equal(floorColor(3, -3, 3, 0), 'rgb(181,31,54)');
const allPositiveDifferences = [0.4, 5.6, 5.6, 3.4, 2.5, 4.2, 2.1, 1.9, 0.2, 3.8];
const positiveDifferenceScale = floorDifferenceScale(allPositiveDifferences);
assert.deepEqual(positiveDifferenceScale, { median: 0, low: -5.6, high: 5.6 });
assert.deepEqual(floorScaleLabels(positiveDifferenceScale, 'dB'),
  { low: '-5.6 dB', mid: '0.0 dB', high: '+5.6 dB' });
assert.equal(floorColor(0, positiveDifferenceScale.low, positiveDifferenceScale.high, 0), 'rgb(255,224,115)');
for (const value of allPositiveDifferences) {
  assert.notEqual(floorColor(value, positiveDifferenceScale.low, positiveDifferenceScale.high, 0),
    floorColor(positiveDifferenceScale.low, positiveDifferenceScale.low, positiveDifferenceScale.high, 0));
}
const fixedScale = floorResponseScale([1, 1.2, 1.4]);
assert.equal(floorColor(-10, fixedScale.low, fixedScale.high, fixedScale.median),
  floorColor(fixedScale.low, fixedScale.low, fixedScale.high, fixedScale.median));
assert.equal(floorColor(10, fixedScale.low, fixedScale.high, fixedScale.median),
  floorColor(fixedScale.high, fixedScale.low, fixedScale.high, fixedScale.median));
assert.equal(floorValueText(1, 'dB', 'new', 1.8, 1, 5.8), '1.0 dB (-0.8 dB from median)');
assert.equal(floorValueText(0, 'dB', 'new', 1.8, 1, 5.8), '0.0 dB (-1.8 dB from median; below color range)');
assert.equal(floorValueText(8, 'dB', 'new', 1, -2, 4), '8.0 dB (+7.0 dB from median; above color range)');
assert.equal(floorValueText(2, 'dB', 'difference', 0, -1.8, 1.8), '2.0 dB (above color range)');
assert.equal(floorValueText(0.9, 's', 'new', 0.8, 0.5, 1.2), '0.9 s');
assert.equal(floorHoverValueText(1, 'dB', 'new', 1.8, 1, 5.8), '-0.8 dB');
assert.equal(floorHoverValueText(2.6, 'dB', 'new', 1.8, 1, 2), '+0.8 dB');
assert.equal(floorHoverValueText(1.8, 'dB', 'new', 1.8, 1, 5.8), '0.0 dB');
assert.equal(floorHoverValueText(2, 'dB', 'difference', 0, -1.8, 1.8), '+2.0 dB');
assert.equal(floorHoverValueText(0.9, 's', 'new', 0.8, 0.5, 1.2), '0.9 s');
assert.equal(floorHoverValueText(1, 'dB', 'new', null, 0, 2), 'Unavailable');
const newLeft = bands.records.filter(record => record.session === 'new' && record.speaker === 'L');
const fullRangeScale = floorMedianScale(newLeft.filter(record => record.number <= 9)
  .map(record => record.values.full));
for (const [number, expectedText] of [
  [9, '0.2 dB (-1.6 dB from median)'],
  [10, '0.2 dB (-1.5 dB from median)']
]) {
  const value = newLeft.find(record => record.number === number).values.full;
  assert.equal(floorValueText(value, 'dB', 'new', fullRangeScale.median,
    fullRangeScale.low, fullRangeScale.high), expectedText);
}
assert.equal(floorColor(newLeft.find(record => record.number === 9).values.full,
  fullRangeScale.low, fullRangeScale.high, fullRangeScale.median), 'rgb(36,89,166)');
assert.equal(floorColor(newLeft.find(record => record.number === 10).values.full,
  fullRangeScale.low, fullRangeScale.high, fullRangeScale.median), 'rgb(37,94,168)');
console.log('Median scale checks passed.');
