/* Measured values and optional spatial estimates at plan locations. */
const FLOOR_RESPONSE_SCALE_DB = 3;

function floorGuide(metric, speaker = 'L', session = 'old') {
  const descriptions = {
    spl: 'Compare relative sound levels across locations.',
    c50_db: 'Higher C50 means more early sound relative to late sound, but neither direction is inherently better. C50 alone does not establish speech intelligibility or overall sound quality.',
    t20_s: 'Higher T20 means a longer decay estimate, not necessarily better or worse sound.'
  };
  const combined = speaker === 'LR'
    ? 'New L+R is measured directly on Dec 29, 2026. Old L+R is predicted from Jan 3, 2026 Left and Right measurements for identical mono input. Interference can change rapidly between seats.'
    : descriptions[metric] ?? '';
  const historical = session !== 'new'
    ? ' The Jan 3, 2026 Old session is historical and cannot be remeasured or corrected; playback/calibration may have differed, so cross-session values do not establish absolute loudness.'
    : '';
  const oldRight = speaker === 'R' && session !== 'new'
    ? ' This includes Old Right.' : '';
  const clarity = speaker === 'LR' && metric === 'c50_db'
    ? ' C50 alone does not establish speech intelligibility.' : '';
  const difference = session === 'difference'
    ? ' Differences compare New (Dec 29, 2026) with Old (Jan 3, 2026) at confirmed matching locations.' : '';
  return combined + historical + oldRight + clarity + difference;
}

function floorValue(record, metric, hz) {
  if (!record) return null;
  if (metric === 'spl') return null;
  return record.bands?.find(band => band.hz === Number(hz))?.[metric] ?? null;
}

// Cross-session differences require an explicit, complete physical mapping.
function floorMappingConfirmed(plan) {
  const mapping = plan.physical_mapping;
  if (plan.placement_status !== 'confirmed' || mapping?.status !== 'confirmed' ||
      typeof mapping.evidence !== 'string' || !mapping.evidence.trim() ||
      !Array.isArray(mapping.matches) || mapping.matches.length !== plan.points.length) return false;
  const numbers = new Set(plan.points.map(p => p.number));
  return numbers.size === plan.points.length && ['point', 'old_number', 'new_number'].every(key =>
    new Set(mapping.matches.map(m => m[key])).size === numbers.size &&
    mapping.matches.every(m => numbers.has(m[key])));
}

function floorLocation(plan, pointNumber, session) {
  if (!floorMappingConfirmed(plan)) return pointNumber;
  const match = plan.physical_mapping.matches.find(m => m.point === pointNumber);
  return match?.[session + '_number'] ?? null;
}

// Use the nearest log-frequency display bin, including its existing approval mask.
function floorPrediction(data, session, number, hz) {
  if (!data?.frequency_hz?.length || !Array.isArray(data.pairs)) return null;
  const axis = data.frequency_hz;
  let index = 0;
  for (let i = 1; i < axis.length; i++) {
    if (Math.abs(Math.log(axis[i] / hz)) < Math.abs(Math.log(axis[index] / hz))) index = i;
  }
  const pair = data.pairs.find(p => p.session === session && p.location_id === number);
  if (!pair || !Array.isArray(pair.usable_range_hz) || hz < pair.usable_range_hz[0] ||
      hz > pair.usable_range_hz[1]) return null;
  return Number.isFinite(pair.values?.[index]) ? pair.values[index] : null;
}

function floorBandValue(bands, session, speaker, number, band) {
  if (!bands?.bands?.some(b => b.id === band)) return null;
  const value = bands.records.find(r => r.session === session && r.speaker === speaker && r.number === number)?.values?.[band];
  return Number.isFinite(value) ? value : null;
}

function floorMapValue(plan, data, combined, point, session, speaker, metric, hz, bands = null) {
  if (session === 'difference') {
    if (!floorMappingConfirmed(plan)) return null;
    const old = floorMapValue(plan, data, combined, point, 'old', speaker, metric, hz, bands);
    const fresh = floorMapValue(plan, data, combined, point, 'new', speaker, metric, hz, bands);
    return Number.isFinite(old) && Number.isFinite(fresh) ? fresh - old : null;
  }
  const number = floorLocation(plan, point, session);
  if (bands?.bands?.some(b => b.id === hz)) {
    return metric === 'spl' ? floorBandValue(bands, session, speaker, number, hz) : null;
  }
  if (metric === 'spl' && bands?.smoothing?.centers_hz?.includes(Number(hz))) {
    const value = bands.records.find(r => r.session === session && r.speaker === speaker && r.number === number)?.smoothed?.[String(hz)];
    return Number.isFinite(value) ? value : null;
  }
  if (speaker === 'LR' && metric === 'spl') return floorPrediction(combined, session, number, hz);
  const record = data.records.find(r => r.session === session && r.speaker === speaker && r.number === number);
  return floorValue(record, metric, hz);
}

function floorBounds(values, difference = false) {
  const valid = values.filter(Number.isFinite);
  if (!valid.length) return null;
  const limit = Math.max(...valid.map(Math.abs));
  return difference ? [-limit, limit] : [Math.min(...valid), Math.max(...valid)];
}

// Scale each selection independently. Estimates never enter this list.
function floorMedianScale(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return { median, low: sorted[0], high: sorted[sorted.length - 1] };
}

function floorSeatingSummary(points, valueAt) {
  const seatingNumbers = new Set(points
    .filter(point => Number.isInteger(point.number) && point.number >= 1 && point.number <= 9)
    .map(point => point.number));
  const values = Array.from({ length: 9 }, (_, index) => {
    const number = index + 1;
    return seatingNumbers.has(number) ? valueAt(number) : null;
  }).filter(Number.isFinite);
  return {
    minimum: values.length ? Math.min(...values) : null,
    maximum: values.length ? Math.max(...values) : null,
    span: values.length ? Math.max(...values) - Math.min(...values) : null,
    availableCount: values.length,
    totalCount: 9
  };
}

function floorPointLabel(number) {
  return number === 10 ? 'Point 10 · Tech alcove area (not a seating location)' : 'Point ' + number;
}

function floorResponseScale(values) {
  const scale = floorMedianScale(values);
  return scale ? { ...scale, low: scale.median - FLOOR_RESPONSE_SCALE_DB, high: scale.median + FLOOR_RESPONSE_SCALE_DB } : null;
}

// Cross-session differences are centered on zero, not the median difference.
function floorDifferenceScale(values, limit = null) {
  const bounds = floorBounds(values, true);
  return bounds ? { median: 0, low: limit === null ? bounds[0] : -limit, high: limit === null ? bounds[1] : limit } : null;
}

function floorScaleLabels({ low, median, high }, unit) {
  const format = value => value.toFixed(1) + ' ' + unit;
  const offset = value => {
    const rounded = Number((value - median).toFixed(1));
    return (rounded > 0 ? '+' : '') + format(rounded === 0 ? 0 : rounded);
  };
  if (unit === 'dB') return { low: high === low ? '' : offset(low), mid: '0.0 dB', high: high === low ? '' : offset(high) };
  return { low: high === low ? '' : format(low), mid: format(median), high: high === low ? '' : format(high) };
}

function floorColorDirections(metric, session) {
  const difference = session === 'difference';
  if (metric === 'c50_db') return {
    low: difference ? 'Lower C50 vs Old' : 'Lower C50',
    mid: difference ? 'No change' : 'Median',
    high: difference ? 'Higher C50 vs Old' : 'Higher C50',
    explanation: 'Higher C50 means more early sound relative to later sound. Neither direction is inherently better; C50 alone does not establish speech intelligibility or overall sound quality.'
  };
  if (metric === 't20_s') return {
    low: difference ? 'Shorter vs Old' : 'Shorter estimate',
    mid: difference ? 'No change' : 'Median',
    high: difference ? 'Longer vs Old' : 'Longer estimate',
    explanation: 'Higher T20 means a longer decay estimate, not necessarily better or worse sound. T20 alone does not establish speech intelligibility or overall sound quality.'
  };
  return null;
}

function floorValueText(value, unit, session, median, low, high) {
  if (!Number.isFinite(value)) return 'Unavailable';
  let text = value.toFixed(1) + ' ' + unit;
  const medianRelative = unit === 'dB' && session !== 'difference' && Number.isFinite(median);
  if (medianRelative) {
    const offset = Number((value - median).toFixed(1));
    text += ' (' + (offset > 0 ? '+' : '') + (offset === 0 ? '0.0' : offset.toFixed(1)) + ' dB from median';
  }
  if (Number.isFinite(low) && value < low) text += (medianRelative ? '; below color range' : ' (below color range)');
  else if (Number.isFinite(high) && value > high) text += (medianRelative ? '; above color range' : ' (above color range)');
  if (medianRelative) text += ')';
  return text;
}

function floorHoverValueText(value, unit, session, median, low, high) {
  if (unit !== 'dB') return floorValueText(value, unit, session, median, low, high);
  if (!Number.isFinite(value) || !Number.isFinite(median)) return 'Unavailable';
  const offset = Number((value - median).toFixed(1));
  return (offset > 0 ? '+' : '') + (offset === 0 ? '0.0' : offset.toFixed(1)) + ' dB';
}

// Mirror the opposite speaker's values across the assumed plan centerline.
// Actual samples at the same position always take precedence.
function floorSamples(plan, speaker, valueAt, useSymmetry = false) {
  const measured = plan.points.map(p => ({ ...p, value: valueAt(p.number, speaker), source: 'measured' }))
    .filter(p => Number.isFinite(p.value));
  const axis = plan.symmetry?.axis_x;
  if (!useSymmetry || !Number.isFinite(axis)) return measured;
  const opposite = speaker === 'L' ? 'R' : speaker === 'R' ? 'L' : speaker;
  const samples = [...measured];
  for (const point of plan.points) {
    const x = 2 * axis - point.x, y = point.y;
    const value = valueAt(point.number, opposite);
    if (!Number.isFinite(value) || x < 0 || x > plan.width ||
        samples.some(p => p.x === x && p.y === y)) continue;
    samples.push({ number: point.number, x, y, value, source: 'mirrored', speaker: opposite });
  }
  return samples;
}

// Only seating-area measurements may influence the estimated seating surface.
// Mirrored samples must also land inside a seating area.
function floorSeatingSamples(plan, speaker, valueAt, useSymmetry, isSeating) {
  const seatingPlan = { ...plan, points: plan.points.filter(p => isSeating(p.x, p.y)) };
  return floorSamples(seatingPlan, speaker, valueAt, useSymmetry)
    .filter(p => isSeating(p.x, p.y));
}

function floorColor(value, low, high, median = (low + high) / 2, metric = 'spl') {
  if (value == null) return '#c7cfcc';
  value = Math.max(low, Math.min(high, value));
  const fraction = value === median || high === low ? 0.5 : value < median
    ? 0.5 * (value - low) / (median - low) : 0.5 + 0.5 * (value - median) / (high - median);
  const stops = metric === 'c50_db' || metric === 't20_s'
    ? [[33, 102, 172], [247, 247, 247], [178, 24, 43]]
    : [[36, 89, 166], [49, 184, 198], [255, 224, 115], [242, 138, 56], [181, 31, 54]];
  const position = fraction * (stops.length - 1);
  const index = Math.min(Math.floor(position), stops.length - 2);
  const mix = position - index;
  return 'rgb(' + stops[index].map((v, i) => Math.round(v + (stops[index + 1][i] - v) * mix)).join(',') + ')';
}

function floorPointInk(value, low, high, median, metric = 'spl') {
  if (value == null) return '#132d29';
  const rgb = floorColor(value, low, high, median, metric).match(/\d+/g).map(Number);
  const luminance = channels => channels.map(c => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const light = luminance(rgb), dark = luminance([19, 45, 41]);
  return (light + 0.05) / (dark + 0.05) >= 1.05 / (light + 0.05) ? '#132d29' : '#fff';
}

function renderFloor(plan, data, combined, bands) {
  const ns = 'http://www.w3.org/2000/svg';
  const get = id => document.getElementById(id);
  const tooltip = createValueTooltip();
  const map = get('floor-map');
  let hoverAt = () => null;
  let hoverLines = () => [];
  const showMapHover = event => {
    const point = svgPointerPosition(map, event.clientX, event.clientY);
    const result = point && hoverAt(point);
    if (result) tooltip.show(hoverLines(result), event.clientX, event.clientY);
    else tooltip.hide();
  };
  map.addEventListener('pointermove', showMapHover);
  map.addEventListener('pointerdown', showMapHover);
  map.addEventListener('pointerleave', () => tooltip.hide());
  const make = (tag, attrs, text) => {
    const element = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
    if (text != null) element.textContent = text;
    return element;
  };
  const speakers = get('floor-speakers');
  Object.entries(plan.speakers).forEach(([name, point]) => {
    speakers.append(make('rect', { x: point.x - 22, y: point.y - 22, width: 44, height: 44, rx: 5, fill: '#d9e5f3', stroke: '#4659a0', 'stroke-width': 4 }));
    speakers.append(make('text', { x: point.x, y: point.y + 2, 'dominant-baseline': 'central' }, name));
  });
  let selected = null;
  get('floor-session').querySelector('[value="difference"]').disabled = !floorMappingConfirmed(plan);
  function draw() {
    tooltip.hide();
    const session = get('floor-session').value, speaker = get('floor-speaker').value;
    const metricControl = get('floor-metric');
    const frequencyControl = get('floor-frequency');
    const metric = metricControl.value;
    Array.from(frequencyControl.options).forEach(option => {
      option.disabled = metric !== 'spl' && bands.bands.some(b => b.id === option.value);
    });
    if (frequencyControl.selectedOptions[0]?.disabled) frequencyControl.value = '1000';
    const choice = frequencyControl.value;
    const band = bands.bands.find(b => b.id === choice);
    const hz = band ? choice : Number(choice);
    const limits = get('floor-band-limits');
    limits.hidden = !band;
    limits.textContent = band ? 'Effective range: ' + band.effective_hz.map(n => Number(n.toFixed(2))).join('–') +
      ' Hz. Legend: band-average relative level (dB).' : '';
    get('floor-guide-text').textContent = floorGuide(metric, speaker, session) +
      (band ? ' Compare the band-average relative level across measured locations.' : '');
    const unit = metric === 't20_s' ? 's' : 'dB';
    const rawValueAt = (point, view, side = speaker) => floorMapValue(plan, data, combined, point, view, side, metric, hz, bands);
    const symmetryControl = get('floor-symmetry');
    symmetryControl.disabled = get('floor-mode').value !== 'estimated' || !Number.isFinite(plan.symmetry?.axis_x);
    const symmetry = symmetryControl.checked && !symmetryControl.disabled;
    get('floor-symmetry-note').hidden = !symmetry;
    const seating = ['seat-left', 'seat-left-center', 'seat-right-center', 'seat-right'].map(get);
    const isSeating = (x, y) => {
      const point = map.createSVGPoint();
      point.x = x;
      point.y = y;
      return seating.some(shape => shape.isPointInFill(point));
    };
    const seatingPoints = plan.points.filter(p => isSeating(p.x, p.y));
    // Only actual seating points for the current selection determine colors.
    const seatedValues = seatingPoints.map(p => rawValueAt(p.number, session));
    const scale = metric === 'spl'
      ? session === 'difference' ? floorDifferenceScale(seatedValues, FLOOR_RESPONSE_SCALE_DB) : floorResponseScale(seatedValues)
      : session === 'difference' ? floorDifferenceScale(seatedValues) : floorMedianScale(seatedValues);
    const valueAt = rawValueAt;
    const summary = floorSeatingSummary(plan.points, number => valueAt(number, session));
    const summaryElement = get('floor-evenness-summary');
    const format = value => value.toFixed(1) + ' ' + unit;
    const summarySource = speaker === 'LR'
      ? session === 'old' ? ' Old L+R is a calculated prediction, not a direct measurement.'
        : session === 'new' ? ' New L+R is directly measured.'
          : ' New L+R is measured; Old L+R is predicted.'
      : '';
    const summaryUnavailable = speaker === 'LR' && metric !== 'spl' && session !== 'new'
      ? ' Old L+R C50 and T20 are unavailable because the SPL prediction does not calculate combined metrics.'
      : '';
    summaryElement.textContent = summary.availableCount
      ? `Minimum ${format(summary.minimum)}; maximum ${format(summary.maximum)}; total span ${format(summary.span)} across ${summary.availableCount} of 9 seating locations.` +
        (summary.availableCount < summary.totalCount ? ' Missing values are excluded, not treated as zero.' : '') +
        summarySource
      : 'No valid values are available for seating locations 1–9; missing values are not treated as zero.' + summaryUnavailable + summarySource;
    const { low, high, median } = scale ?? { low: 0, high: 0, median: 0 };
    const hasScale = Boolean(scale);
    const directions = floorColorDirections(metric, session);
    const color = value => floorColor(value, low, high, median, metric);
    get('floor-color-key').hidden = !hasScale;
    get('floor-color-key').classList.toggle('metric-direction', Boolean(directions));
    get('floor-color-meaning').hidden = !directions || !hasScale;
    get('floor-color-meaning').textContent = directions?.explanation ?? '';
    if (hasScale) {
      const labels = floorScaleLabels(scale, unit);
      get('floor-key-low').textContent = labels.low;
      get('floor-key-mid').textContent = labels.mid;
      get('floor-key-high').textContent = labels.high;
      get('floor-key-low-label').textContent = directions?.low ?? '';
      get('floor-key-mid-label').textContent = directions?.mid ?? '';
      get('floor-key-high-label').textContent = directions?.high ?? '';
    }
    get('floor-scale').textContent = hasScale
      ? session === 'difference'
        ? metric === 'spl' ? 'Response difference scale: fixed at +/-' + FLOOR_RESPONSE_SCALE_DB + ' dB; 0 dB is yellow, negative is blue and positive is red. Values outside this range are clipped.'
          : metric === 'c50_db' ? 'C50 difference scale: lower values are blue, zero is neutral, and higher values are red.'
            : 'T20 difference scale: shorter estimates are blue, zero is neutral, and longer estimates are red.'
        : metric === 'spl' ? 'Response color scale: fixed at +/-' + FLOOR_RESPONSE_SCALE_DB + ' dB from the yellow median across response selections. Values outside this range are clipped.'
          : metric === 'c50_db' ? 'C50 color scale: blue marks lower values, neutral marks the median, and red marks higher values.'
            : 'T20 color scale: blue marks shorter estimates, neutral marks the median, and red marks longer estimates.'
      : 'No values available for this selection.';
    if (scale) get('floor-guide-text').textContent += session === 'difference'
      ? metric === 'spl' ? ' Yellow marks 0, blue marks negative differences and red marks positive differences.'
        : ' The neutral center marks no change; blue and red show opposite directions as described in the legend.'
      : metric === 'spl' ? ' Yellow marks the median for this selection. Colors show variation within the selection.'
        : ' The neutral center marks the median. Colors show lower-to-higher values, not better-to-worse sound.';
    if (metric === 'spl' && !band) get('floor-guide-text').textContent += ' Individual frequencies use 1/6-octave power averaging.';
    const points = get('floor-points'), body = get('floor-table').tBodies[0];
    points.replaceChildren();
    body.replaceChildren();
    const heat = get('floor-heat');
    const estimated = get('floor-mode').value === 'estimated';
    const samples = floorSeatingSamples(plan, speaker, (number, side) => valueAt(number, session, side), estimated && symmetry, isSeating);
    const hull = floorHull(samples);
    const markers = [
      ...plan.points.map(p => ({ ...p, value: valueAt(p.number, session), source: 'point' })),
      ...samples.filter(p => p.source === 'mirrored')
    ];
    hoverAt = point => floorHoverResult(markers, samples, hull, point.x, point.y,
      isSeating(point.x, point.y), estimated);
    hoverLines = result => {
      const label = result.source === 'point' ? `${floorPointLabel(result.number)} · ${session === 'difference' ? 'Calculated difference' : speaker === 'LR' && session === 'old' ? 'Calculated prediction' : metric === 'spl' && !band ? 'Measured, 1/6-octave average' : 'Measured'}`
        : result.source === 'mirrored' ? `Mirrored estimate · ${floorPointLabel(result.number)} (${result.speaker})`
        : result.source === 'extrapolated' ? 'Extrapolated estimate · outside sample boundary' : 'Estimated between points';
      const context = result.source === 'estimated' || result.source === 'extrapolated'
        ? (speaker === 'LR' && session === 'old' ? ' · L+R prediction' : '') + (symmetry ? ' · includes symmetry' : '') : '';
      return [label + context, floorHoverValueText(result.value, unit, session,
        scale?.median, scale?.low, scale?.high)];
    };
    heat.replaceChildren();
    const mirroredPoints = get('floor-mirrored-points');
    mirroredPoints.replaceChildren();
    get('floor-estimate-note').hidden = !estimated;
    if (estimated) {
      for (const p of samples.filter(p => p.source === 'mirrored')) {
        const marker = make('g', {});
        const path = `M ${p.x} ${p.y - 22} l 22 22 -22 22 -22 -22 Z`;
        marker.append(make('path', { d: path, fill: color(p.value), stroke: '#fff', 'stroke-width': 10, 'stroke-dasharray': '7 3' }));
        const outline = make('path', { d: path, fill: color(p.value), stroke: '#132d29', 'stroke-width': 4, 'stroke-dasharray': '5 3' });
        outline.append(make('title', {}, `Mirrored estimate from point ${p.number} (${p.speaker}): ${p.value.toFixed(1)} ${unit}`));
        marker.append(outline);
        mirroredPoints.append(marker);
        const row = document.createElement('tr');
        [`Mirrored from ${p.number} (${p.speaker})`, p.value.toFixed(1) + ' ' + unit].forEach(v => {
          const cell = document.createElement('td'); cell.textContent = v; row.append(cell);
        });
        body.append(row);
      }
      if (hull.length) {
        // Cover the entire marked seating area, including beyond the measured hull.
        const bounds = get('floor-seating-outlines').getBBox();
        const step = 10;
        const left = Math.floor(bounds.x / step) * step;
        const top = Math.floor(bounds.y / step) * step;
        const right = bounds.x + bounds.width, bottom = bounds.y + bounds.height;
        const cells = document.createDocumentFragment();
        for (let y = top; y < bottom; y += step) {
          for (let x = left; x < right; x += step) {
            const value = floorEstimate(samples, x + step / 2, y + step / 2);
            cells.append(make('rect', { x, y, width: step + 0.2, height: step + 0.2, fill: color(value) }));
          }
        }
        heat.append(cells);
      } else {
        get('floor-estimate-note').textContent = 'An estimated heatmap is unavailable with fewer than three non-collinear locations with values.';
      }
      if (hull.length) get('floor-estimate-note').textContent = 'Seating colors are estimated from seating-area points only. Other points remain available for inspection. Values beyond measured locations are less reliable.' +
        (speaker === 'LR' ? ' L+R interference can vary rapidly between seats.' : '');
    }
    const kind = (session === 'difference' ? 'Calculated difference' : speaker === 'LR' && session === 'old' ? 'Calculated prediction' : 'Measured value') +
      (band ? ' · band average' : metric === 'spl' ? ' · 1/6-octave average' : '');
    const describe = (number, value) => floorPointLabel(number) + ' · ' + kind + ' · ' +
      floorValueText(value, unit, session, scale?.median, scale?.low, scale?.high);
    const updateSelection = () => {
      get('floor-selection').textContent = selected == null ? 'Select a numbered point.' : describe(selected, valueAt(selected, session));
      points.querySelectorAll('.floor-point').forEach(p => p.classList.toggle('selected', Number(p.dataset.number) === selected));
    };
    plan.points.forEach(point => {
      const value = valueAt(point.number, session);
      const group = make('g', { class: 'floor-point', tabindex: 0, role: 'button', 'aria-label': describe(point.number, value), 'data-number': point.number });
      group.append((speaker === 'LR' && session === 'old') || session === 'difference'
        ? make('rect', { x: point.x - 25, y: point.y - 25, width: 50, height: 50, rx: 5, fill: color(value) })
        : make('circle', { cx: point.x, cy: point.y, r: 28, fill: color(value) }));
      group.append(make('text', { x: point.x, y: point.y, fill: floorPointInk(value, low, high, median, metric) }, point.number));
      if (point.number === 10) {
        group.append(make('text', { x: point.x - 36, y: point.y + 7, class: 'floor-point-label', 'aria-hidden': 'true' },
          'Tech alcove · not seating'));
      }
      const choose = () => { selected = point.number; updateSelection(); };
      group.addEventListener('click', choose);
      group.addEventListener('focus', () => {
        const bounds = group.getBoundingClientRect();
        tooltip.show(hoverLines({ ...point, value, source: 'point' }), bounds.right, bounds.top);
      });
      group.addEventListener('blur', () => tooltip.hide());
      group.addEventListener('keydown', event => {
        if (event.key === 'Escape') tooltip.hide();
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(); }
      });
      points.append(group);
      const row = document.createElement('tr');
      [floorPointLabel(point.number), value == null ? 'Unavailable' : value.toFixed(1) + ' ' + unit].forEach(v => {
        const cell = document.createElement('td'); cell.textContent = v; row.append(cell);
      });
      body.append(row);
    });
    updateSelection();
  }
  get('floor-controls').addEventListener('change', draw);
  draw();
}

if (typeof document !== 'undefined') {
  Promise.all(['floor-locations.json', 'floor-data.json', 'combined-data.json', 'floor-bands.json'].map(path => fetch(path).then(response => {
    if (!response.ok) throw new Error('Floor data unavailable');
    return response.json();
  }))).then(([plan, data, combined, bands]) => {
    if (plan.schema_version !== 1 || data.schema_version !== 1 || combined.schema_version !== 1 || bands.schema_version !== 1) throw new Error('Unsupported floor data');
    renderFloor(plan, data, combined, bands);
  }).catch(() => { document.getElementById('floor-error').textContent = 'The floor-plan data could not be loaded.'; });
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  floorValue, floorColor, floorColorDirections, floorPointInk, floorGuide, floorMappingConfirmed, floorLocation, floorPrediction, floorMapValue, floorBounds, floorMedianScale, floorSeatingSummary, floorPointLabel, floorResponseScale, floorDifferenceScale, floorScaleLabels, floorValueText, floorHoverValueText, floorBandValue, floorSamples, floorSeatingSamples
};
