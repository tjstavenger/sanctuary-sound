/* Old L+R is predicted. New L+R is measured directly. */
function combinedSeries(data, view, location = 'all') {
  const x = data.frequency_hz;
  function summary(session) {
    const pairs = data.pairs.filter(pair => pair.session === session &&
      (location === 'all' || String(pair.location_id) === String(location)));
    const counts = x.map((_, i) => pairs.filter(pair => Number.isFinite(pair.values[i])).length);
    const values = x.map((_, i) => counts[i] ? pairs.reduce((sum, pair) =>
      sum + (Number.isFinite(pair.values[i]) ? pair.values[i] : 0), 0) / counts[i] : null);
    return { values, counts };
  }
  const old = summary('old'), fresh = summary('new');
  const expectedCount = location === 'all' ? 10 : 1;
  const locationLabel = location === 'all' ? '' : ` · Location ${location}`;
  const series = [];
  if (view === 'compare' || view === 'old') series.push({ key: 'old', label: `Old · Jan 3, 2026 · predicted${locationLabel}`, values: old.values });
  if (view === 'compare' || view === 'new') series.push({ key: 'new', label: `New · Dec 29, 2026 · measured${locationLabel}`, values: fresh.values });
  if (view === 'difference') series.push({
    key: 'difference', label: `New (Dec 29, 2026) measured − Old (Jan 3, 2026) predicted${locationLabel}`,
    values: fresh.values.map((value, i) => old.counts[i] === expectedCount && fresh.counts[i] === expectedCount ? value - old.values[i] : null)
  });
  return { x, series, counts: { old: old.counts, new: fresh.counts } };
}

function combinedBounds(data, view) {
  const values = data.pairs.flatMap(pair => pair.values.filter(Number.isFinite));
  if (view === 'difference') {
    const differences = combinedSeries(data, 'difference').series[0].values.filter(Number.isFinite);
    const limit = Math.max(5, Math.ceil(Math.max(0, ...differences.map(Math.abs)) / 5) * 5);
    return [-limit, limit];
  }
  return [Math.floor(Math.min(0, ...values) / 5) * 5, Math.max(5, Math.ceil(Math.max(0, ...values) / 5) * 5)];
}

if (typeof module !== 'undefined' && module.exports) module.exports = { combinedSeries, combinedBounds };
