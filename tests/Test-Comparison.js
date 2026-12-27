// Run with Node.js: node tests/Test-Comparison.js
const assert = require('node:assert/strict');
const data = require('../webapp/comparison-data.json');
const { chartSeries, chartBounds } = require('../webapp/comparison.js');

for (const speaker of ['L', 'R']) {
  for (const metric of ['spl', 'c50_db', 'c80_db', 't20_s']) {
    const old = chartSeries(data, speaker, 'old', metric);
    const fresh = chartSeries(data, speaker, 'new', metric);
    const diff = chartSeries(data, speaker, 'difference', metric);
    assert.equal(old.x.length, old.series[0].values.length);
    assert.deepEqual(old.x, fresh.x);
    assert.equal(diff.x.length, diff.series[0].values.length);
    const [low, high] = chartBounds(data, 'difference', metric);
    assert.equal(low, -high);
    diff.series[0].values.forEach((value, i) => {
      const a = old.series[0].values[i], b = fresh.series[0].values[i];
      assert.equal(value, a == null || b == null ? null : b - a);
      if (value != null) assert.ok(Number.isFinite(value) && value >= low && value <= high);
    });
    assert.deepEqual(chartBounds(data, 'old', metric), chartBounds(data, 'new', metric));
  }
  for (const session of ['old', 'new']) {
    for (const band of data.sessions[session][speaker].bands) {
      for (const metric of ['c50_db', 'c80_db', 't20_s']) {
        assert.equal(band[metric] == null, band[metric + '_count'] !== 10);
      }
    }
  }
}
console.log('Comparison calculations and missing-value checks passed.');
