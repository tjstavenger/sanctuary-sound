const assert = require('node:assert/strict');
const fs = require('node:fs');
const { nearestChartBin, chartHoverLines, chartSeries } = require('../webapp/comparison.js');
const { floorHull, floorInsideHull, floorHoverResult } = require('../webapp/interpolation.js');
const data = require('../webapp/comparison-data.json');

assert.equal(nearestChartBin([], 100), -1);
assert.equal(nearestChartBin([100, 1000], 200), 0);
assert.equal(nearestChartBin([100, 1000], 400), 1);
assert.equal(nearestChartBin([100, 1000], 1), 0);
assert.equal(nearestChartBin([100, 1000], 2000), 1);
assert.equal(nearestChartBin([100], NaN), -1);
for (const speaker of ['L', 'R']) {
  const { x, series } = chartSeries(data, speaker, 'compare', 'spl');
  x.forEach((hz, i) => {
    assert.equal(nearestChartBin(x, hz), i);
    const lines = chartHoverLines(x, series, i, 'dB');
    assert.ok(lines[1].startsWith('Old') && lines[1].endsWith(series[0].values[i].toFixed(2) + ' dB'));
    assert.ok(lines[2].startsWith('New') && lines[2].endsWith(series[1].values[i].toFixed(2) + ' dB'));
  });
}
assert.deepEqual(chartHoverLines([100], [{ label: 'Old', values: [null] }], 0, 's'), ['100 Hz', 'Old: Unavailable']);
assert.deepEqual(chartHoverLines([100], [], -1, 'dB'), []);

const samples = [
  { x: 0, y: 0, value: 0, source: 'point' }, { x: 100, y: 0, value: 10, source: 'point' },
  { x: 0, y: 100, value: 20, source: 'point' }
];
const hull = floorHull(samples);
assert.equal(floorInsideHull(hull, 25, 25), true);
assert.equal(floorInsideHull(hull, 50, 50), true);
assert.equal(floorInsideHull(hull, 80, 80), false);
assert.equal(floorInsideHull([], 0, 0), false);
assert.equal(floorHoverResult(samples, samples, hull, 2, 2, false, true).source, 'point');
assert.equal(floorHoverResult(samples, samples, hull, 40, 40, true, true).source, 'estimated');
assert.equal(floorHoverResult(samples, samples, hull, 80, 80, true, true).source, 'extrapolated');
assert.equal(floorHoverResult(samples, samples, hull, 80, 80, false, true), null);
assert.equal(floorHoverResult(samples, samples, hull, 40, 40, true, false), null);
assert.equal(floorHoverResult(samples, samples, [], 40, 40, true, true), null);
assert.equal(floorHoverResult([{ x: 0, y: 0, value: null }], samples, hull, 0, 0, true, true).value, null);
assert.match(fs.readFileSync('webapp/index.html', 'utf8'), /src="hover.js"/);
console.log('Value hover checks passed.');
