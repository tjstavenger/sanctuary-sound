/* Static chart rendering and comparison calculations. No external libraries. */
const metrics = {
  spl: { label: 'Relative response', unit: 'dB', explanation: 'Relative frequency response shows how the balance of sound changes from low to high frequencies.' },
  c50_db: { label: 'C50', unit: 'dB', explanation: 'C50 compares sound arriving in the first 50 milliseconds with later sound.' },
  c80_db: { label: 'C80', unit: 'dB', explanation: 'C80 uses an 80 millisecond window to compare early and later sound.' },
  t20_s: { label: 'T20', unit: 's', explanation: 'T20 estimates the time for sound to decay using part of the measured decay.' }
};
const colors = { old: '#a45b25', new: '#176e65', difference: '#4659a0' };
  const chartGuides = {
    spl: 'See how bass, voice frequencies and treble balance out. Higher parts of the line have more level relative to the shared reference.',
    c50_db: 'See how sound in the first 50 milliseconds compares with later sound. Higher C50 means more early sound relative to late sound, which can help speech clarity.',
    c80_db: 'See how much sound arrives in the first 80 milliseconds compared with later sound. Higher C80 means more early sound relative to late sound.',
    t20_s: 'See how long sound takes to fade, as estimated from part of its decay. Higher values mean a longer fade and potentially more lingering sound.'
  };

  function chartGuide(metric, view) {
    return chartGuides[metric] + (view === 'difference'
      ? ' Above zero means the new value is higher; below zero means it is lower.' : '');
  }
const frequencyRanges = {
  all: { min: 0, max: Infinity, description: '' },
  bass: { min: 0, max: 250, description: 'Bass, below 250 Hz, adds weight and warmth. Too much may sound boomy, and too little may sound thin.' },
  mid: { min: 250, max: 2000, description: 'Midrange, 250 to below 2,000 Hz, carries much of the body of voices and instruments. Too much may sound boxy, and too little may sound distant.' },
  treble: { min: 2000, max: Infinity, description: 'Treble, 2,000 Hz and above, adds brightness and detail. Too much may sound harsh, and too little may sound dull.' }
};

// Select existing display bins by their center frequency. No values are interpolated.
function restrictFrequencyRange(result, range) {
  const bounds = frequencyRanges[range] || frequencyRanges.all;
  const indices = result.x.map((hz, i) => hz >= bounds.min && hz < bounds.max ? i : -1).filter(i => i >= 0);
  return {
    x: indices.map(i => result.x[i]),
    series: result.series.map(item => ({ ...item, values: indices.map(i => item.values[i]) }))
  };
}

function frequencyTicks(min, max, availableWidth) {
  const candidates = [50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000, 20000];
  const ticks = [];
  let lastPosition = -Infinity;
  candidates.filter(hz => hz >= min && hz <= max).forEach(hz => {
    const position = Math.log(hz / min) / Math.log(max / min) * availableWidth;
    if (position - lastPosition >= 48) { ticks.push(hz); lastPosition = position; }
  });
  return ticks;
}

function chartSeries(data, speaker, view, metric) {
  const values = session => metric === 'spl'
    ? data.sessions[session][speaker].spl
    : data.sessions[session][speaker].bands.map(band => band[metric]);
  const x = metric === 'spl' ? data.frequency_hz : data.sessions.old[speaker].bands.map(band => band.hz);
  const old = values('old'), fresh = values('new');
  const series = [];
  if (view === 'compare' || view === 'old') series.push({ key: 'old', label: 'Old · Jan 2026', values: old });
  if (view === 'compare' || view === 'new') series.push({ key: 'new', label: 'New · Dec 2026', values: fresh });
  if (view === 'difference') series.push({
    key: 'difference', label: 'New − old',
    values: fresh.map((value, i) => value == null || old[i] == null ? null : value - old[i])
  });
  return { x, series };
}

function chartBounds(data, view, metric) {
  const all = ['L', 'R'].flatMap(speaker => chartSeries(data, speaker, view === 'difference' ? 'difference' : 'compare', metric)
    .series.flatMap(series => series.values.filter(value => value != null)));
  const min = Math.min(...all, 0), max = Math.max(...all, 0);
  const step = metric === 't20_s' ? 0.5 : 5;
  if (view === 'difference') {
    const limit = Math.max(step, Math.ceil(Math.max(Math.abs(min), Math.abs(max)) / step) * step);
    return [-limit, limit];
  }
  return [Math.floor(min / step) * step, Math.max(step, Math.ceil(max / step) * step)];
}

function sweepSummaryRows(data) {
  return ['L', 'R'].map(speaker => {
    const old = data.sessions.old[speaker].sweep_spread;
    const fresh = data.sessions.new[speaker].sweep_spread;
    return { speaker, old, fresh, difference: fresh.mean_db - old.mean_db };
  });
}

function renderSweepSummary(data) {
  const body = document.querySelector('#sweep-table tbody');
  body.replaceChildren(...sweepSummaryRows(data).map(({ speaker, old, fresh, difference }) => {
    const row = document.createElement('tr');
    const format = stats => `${stats.mean_db.toFixed(1)} (${stats.min_db.toFixed(1)}–${stats.max_db.toFixed(1)})`;
    [speaker === 'L' ? 'Left' : 'Right', format(old), format(fresh), difference.toFixed(1)].forEach(value => {
      const cell = document.createElement('td'); cell.textContent = value; row.append(cell);
    });
    return row;
  }));
}

function renderComparison(data, combined) {
  const chart = document.querySelector('#chart');
  const metricControl = document.querySelector('#metric');
  const rangeControl = document.querySelector('#range');
  const locationControl = document.querySelector('#combined-location');
  const ns = 'http://www.w3.org/2000/svg';
  function element(tag, attrs, content) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (content != null) node.textContent = content;
    return node;
  }
  function draw() {
    const combinedRadio = document.querySelector('input[name="speaker"][value="LR"]');
    combinedRadio.disabled = metricControl.value !== 'spl';
    if (combinedRadio.disabled && combinedRadio.checked) document.querySelector('input[name="speaker"][value="L"]').checked = true;
    const speaker = document.querySelector('input[name="speaker"]:checked').value;
    const view = document.querySelector('input[name="view"]:checked').value;
    const metric = metricControl.value;
    const range = metric === 'spl' ? rangeControl.value : 'all';
    document.querySelector('#range-control').hidden = metric !== 'spl';
    const rangeExplanation = document.querySelector('#range-explanation');
    rangeExplanation.textContent = frequencyRanges[range].description;
    rangeExplanation.hidden = !frequencyRanges[range].description;
    const predicted = speaker === 'LR';
    const individual = predicted && (view === 'old' || view === 'new');
    document.querySelector('#location-control').hidden = !individual;
    if (!individual) locationControl.value = 'all';
    for (const option of locationControl.options) {
      option.disabled = option.value !== 'all' && !combined.pairs.some(pair =>
        pair.session === view && String(pair.location_id) === option.value);
    }
    if (individual && locationControl.selectedOptions[0]?.disabled) locationControl.value = 'all';
    document.querySelector('#combined-help').hidden = !predicted;
    const result = predicted ? combinedSeries(combined, view, locationControl.value) : chartSeries(data, speaker, view, metric);
    const { x, series } = restrictFrequencyRange(result, range);
    const [low, high] = predicted ? combinedBounds(combined, view) : chartBounds(data, view, metric);
    const coverage = document.querySelector('#combined-coverage');
    coverage.hidden = !predicted;
    if (predicted) {
      const indices = result.x.map((hz, i) => hz >= frequencyRanges[range].min && hz < frequencyRanges[range].max ? i : -1).filter(i => i >= 0);
      const describe = session => {
        const counts = indices.map(i => result.counts[session][i]);
        return Math.min(...counts) + '–' + Math.max(...counts) + ' of ' + (individual && locationControl.value !== 'all' ? '1' : '10');
      };
      const available = series.some(item => item.values.some(Number.isFinite));
      const noPrediction = combined.pairs.length === 0
        ? 'Prediction unavailable until physical timing and level evidence is confirmed. '
        : 'Prediction unavailable for this selection or range. ';
      coverage.textContent = (available ? 'Approved prediction coverage per bin · ' : noPrediction + 'Coverage per bin · ') +
        (view !== 'new' ? 'Old ' + describe('old') + ' ' : '') + (view !== 'old' ? 'New ' + describe('new') : '') +
        (view === 'difference' ? '. Differences require all ten locations in each session.' : '.');
    }
    const width = Math.max(260, Math.round(chart.clientWidth));
    const height = width < 520 ? 310 : 370;
    const left = 52, right = width - 15, top = 18, bottom = height - 52;
    const xMin = Math.min(...x), xMax = Math.max(...x);
    const sx = value => left + Math.log(value / xMin) / Math.log(xMax / xMin) * (right - left);
    const sy = value => bottom - (value - low) / (high - low) * (bottom - top);
    const svg = element('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-labelledby': 'svg-title svg-desc' });
    svg.append(element('title', { id: 'svg-title' }, `${metrics[metric].label}, ${predicted ? 'L+R predicted' : speaker === 'L' ? 'left speaker' : 'right speaker'}`));
    svg.append(element('desc', { id: 'svg-desc' }, 'Session summaries by frequency. Values are also available in the table below. Gaps indicate unavailable values.'));
    for (let i = 0; i <= 4; i++) {
      const value = low + (high - low) * i / 4, y = sy(value);
      svg.append(element('line', { x1: left, x2: right, y1: y, y2: y, class: 'grid' }));
      svg.append(element('text', { x: left - 8, y: y + 4, 'text-anchor': 'end', class: 'axis-label' }, Number(value.toFixed(2))));
    }
    const ticks = frequencyTicks(xMin, xMax, right - left);
    ticks.forEach(value => {
      const px = sx(value);
      svg.append(element('line', { x1: px, x2: px, y1: top, y2: bottom, class: 'grid' }));
      svg.append(element('text', { x: px, y: bottom + 18, 'text-anchor': 'middle', class: 'axis-label' }, value >= 1000 ? `${value / 1000}k` : value));
    });
    svg.append(element('text', { x: (left + right) / 2, y: height - 5, 'text-anchor': 'middle', class: 'axis-label' }, 'Frequency (Hz, log scale)'));
    svg.append(element('text', { x: left, y: 12, class: 'axis-label' }, metrics[metric].unit));
    series.forEach(item => {
      let path = '', connected = false;
      item.values.forEach((value, i) => {
        if (value == null) { connected = false; return; }
        path += `${connected ? 'L' : 'M'}${sx(x[i]).toFixed(2)},${sy(value).toFixed(2)} `;
        connected = true;
        if (metric !== 'spl') svg.append(element('circle', { cx: sx(x[i]), cy: sy(value), r: 2.5, fill: colors[item.key] }));
      });
      svg.append(element('path', { d: path, stroke: colors[item.key], class: 'series' }));
    });
    chart.replaceChildren(svg);
    document.querySelector('#chart-guide-text').textContent = chartGuide(metric, view);
    document.querySelector('#explanation').textContent = predicted
      ? 'Predicted response for identical mono input. ' + (individual && locationControl.value !== 'all'
        ? 'Showing one location in this session.' : view === 'difference'
          ? 'Difference is the new session summary minus the old session summary.'
          : 'Lines summarize approved locations with equal weight.')
      : metrics[metric].explanation + (view === 'difference' ? ' Difference is the new session summary minus the old session summary.' : ' Lines show the mean across the ten measurements for each session.');
    const legend = document.querySelector('#legend');
    legend.replaceChildren(...series.map(item => {
      const label = document.createElement('span');
      const swatch = document.createElement('i');
      swatch.className = 'swatch';
      swatch.style.setProperty('--series', colors[item.key]);
      label.append(swatch, item.label);
      return label;
    }));
    const table = document.querySelector('#values');
    const head = document.createElement('tr');
    ['Hz', ...series.map(item => `${item.label} (${metrics[metric].unit})`)].forEach(label => {
      const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = label; head.append(cell);
    });
    table.tHead.replaceChildren(head);
    const rows = x.map((hz, i) => {
      const row = document.createElement('tr');
      [Math.round(hz), ...series.map(item => item.values[i] == null ? 'Unavailable' : item.values[i].toFixed(2))]
        .forEach(value => { const cell = document.createElement('td'); cell.textContent = value; row.append(cell); });
      return row;
    });
    table.tBodies[0].replaceChildren(...rows);
  }
  document.querySelector('.controls').addEventListener('change', draw);
  new ResizeObserver(draw).observe(chart);
  draw();
}

if (typeof document !== 'undefined') {
  const load = path => fetch(path).then(response => {
    if (!response.ok) throw new Error('Data unavailable');
    return response.json();
  });
  Promise.all([load('comparison-data.json'), load('combined-data.json').catch(() => null)]).then(([data, combined]) => {
    if (data.schema_version !== 1) throw new Error('Unsupported data');
    if (!combined || combined.schema_version !== 1 || !Array.isArray(combined.pairs) ||
      combined.frequency_hz.length !== data.frequency_hz.length ||
      combined.frequency_hz.some((hz, i) => Math.abs(hz - data.frequency_hz[i]) > 1e-7)) {
      combined = { frequency_hz: data.frequency_hz, pairs: [] };
    }
    renderComparison(data, combined);
    renderSweepSummary(data);
  }).catch(() => {
    document.querySelector('#explanation').textContent = 'The chart data could not be loaded. Open this page through the local web server and try again.';
  });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { chartSeries, chartBounds, frequencyRanges, restrictFrequencyRange, frequencyTicks, sweepSummaryRows, chartGuide };
}
