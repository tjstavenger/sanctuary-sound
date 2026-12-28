/* Measured values and optional spatial estimates at plan locations. */
function floorGuide(metric, speaker = 'L', session = 'old') {
  if (speaker === 'LR') return 'Squares show calculated predictions for identical mono input. Interference can change rapidly between seats.';
  const descriptions = {
    spl: 'Compare relative sound levels across locations.',
    c50_db: 'Higher C50 means more early sound relative to late sound.',
    t20_s: 'Higher T20 means sound lingers longer.'
  };
  return (descriptions[metric] ?? '') + (session === 'difference' ? ' Differences use matching locations.' : '');
}

function floorValue(record, metric, hz) {
  if (!record) return null;
  if (metric === 'spl') return record.spl[String(hz)] ?? null;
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
  if (speaker === 'LR') return metric === 'spl' ? floorPrediction(combined, session, number, hz) : null;
  const record = data.records.find(r => r.session === session && r.speaker === speaker && r.number === number);
  return floorValue(record, metric, hz);
}

function floorBounds(values, difference = false) {
  const valid = values.filter(Number.isFinite);
  if (!valid.length) return null;
  const limit = Math.max(...valid.map(Math.abs));
  return difference ? [-limit, limit] : [Math.min(...valid), Math.max(...valid)];
}

// Center coverage on the typical seating-area location for this selection.
// Both sessions share the center and bounds. Estimates never enter this list.
function floorMedianScale(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const limit = Math.max(...sorted.map(value => Math.abs(value - median)));
  return { median, low: -limit, high: limit };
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

function floorColor(value, low, high) {
  if (value == null) return '#c7cfcc';
  const fraction = high === low ? 0.5 : Math.max(0, Math.min(1, (value - low) / (high - low)));
  const stops = [[36, 89, 166], [49, 184, 198], [255, 224, 115], [242, 138, 56], [181, 31, 54]];
  const position = fraction * (stops.length - 1);
  const index = Math.min(Math.floor(position), stops.length - 2);
  const mix = position - index;
  return 'rgb(' + stops[index].map((v, i) => Math.round(v + (stops[index + 1][i] - v) * mix)).join(',') + ')';
}

function floorPointInk(value, low, high) {
  if (value == null) return '#132d29';
  const rgb = floorColor(value, low, high).match(/\d+/g).map(Number);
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
    Array.from(metricControl.options).forEach(option => { option.disabled = speaker === 'LR' && option.value !== 'spl'; });
    if (speaker === 'LR') metricControl.value = 'spl';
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
    get('floor-guide-text').textContent = band && speaker !== 'LR'
      ? 'Compare the band-average relative level across measured locations. ' +
        (session === 'difference' ? 'Differences use confirmed matching locations. ' : '') +
        'Blue is lower and red is higher on the scale.'
      : (band ? 'Compare the band-average relative level across measured locations. ' : '') + floorGuide(metric, speaker, session);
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
    // Keep the same scale across sessions. Differences use symmetric bounds.
    const center = metric === 'spl' && session !== 'difference'
      ? floorMedianScale(seatingPoints.flatMap(p => ['old', 'new'].map(s => rawValueAt(p.number, s)))) : null;
    const all = metric === 'spl' && session !== 'difference' ? [] : band ? seatingPoints.flatMap(p => (session === 'difference' ? ['difference'] : ['old', 'new'])
      .flatMap(s => (symmetry && speaker !== 'LR' ? ['L', 'R'] : [speaker]).map(side => rawValueAt(p.number, s, side)))).filter(Number.isFinite) : session === 'difference'
      ? seatingPoints.flatMap(p => ['L', 'R', 'LR'].map(s => floorMapValue(plan, data, combined, p.number, session, s, metric, hz))).filter(Number.isFinite)
      : speaker === 'LR'
        ? seatingPoints.flatMap(p => ['old', 'new'].map(s => rawValueAt(p.number, s))).filter(Number.isFinite)
        : seatingPoints.flatMap(p => ['old', 'new'].flatMap(s =>
          ['L', 'R'].map(side => rawValueAt(p.number, s, side)))).filter(Number.isFinite);
    const valueAt = (point, view, side = speaker) => {
      const value = rawValueAt(point, view, side);
      return center && Number.isFinite(value) ? value - center.median : value;
    };
    const [low, high] = center ? [center.low, center.high] : floorBounds(all, session === 'difference') ?? [0, 0];
    const hasScale = Boolean(center) || all.length > 0;
    get('floor-color-key').hidden = !hasScale;
    if (hasScale) {
      const label = value => value.toFixed(1) + ' ' + unit;
      get('floor-key-low').textContent = label(low);
      get('floor-key-mid').textContent = high === low ? '' : label((low + high) / 2);
      get('floor-key-high').textContent = high === low ? '' : label(high);
    }
    get('floor-scale').textContent = hasScale
      ? (center ? 'Level from shared seating median: ' : band ? 'Band-average relative level difference: ' : 'Color scale: ') +
        low.toFixed(1) + ' to ' + high.toFixed(1) + ' ' + unit + ' (blue to red).'
      : speaker === 'LR' ? 'No approved L+R predictions are available for this selection.' : 'No values available.';
    if (center) get('floor-guide-text').textContent += ' Yellow marks the shared Old/New seating median.';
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
      const label = result.source === 'point' ? `Point ${result.number} · ${session === 'difference' ? 'Calculated difference' : speaker === 'LR' ? 'Calculated prediction' : 'Measured'}`
        : result.source === 'mirrored' ? `Mirrored estimate · point ${result.number} (${result.speaker})`
        : result.source === 'extrapolated' ? 'Extrapolated estimate · outside sample boundary' : 'Estimated between points';
      const context = result.source === 'estimated' || result.source === 'extrapolated'
        ? (speaker === 'LR' ? ' · L+R prediction' : '') + (symmetry ? ' · includes symmetry' : '') : '';
      return [label + context, Number.isFinite(result.value) ? result.value.toFixed(1) + ' ' + unit +
        (center ? ' from shared median' : '') : 'Unavailable'];
    };
    heat.replaceChildren();
    const mirroredPoints = get('floor-mirrored-points');
    mirroredPoints.replaceChildren();
    get('floor-estimate-note').hidden = !estimated;
    if (estimated) {
      for (const p of samples.filter(p => p.source === 'mirrored')) {
        const marker = make('path', { d: `M ${p.x} ${p.y - 22} l 22 22 -22 22 -22 -22 Z`,
          fill: floorColor(p.value, low, high), stroke: '#132d29', 'stroke-width': 4, 'stroke-dasharray': '5 3' });
        marker.append(make('title', {}, `Mirrored estimate from point ${p.number} (${p.speaker}): ${p.value.toFixed(1)} ${unit}`));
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
            cells.append(make('rect', { x, y, width: step + 0.2, height: step + 0.2, fill: floorColor(value, low, high) }));
          }
        }
        heat.append(cells);
      } else {
        get('floor-estimate-note').textContent = 'An estimated heatmap is unavailable with fewer than three non-collinear locations with values.';
      }
      if (hull.length) get('floor-estimate-note').textContent = 'Seating colors are estimated from seating-area points only. Other points remain available for inspection. Values beyond measured locations are less reliable.' +
        (speaker === 'LR' ? ' L+R interference can vary rapidly between seats.' : '');
    }
    const kind = (session === 'difference' ? 'Calculated difference' : speaker === 'LR' ? 'Calculated prediction' : 'Measured value') +
      (band ? ' · band average' : '');
    const describe = (number, value) => 'Point ' + number + ' · ' + kind + ' · ' + (value == null ? 'Unavailable' : value.toFixed(1) + ' ' + unit);
    const updateSelection = () => {
      get('floor-selection').textContent = selected == null ? 'Select a numbered point.' : describe(selected, valueAt(selected, session));
      points.querySelectorAll('.floor-point').forEach(p => p.classList.toggle('selected', Number(p.dataset.number) === selected));
    };
    plan.points.forEach(point => {
      const value = valueAt(point.number, session);
      const group = make('g', { class: 'floor-point', tabindex: 0, role: 'button', 'aria-label': describe(point.number, value), 'data-number': point.number });
      group.append(speaker === 'LR' || session === 'difference'
        ? make('rect', { x: point.x - 25, y: point.y - 25, width: 50, height: 50, rx: 5, fill: floorColor(value, low, high) })
        : make('circle', { cx: point.x, cy: point.y, r: 28, fill: floorColor(value, low, high) }));
      group.append(make('text', { x: point.x, y: point.y, fill: floorPointInk(value, low, high) }, point.number));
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
      [point.number, value == null ? 'Unavailable' : value.toFixed(1) + ' ' + unit].forEach(v => {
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
  floorValue, floorColor, floorGuide, floorMappingConfirmed, floorLocation, floorPrediction, floorMapValue, floorBounds, floorMedianScale, floorBandValue, floorSamples, floorSeatingSamples
};
