/* Static chart rendering and comparison calculations. No external libraries. */
const metrics = {
  spl: { label: 'Relative response', unit: 'dB' },
  c50_db: { label: 'C50', unit: 'dB' },
  t20_s: { label: 'T20', unit: 's' }
};
const colors = { old: '#a45b25', new: '#176e65', difference: '#4659a0' };
const chartGuides = {
  spl: 'The lines show relative tonal balance across frequencies. Playback levels may differ between sessions.',
  c50_db: 'C50 compares sound in the first 50 milliseconds with later sound. At 0 dB their energy is equal. C50 alone does not establish speech intelligibility or overall sound quality.',
  t20_s: 'T20 estimates how long sound takes to fade. A higher value means a longer decay estimate, not necessarily better or worse sound. T20 alone does not establish speech intelligibility or overall sound quality.'
};

function differenceGuide(metric) {
  const guides = {
    spl: 'Difference is New minus Old relative response. Above zero means the relative response is higher in New; below zero means it is lower in New. This does not compare absolute playback loudness.',
    c50_db: 'Difference is New minus Old C50. Above zero means New C50 is higher; below zero means it is lower. C50 compares early with later energy; C50 alone does not establish speech intelligibility or overall sound quality.',
    t20_s: 'Difference is New minus Old T20. Above zero means New has a longer T20 estimate; below zero means it is shorter. A longer decay is not automatically better or worse, and T20 alone does not establish speech intelligibility or overall sound quality.'
  };
  return guides[metric];
}

function gapGuide(metric) {
  return metric === 't20_s'
    ? 'Gaps indicate missing values or T20 fits that did not pass screening; they are not zero.'
    : 'Gaps indicate missing values, not zero.';
}

function metricAvailabilityGuide(metric) {
  return 'C50 and T20 use recorded REW one-third-octave bands, not frequency-response range presets. Old L+R C50/T20 cannot be predicted from the SPL pressure sum; New L+R values are direct measurements. ' +
    gapGuide(metric);
}

function combinedMetricGuide(metric, view) {
  const source = 'New L+R C50/T20 are direct December 29 measurements; Old L+R values are unavailable because the SPL pressure-sum prediction does not calculate combined metrics.';
  const metricGuide = view === 'difference' ? differenceGuide(metric) : chartGuides[metric];
  return `${source} ${metricGuide} ${gapGuide(metric)}`;
}

function chartGuide(metric, view, speaker = 'L') {
  const historicalNote = view === 'new' && metric !== 'c50_db' ? '' :
    ' The Old session is historical (Jan 3, 2026) and cannot be remeasured or corrected; playback/calibration may have differed, so cross-session results do not establish absolute loudness.';
  const comparisonNote = view === 'difference' ? differenceGuide(metric) + ' ' : '';
  const rightNote = speaker === 'R' && view !== 'new'
    ? ' Old Right is from that historical session.' : '';
  return (view === 'difference' ? comparisonNote : chartGuides[metric] + ' ') +
    gapGuide(metric) +
    historicalNote + rightNote;
}
const frequencyRanges = {
  all: { min: 150, max: 20000 },
  full: { min: 150, max: 20000 },
  bass: { min: 150, max: 250 },
  mid: { min: 250, max: 2000 },
  treble: { min: 2000, max: Infinity },
  speech: { min: 250, max: 8000, includeMax: true },
  500: { min: 500 / Math.pow(2, 1 / 12), max: 500 * Math.pow(2, 1 / 12), includeMax: true },
  1000: { min: 1000 / Math.pow(2, 1 / 12), max: 1000 * Math.pow(2, 1 / 12), includeMax: true },
  2000: { min: 2000 / Math.pow(2, 1 / 12), max: 2000 * Math.pow(2, 1 / 12), includeMax: true },
  4000: { min: 4000 / Math.pow(2, 1 / 12), max: 4000 * Math.pow(2, 1 / 12), includeMax: true },
  8000: { min: 8000 / Math.pow(2, 1 / 12), max: 8000 * Math.pow(2, 1 / 12), includeMax: true }
};
const thirdOctaveLabels = [200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600,
  2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000];
const thirdOctaveBands = thirdOctaveLabels.map((label, index) => {
  const centerHz = 1000 * Math.pow(2, (index - 7) / 3);
  const edgeRatio = Math.pow(2, 1 / 6);
  return { label, centerHz, lowHz: centerHz / edgeRatio, highHz: centerHz * edgeRatio };
});

function frequencyBandBins(x, range) {
  if (x.length < 2) return [];
  const bounds = frequencyRanges[range] || frequencyRanges.all;
  const binRatio = x[1] / x[0];
  if (!(binRatio > 1)) return [];
  const halfBinRatio = Math.sqrt(binRatio);
  const edges = [x[0] / halfBinRatio, ...x.map(hz => hz * halfBinRatio)];
  const frequencyTolerance = edges[0] * 1e-10;
  const bands = thirdOctaveBands.filter(band =>
    band.centerHz >= bounds.min &&
    (band.centerHz < bounds.max || (bounds.includeMax && band.centerHz === bounds.max)) &&
    band.lowHz >= edges[0] - frequencyTolerance &&
    band.highHz <= edges.at(-1) + frequencyTolerance);
  return bands.map(band => {
    const overlaps = [];
    for (let i = 0; i < x.length; i++) {
      const lowHz = Math.max(edges[i], band.lowHz);
      const highHz = Math.min(edges[i + 1], band.highHz);
      if (highHz > lowHz) overlaps.push({ index: i, logWidth: Math.log(highHz / lowHz) });
    }
    return { label: formatFrequency(band.label), centerHz: band.centerHz, overlaps };
  });
}

function frequencySummaryRows(x, series, range = 'all') {
  return frequencyBandBins(x, range).map(band => {
    const values = series.map(item => {
      if (item.values.length !== x.length) return null;
      let weightedPower = 0;
      let totalLogWidth = 0;
      for (const { index, logWidth } of band.overlaps) {
        const value = item.values[index];
        if (!Number.isFinite(value)) return null;
        weightedPower += Math.pow(10, value / 10) * logWidth;
        totalLogWidth += logWidth;
      }
      return totalLogWidth > 0 ? 10 * Math.log10(weightedPower / totalLogWidth) : null;
    });
    return { label: band.label, centerHz: band.centerHz, values };
  });
}

function frequencyBandCoverage(x, series, range = 'all') {
  return frequencyBandBins(x, range).map(band => ({
    label: band.label,
    available: series.every(item => item.values.length === x.length &&
      band.overlaps.every(({ index }) => Number.isFinite(item.values[index])))
  }));
}

// Select existing display bins by their center frequency. No values are interpolated.
function restrictFrequencyRange(result, range) {
  const bounds = frequencyRanges[range] || frequencyRanges.all;
  const indices = result.x.map((hz, i) => hz >= bounds.min && (hz < bounds.max || (bounds.includeMax && hz === bounds.max)) ? i : -1).filter(i => i >= 0);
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

function formatFrequency(hz) {
  if (hz >= 1000) {
    return `${Number((hz / 1000).toPrecision(3)).toLocaleString('en-US')} kHz`;
  }
  return `${Math.round(hz).toLocaleString('en-US')} Hz`;
}

function frequencyRangeDescription(x, range) {
  if (!x.length) return 'No measured frequencies are available for this selection.';
  const speechPreset = range === 'speech' ? ' (Speech preset: 250 Hz to 8 kHz).' : '.';
  return `Displayed frequency-bin centers: ${formatFrequency(x[0])} to ${formatFrequency(x.at(-1))}${speechPreset}`;
}

function zeroReferenceLabel(metric, view) {
  if (view === 'difference') {
    return {
      spl: '0 dB: no change in relative frequency response',
      c50_db: '0 dB: no change in C50',
      t20_s: '0 s: no change in T20'
    }[metric];
  }
  return metric === 'c50_db' ? '0 dB: equal early and later sound energy' : null;
}

// Select the nearest displayed bin on the logarithmic frequency axis.
function nearestChartBin(x, frequency) {
  if (!x.length || !Number.isFinite(frequency) || frequency <= 0) return -1;
  let low = 0, high = x.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (x[mid] < frequency) low = mid + 1;
    else high = mid;
  }
  return low > 0 && Math.abs(Math.log(x[low - 1] / frequency)) <= Math.abs(Math.log(x[low] / frequency)) ? low - 1 : low;
}

function chartHoverLines(x, series, index, unit) {
  if (index < 0 || index >= x.length) return [];
  return [Number(x[index].toFixed(1)).toLocaleString('en-US') + ' Hz', ...series.map(item => {
    const value = item.values[index];
    return item.label.replace(/\s*Â?·\s*/g, ' · ') + ': ' + (Number.isFinite(value) ? value.toFixed(2) + ' ' + unit : 'Unavailable');
  })];
}

function chartSeries(data, speaker, view, metric, location = 'all') {
  const values = session => metric === 'spl'
    ? location === 'all'
      ? data.sessions[session][speaker].spl
      : data.sessions[session][speaker].locations.find(item => item.number === Number(location)).spl
    : data.sessions[session][speaker].bands.map(band => band[metric]);
  const x = metric === 'spl' ? data.frequency_hz : data.sessions.old[speaker].bands.map(band => band.hz);
  const old = values('old'), fresh = values('new');
  const locationLabel = location === 'all' ? '' : ` · Location ${location}`;
  const series = [];
  if (view === 'compare' || view === 'old') series.push({ key: 'old', label: `Old · Jan 3, 2026 · measured${locationLabel}`, values: old });
  if (view === 'compare' || view === 'new') series.push({ key: 'new', label: `New · Dec 29, 2026 · measured${locationLabel}`, values: fresh });
  if (view === 'difference') series.push({
    key: 'difference', label: `New (Dec 29, 2026) − Old (Jan 3, 2026)${locationLabel}`,
    values: fresh.map((value, i) => value == null || old[i] == null ? null : value - old[i])
  });
  return { x, series };
}

// Fit the displayed series with rounded ticks and a little breathing room.
function chartScale(series, metric, view, height = 300) {
  const values = series.flatMap(item => item.values.filter(Number.isFinite));
  if (!values.length) return view === 'difference'
    ? { low: -1, high: 1, ticks: [-1, -0.5, 0, 0.5, 1] }
    : { low: 0, high: 1, ticks: [0, 0.25, 0.5, 0.75, 1] };
  const includeZero = metric === 'c50_db' || view === 'difference';
  let min = Math.min(...values), max = Math.max(...values);
  if (includeZero) { min = Math.min(min, 0); max = Math.max(max, 0); }
  const padding = (max - min) * 0.05 || Math.max(Math.abs(min) * 0.05, 0.1);
  min -= padding; max += padding;
  const target = Math.max(3, Math.min(7, Math.floor(height / 50)));
  const rawStep = (max - min) / target;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 2.5, 5, 10].find(n => n * magnitude >= rawStep) * magnitude;
  const first = Math.floor(min / step), last = Math.ceil(max / step);
  const low = first * step, high = last * step;
  const ticks = Array.from({ length: last - first + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(12)));
  return { low, high, ticks };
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

function renderFrequencySummary(rows, series, predicted) {
  const table = document.querySelector('#frequency-summary-table');
  const head = document.createElement('tr');
  const labels = series.map(item => item.key === 'difference' ? 'New − Old' :
    `${item.key === 'old' ? 'Old' : 'New'} · ${item.key === 'old' && predicted ? 'predicted' : 'measured'}`);
  ['1/3-octave band', ...labels.map(label => `${label} (dB)`)].forEach(label => {
    const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = label; head.append(cell);
  });
  table.tHead.replaceChildren(head);
  const body = rows.map(row => {
    const tr = document.createElement('tr');
    [row.label, ...row.values.map(value => Number.isFinite(value) ? value.toFixed(1) : 'Unavailable')]
      .forEach((value, index) => {
        const cell = document.createElement(index === 0 ? 'th' : 'td');
        if (index === 0) cell.scope = 'row';
        cell.textContent = value;
        tr.append(cell);
      });
    return tr;
  });
  table.tBodies[0].replaceChildren(...body);
}

function renderComparison(data, combined) {
  const chart = document.querySelector('#chart');
  const tooltip = createValueTooltip();
  const metricControl = document.querySelector('#metric');
  const rangeControl = document.querySelector('#range');
  const locationControl = document.querySelector('#chart-location');
  const ns = 'http://www.w3.org/2000/svg';
  function element(tag, attrs, content) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (content != null) node.textContent = content;
    return node;
  }
  function draw() {
    tooltip.hide();
    const combinedRadio = document.querySelector('input[name="speaker"][value="LR"]');
    combinedRadio.disabled = false;
    if (combinedRadio.disabled && combinedRadio.checked) document.querySelector('input[name="speaker"][value="L"]').checked = true;
    const speaker = document.querySelector('input[name="speaker"]:checked').value;
    const view = document.querySelector('input[name="view"]:checked').value;
    const metric = metricControl.value;
    const range = metric === 'spl' ? rangeControl.value : 'all';
    document.querySelector('#range-control').hidden = metric !== 'spl';
    const frequencySummary = document.querySelector('#frequency-summary-details');
    frequencySummary.hidden = metric !== 'spl';
    document.querySelector('#sweep-details').hidden = metric !== 'spl';
    document.querySelector('#table-details summary').textContent = metric === 'spl'
      ? 'View chart-bin values (technical detail)'
      : 'View chart values as a table';
    const rangeSummary = document.querySelector('#range-summary');
    rangeSummary.hidden = metric !== 'spl';
    const predicted = speaker === 'LR';
    document.querySelector('#location-control').hidden = metric !== 'spl';
    for (const option of locationControl.options) {
      if (option.value === 'all') {
        option.disabled = false;
        continue;
      }
      const available = session => combined.pairs.some(pair =>
        pair.session === session && String(pair.location_id) === option.value);
      option.disabled = speaker === 'LR'
        ? view === 'old' ? !available('old')
          : view === 'new' ? !available('new')
            : !available('old') || !available('new')
        : false;
    }
    if (locationControl.selectedOptions[0]?.disabled) locationControl.value = 'all';
    const selectedLocation = metric === 'spl' ? locationControl.value : 'all';
    const result = predicted && metric === 'spl'
      ? combinedSeries(combined, view, selectedLocation)
      : chartSeries(data, speaker, view, metric, selectedLocation);
    const { x, series } = restrictFrequencyRange(result, range);
    if (metric === 'spl') {
      let summaryRows;
      if (view === 'difference') {
        const oldResult = predicted
          ? combinedSeries(combined, 'old', selectedLocation)
          : chartSeries(data, speaker, 'old', metric, selectedLocation);
        const newResult = predicted
          ? combinedSeries(combined, 'new', selectedLocation)
          : chartSeries(data, speaker, 'new', metric, selectedLocation);
        const oldSummary = frequencySummaryRows(oldResult.x, oldResult.series, range);
        const newSummary = frequencySummaryRows(newResult.x, newResult.series, range);
        const availableDifference = frequencyBandCoverage(result.x, result.series, range);
        summaryRows = oldSummary.map((row, i) => ({
          ...row,
          values: [row.values[0] == null || newSummary[i]?.values[0] == null ||
            !availableDifference[i]?.available
            ? null : newSummary[i].values[0] - row.values[0]]
        }));
      } else {
        summaryRows = frequencySummaryRows(result.x, result.series, range);
      }
      renderFrequencySummary(summaryRows, series, predicted);
    }
    rangeSummary.textContent = frequencyRangeDescription(x, range);
    const metricAvailability = document.querySelector('#metric-availability');
    metricAvailability.hidden = metric === 'spl';
    metricAvailability.textContent = metricAvailabilityGuide(metric);
    const width = Math.max(260, Math.round(chart.clientWidth));
    const height = width < 520 ? 310 : 370;
    const left = 52, right = width - 15, top = 18, bottom = height - 52;
    const { low, high, ticks: yTicks } = chartScale(series, metric, view, bottom - top);
    const xMin = Math.min(...x), xMax = Math.max(...x);
    const sx = value => left + Math.log(value / xMin) / Math.log(xMax / xMin) * (right - left);
    const sy = value => bottom - (value - low) / (high - low) * (bottom - top);
    const svg = element('svg', { viewBox: `0 0 ${width} ${height}`, role: 'group', 'aria-labelledby': 'svg-title svg-desc' });
    const locationDescription = selectedLocation === 'all' ? 'All 10 locations, averaged' : `Location ${selectedLocation}`;
    svg.append(element('title', { id: 'svg-title' }, `${metrics[metric].label}, ${predicted ? 'L+R' : speaker === 'L' ? 'left speaker' : 'right speaker'}, ${locationDescription}`));
    svg.append(element('desc', { id: 'svg-desc' }, `${selectedLocation === 'all' ? 'Ten-location averages' : `Individual measurement at location ${selectedLocation}`} by frequency. Frequency-band summaries and chart-bin values are available in tables below. ${gapGuide(metric)}`));
    yTicks.forEach(value => {
      const y = sy(value);
      svg.append(element('line', { x1: left, x2: right, y1: y, y2: y, class: 'grid' }));
      svg.append(element('text', { x: left - 8, y: y + 4, 'text-anchor': 'end', class: 'axis-label' }, Number(value.toFixed(2))));
    });
    const ticks = frequencyTicks(xMin, xMax, right - left);
    ticks.forEach(value => {
      const px = sx(value);
      svg.append(element('line', { x1: px, x2: px, y1: top, y2: bottom, class: 'grid' }));
      svg.append(element('text', { x: px, y: bottom + 18, 'text-anchor': 'middle', class: 'axis-label' }, formatFrequency(value)));
    });
    svg.append(element('text', { x: (left + right) / 2, y: height - 5, 'text-anchor': 'middle', class: 'axis-label' }, 'Frequency (log scale)'));
    svg.append(element('text', { x: left, y: 12, class: 'axis-label' }, metrics[metric].unit));
    const zeroLabel = zeroReferenceLabel(metric, view);
    if (zeroLabel && low <= 0 && high >= 0) {
      const line = element('line', { x1: left, x2: right, y1: sy(0), y2: sy(0), class: 'zero-line' });
      line.append(element('title', {}, zeroLabel));
      svg.append(line);
    }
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
    if (x.length > 1) {
      const cursor = element('line', { x1: left, x2: left, y1: top, y2: bottom, class: 'chart-cursor', visibility: 'hidden' });
      const hit = element('rect', { x: left, y: top, width: right - left, height: bottom - top,
        class: 'chart-hit', tabindex: 0, role: 'group', 'aria-label': 'Chart values. Use left and right arrow keys to explore frequencies.' });
      let index = -1;
      const show = (i, clientX, clientY) => {
        index = i;
        const px = sx(x[i]);
        cursor.setAttribute('x1', px); cursor.setAttribute('x2', px); cursor.setAttribute('visibility', 'visible');
        const lines = chartHoverLines(x, series, i, metrics[metric].unit);
        hit.setAttribute('aria-label', lines.join(', ') + '. Use left and right arrow keys to explore.');
        tooltip.show(lines, clientX, clientY);
      };
      const showAtBin = i => {
        const point = svg.createSVGPoint(); point.x = sx(x[i]); point.y = top;
        const screen = point.matrixTransform(svg.getScreenCTM());
        show(i, screen.x, screen.y);
      };
      const hide = () => { tooltip.hide(); cursor.setAttribute('visibility', 'hidden'); };
      hit.addEventListener('pointermove', event => {
        const point = svgPointerPosition(svg, event.clientX, event.clientY);
        if (!point) return;
        const hz = xMin * Math.exp((point.x - left) / (right - left) * Math.log(xMax / xMin));
        show(nearestChartBin(x, hz), event.clientX, event.clientY);
      });
      hit.addEventListener('pointerdown', event => {
        const point = svgPointerPosition(svg, event.clientX, event.clientY);
        if (point) show(nearestChartBin(x, xMin * Math.exp((point.x - left) / (right - left) * Math.log(xMax / xMin))), event.clientX, event.clientY);
      });
      hit.addEventListener('pointerleave', hide);
      hit.addEventListener('focus', () => showAtBin(index < 0 ? 0 : index));
      hit.addEventListener('blur', hide);
      hit.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(event.key)) return;
        event.preventDefault();
        if (event.key === 'Escape') { hide(); return; }
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? x.length - 1 :
          Math.max(0, Math.min(x.length - 1, index + (event.key === 'ArrowLeft' ? -1 : 1)));
        showAtBin(next);
      });
      svg.append(cursor, hit);
    }
    chart.replaceChildren(svg);
    const locationGuide = metric === 'spl'
      ? selectedLocation === 'all'
        ? ' The average represents the ten locations. Select a numbered location to view its individual response.'
        : ` Location ${selectedLocation} shows one measurement, smoothed directly from its raw REW export into the chart's display bins. The Old and New numbered points are confirmed to be the same physical location.`
      : '';
    document.querySelector('#chart-guide-text').textContent = (predicted ? (metric === 'spl'
      ? 'New L+R was measured directly on Dec 29, 2026. Old L+R is predicted from Jan 3, 2026 Left and Right measurements for identical mono input. The historical Old session cannot be remeasured or corrected; playback/calibration may have differed, so cross-session results do not establish absolute loudness.' +
        (view === 'difference' ? ` ${differenceGuide(metric)} ` : ' ') + gapGuide(metric)
      : combinedMetricGuide(metric, view))
      : chartGuide(metric, view, speaker)) + locationGuide;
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
  let resizePending = false;
  const resizeObserver = new ResizeObserver(() => {
    if (resizePending) return;
    resizePending = true;
    requestAnimationFrame(() => {
      resizePending = false;
      draw();
    });
  });
  resizeObserver.observe(chart);
  draw();
}

if (typeof document !== 'undefined') {
  const load = path => fetch(path).then(response => {
    if (!response.ok) throw new Error('Data unavailable');
    return response.json();
  });
  Promise.all([load('comparison-data.json'), load('combined-data.json').catch(() => null)]).then(([data, combined]) => {
    if (data.schema_version !== 2) throw new Error('Unsupported data');
    if (!combined || combined.schema_version !== 1 || !Array.isArray(combined.pairs) ||
      combined.frequency_hz.length !== data.frequency_hz.length ||
      combined.frequency_hz.some((hz, i) => Math.abs(hz - data.frequency_hz[i]) > 1e-7)) {
      combined = { frequency_hz: data.frequency_hz, pairs: [] };
    }
    renderComparison(data, combined);
    renderSweepSummary(data);
  }).catch(() => {
    document.querySelector('#chart-guide-text').textContent = 'The chart data could not be loaded. Open this page through the local web server and try again.';
  });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { chartSeries, chartScale, frequencyRanges, restrictFrequencyRange, frequencyTicks, frequencySummaryRows, sweepSummaryRows, chartGuide, differenceGuide, gapGuide, metricAvailabilityGuide, combinedMetricGuide, formatFrequency, frequencyRangeDescription, zeroReferenceLabel, nearestChartBin, chartHoverLines };
}
