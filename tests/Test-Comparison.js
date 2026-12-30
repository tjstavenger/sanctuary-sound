// Run with Node.js: node tests/Test-Comparison.js
const assert = require('node:assert/strict');
const data = require('../webapp/comparison-data.json');
const { chartSeries, chartScale, frequencyRanges, restrictFrequencyRange, frequencyTicks, sweepSummaryRows, chartGuide } = require('../webapp/comparison.js');

const boundaryFixture = { x: [249, 250, 1000, 8000, 8001], series: [{ values: [1, 2, 3, 4, 5] }] };
assert.deepEqual(restrictFrequencyRange(boundaryFixture, 'speech'), {
  x: [250, 1000, 8000], series: [{ values: [2, 3, 4] }]
});

for (const row of sweepSummaryRows(data)) {
  for (const stats of [row.old, row.fresh]) {
    assert.ok([stats.min_db, stats.mean_db, stats.max_db].every(Number.isFinite));
    assert.ok(0 <= stats.min_db && stats.min_db <= stats.mean_db && stats.mean_db <= stats.max_db);
  }
  assert.equal(row.difference, row.fresh.mean_db - row.old.mean_db);
}

for (const speaker of ['L', 'R']) {
  const labels = chartSeries(data, speaker, 'compare', 'spl').series.map(item => item.label);
  assert.deepEqual(labels, ['Old · Jan 3, 2026 · measured', 'New · Dec 29, 2026 · measured']);
  assert.equal(chartSeries(data, speaker, 'difference', 'spl').series[0].label,
    'New (Dec 29, 2026) − Old (Jan 3, 2026)');
  for (const view of ['compare', 'old', 'new', 'difference']) {
    const full = chartSeries(data, speaker, view, 'spl');
    assert.deepEqual(restrictFrequencyRange(full, 'all'), full);
    const parts = ['bass', 'mid', 'treble'].map(range => restrictFrequencyRange(full, range));
    assert.deepEqual(parts.flatMap(part => part.x), full.x);
    full.series.forEach((series, i) => {
      assert.deepEqual(parts.flatMap(part => part.series[i].values), series.values);
    });
    for (const range of ['bass', 'mid', 'treble']) {
      const part = restrictFrequencyRange(full, range);
      const { min, max } = frequencyRanges[range];
      assert.ok(part.x.length > 1 && part.x.every(hz => hz >= min && hz < max));
      for (const width of [190, 700]) {
        const ticks = frequencyTicks(part.x[0], part.x.at(-1), width);
        assert.ok(ticks.length > 0 && ticks.every(hz => hz >= part.x[0] && hz <= part.x.at(-1)));
      }
    }
  }
  for (const metric of ['spl', 'c50_db', 'c80_db', 't20_s']) {
    const old = chartSeries(data, speaker, 'old', metric);
    const fresh = chartSeries(data, speaker, 'new', metric);
    const diff = chartSeries(data, speaker, 'difference', metric);
    assert.equal(old.x.length, old.series[0].values.length);
    assert.deepEqual(old.x, fresh.x);
    assert.equal(diff.x.length, diff.series[0].values.length);
    const { low, high, ticks } = chartScale(diff.series, metric, 'difference');
    assert.ok(low <= 0 && high >= 0 && ticks.includes(0));
    diff.series[0].values.forEach((value, i) => {
      const a = old.series[0].values[i], b = fresh.series[0].values[i];
      assert.equal(value, a == null || b == null ? null : b - a);
      if (value != null) assert.ok(Number.isFinite(value) && value >= low && value <= high);
    });
    for (const view of ['compare', 'old', 'new', 'difference']) {
      const series = chartSeries(data, speaker, view, metric).series;
      for (const height of [180, 300]) {
        const scale = chartScale(series, metric, view, height);
        assert.ok(scale.high > scale.low && scale.ticks.length <= 10);
        assert.ok(series.flatMap(item => item.values.filter(Number.isFinite))
          .every(value => value >= scale.low && value <= scale.high));
        if (metric === 'c50_db' || view === 'difference') assert.ok(scale.ticks.includes(0));
      }
    }
  }
  for (const session of ['old', 'new']) {
    for (const band of data.sessions[session][speaker].bands) {
      for (const metric of ['c50_db', 'c80_db', 't20_s']) {
        assert.equal(band[metric] == null, band[metric + '_count'] !== 10);
      }
    }
  }
}
assert.match(chartGuide('spl', 'compare', 'R'), /historical.*cannot be remeasured or corrected/);
assert.match(chartGuide('c50_db', 'old', 'R'), /C50 alone does not establish speech intelligibility/);
assert.match(chartGuide('c50_db', 'old', 'R'), /Old Right is from that historical session/);
console.log('Comparison calculations and missing-value checks passed.');
