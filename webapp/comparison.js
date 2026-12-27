/* Static chart rendering and comparison calculations. No external libraries. */
const metrics = {
  spl: { label: 'Relative response', unit: 'dB', explanation: 'Relative frequency response shows how the balance of sound changes from low to high frequencies.' },
  c50_db: { label: 'C50', unit: 'dB', explanation: 'C50 compares sound arriving in the first 50 milliseconds with later sound.' },
  c80_db: { label: 'C80', unit: 'dB', explanation: 'C80 uses an 80 millisecond window to compare early and later sound.' },
  t20_s: { label: 'T20', unit: 's', explanation: 'T20 estimates the time for sound to decay using part of the measured decay.' }
};
const colors = { old: '#a45b25', new: '#176e65', difference: '#4659a0' };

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

function renderComparison(data) {
  const chart = document.querySelector('#chart');
  const metricControl = document.querySelector('#metric');
  const ns = 'http://www.w3.org/2000/svg';
  function element(tag, attrs, content) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (content != null) node.textContent = content;
    return node;
  }
  function draw() {
    const speaker = document.querySelector('input[name="speaker"]:checked').value;
    const view = document.querySelector('input[name="view"]:checked').value;
    const metric = metricControl.value;
    const { x, series } = chartSeries(data, speaker, view, metric);
    const [low, high] = chartBounds(data, view, metric);
    const width = Math.max(260, Math.round(chart.clientWidth));
    const height = width < 520 ? 310 : 370;
    const left = 52, right = width - 15, top = 18, bottom = height - 52;
    const xMin = Math.min(...x), xMax = Math.max(...x);
    const sx = value => left + Math.log(value / xMin) / Math.log(xMax / xMin) * (right - left);
    const sy = value => bottom - (value - low) / (high - low) * (bottom - top);
    const svg = element('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-labelledby': 'svg-title svg-desc' });
    svg.append(element('title', { id: 'svg-title' }, `${metrics[metric].label}, ${speaker === 'L' ? 'left' : 'right'} speaker`));
    svg.append(element('desc', { id: 'svg-desc' }, 'Session summaries by frequency. Values are also available in the table below. Gaps indicate unavailable values.'));
    for (let i = 0; i <= 4; i++) {
      const value = low + (high - low) * i / 4, y = sy(value);
      svg.append(element('line', { x1: left, x2: right, y1: y, y2: y, class: 'grid' }));
      svg.append(element('text', { x: left - 8, y: y + 4, 'text-anchor': 'end', class: 'axis-label' }, Number(value.toFixed(2))));
    }
    const ticks = (width < 520 ? [63, 250, 1000, 4000, 16000] : [63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000])
      .filter(value => value >= xMin && value <= xMax);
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
    document.querySelector('#explanation').textContent = metrics[metric].explanation +
      (view === 'difference' ? ' Difference is the new session summary minus the old session summary.' : ' Lines show the mean across the ten measurements for each session.');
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
  fetch('comparison-data.json').then(response => {
    if (!response.ok) throw new Error('Data unavailable');
    return response.json();
  }).then(data => {
    if (data.schema_version !== 1) throw new Error('Unsupported data');
    renderComparison(data);
  }).catch(() => {
    document.querySelector('#explanation').textContent = 'The chart data could not be loaded. Open this page through the local web server and try again.';
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { chartSeries, chartBounds };
}
