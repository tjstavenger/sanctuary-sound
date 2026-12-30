// Run with Node.js: node tests/Test-Comparison.js
const assert = require('node:assert/strict');
const data = require('../webapp/comparison-data.json');
const fs = require('node:fs');
const {
  chartSeries, chartScale, frequencyRanges, restrictFrequencyRange, frequencyTicks,
  frequencySummaryRows, sweepSummaryRows, chartGuide, differenceGuide, gapGuide, metricAvailabilityGuide,
  combinedMetricGuide, formatFrequency,
  frequencyRangeDescription, zeroReferenceLabel
} = require('../webapp/comparison.js');

const html = fs.readFileSync('webapp/index.html', 'utf8');
const rangeSelect = html.match(/<select id="range">([\s\S]*?)<\/select>/)?.[1] ?? '';
for (const option of [
  '500', '1000', '2000', '4000', '8000',
  'bass', 'mid', 'treble', 'speech', 'full'
]) {
  assert.match(rangeSelect, new RegExp(`value="${option}"`));
}
assert.match(rangeSelect, /Individual frequency/);
assert.match(rangeSelect, /Relative response ranges/);
assert.deepEqual(['500', '1000', '2000', '4000', '8000'].map(hz => Number(hz)), [500, 1000, 2000, 4000, 8000]);
assert.equal(frequencyRanges.full.min, 150);
assert.ok(frequencyRanges.full.max >= 19000);
for (const hz of [500, 1000, 2000, 4000, 8000]) {
  const bounds = frequencyRanges[String(hz)];
  assert.ok(bounds.min < hz && bounds.max > hz);
  assert.ok(Math.abs(bounds.max / bounds.min - Math.pow(2, 1 / 6)) < 1e-12);
}

const bandRatio = Math.pow(2, 1 / 6);
const bandLow = 1000 / bandRatio;
const weightedBand = frequencySummaryRows([
  bandLow * Math.sqrt(bandRatio),
  bandLow * Math.pow(bandRatio, 1.5)
], [{ values: [0, 10] }]);
assert.equal(weightedBand.length, 1);
assert.equal(weightedBand[0].label, '1 kHz');
assert.ok(Math.abs(weightedBand[0].values[0] - 10 * Math.log10(5.5)) < 1e-10);

const chartBins = Array.from({ length: 180 }, (_, i) =>
  150 * Math.pow(20000 / 150, (i + 0.5) / 180));
const flatSummary = frequencySummaryRows(chartBins, [{ values: chartBins.map(() => 4) }]);
assert.equal(flatSummary.length, 20);
assert.equal(flatSummary[0].label, '200 Hz');
assert.equal(flatSummary.at(-1).label, '16 kHz');
assert.ok(flatSummary.every(row => Math.abs(row.values[0] - 4) < 1e-10));
assert.deepEqual(frequencySummaryRows(chartBins, [{ values: chartBins.map(() => 4) }], 'bass')
  .map(row => row.label), ['200 Hz']);
const missingBin = chartBins.findIndex(hz =>
  hz >= 1000 / bandRatio && hz <= 1000 * bandRatio);
const withMissingBin = chartBins.map(() => 4);
withMissingBin[missingBin] = null;
const missingSummary = frequencySummaryRows(chartBins, [{ values: withMissingBin }]);
assert.equal(missingSummary.find(row => row.label === '1 kHz').values[0], null);
assert.ok(Math.abs(missingSummary.find(row => row.label === '2 kHz').values[0] - 4) < 1e-10);

const boundaryFixture = { x: [249, 250, 1000, 8000, 8001], series: [{ values: [1, 2, 3, 4, 5] }] };
assert.deepEqual(restrictFrequencyRange(boundaryFixture, 'speech'), {
  x: [250, 1000, 8000], series: [{ values: [2, 3, 4] }]
});
assert.equal(frequencyRangeDescription([254.8547, 7829.7506], 'speech'),
  'Displayed frequency-bin centers: 255 Hz to 7.83 kHz (Speech preset: 250 Hz to 8 kHz).');
assert.equal(formatFrequency(12500), '12.5 kHz');
assert.equal(zeroReferenceLabel('spl', 'difference'), '0 dB: no change in relative frequency response');
assert.equal(zeroReferenceLabel('t20_s', 'difference'), '0 s: no change in T20');
assert.equal(zeroReferenceLabel('c50_db', 'difference'), '0 dB: no change in C50');
assert.equal(zeroReferenceLabel('c50_db', 'old'), '0 dB: equal early and later sound energy');
assert.equal(zeroReferenceLabel('t20_s', 'new'), null);
assert.deepEqual(chartScale([{ values: [null, null] }], 't20_s', 'difference'), {
  low: -1, high: 1, ticks: [-1, -0.5, 0, 0.5, 1]
});
assert.match(gapGuide('t20_s'), /T20 fits that did not pass screening; they are not zero/);
assert.match(gapGuide('c50_db'), /missing values, not zero/);
assert.match(metricAvailabilityGuide('t20_s'), /Old L\+R C50\/T20 cannot be predicted from the SPL pressure sum/);
assert.match(combinedMetricGuide('t20_s', 'difference'), /Old L\+R values are unavailable/);
assert.match(combinedMetricGuide('t20_s', 'difference'), /Difference is New minus Old T20/);
for (const metric of ['spl', 'c50_db', 't20_s']) {
  assert.match(differenceGuide(metric), /Difference is New minus Old/);
}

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
  for (const location of ['1', '10']) {
    const old = chartSeries(data, speaker, 'old', 'spl', location);
    const fresh = chartSeries(data, speaker, 'new', 'spl', location);
    const difference = chartSeries(data, speaker, 'difference', 'spl', location);
    assert.deepEqual(old.series[0].values, data.sessions.old[speaker].locations[Number(location) - 1].spl);
    assert.deepEqual(fresh.series[0].values, data.sessions.new[speaker].locations[Number(location) - 1].spl);
    assert.match(old.series[0].label, new RegExp(`Location ${location}$`));
    assert.deepEqual(difference.series[0].values,
      fresh.series[0].values.map((value, i) => value - old.series[0].values[i]));
  }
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
assert.match(chartGuide('t20_s', 'difference'), /Above zero means New has a longer T20 estimate/);
assert.match(chartGuide('t20_s', 'difference'), /T20 fits that did not pass screening; they are not zero/);
console.log('Comparison calculations and missing-value checks passed.');
