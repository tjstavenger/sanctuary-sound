/* Measured values and optional spatial estimates at proposed plan positions. */
function floorGuide(metric) {
  const descriptions = {
    spl: 'Compare relative level at the selected frequency across proposed locations.',
    c50_db: 'Compare sound in the first 50 milliseconds with later sound at each proposed location. Higher C50 means more early sound relative to late sound.',
    c80_db: 'Compare sound in the first 80 milliseconds with later sound at each proposed location. Higher C80 means more early sound relative to late sound.',
    t20_s: 'Compare how quickly sound fades at each proposed location. Higher T20 means sound lingers longer.'
  };
  return descriptions[metric] + ' Blue is lower and red is higher on the scale.';
}

function floorValue(record, metric, hz) {
  if (!record) return null;
  if (metric === 'spl') return record.spl[String(hz)] ?? null;
  return record.bands.find(band => band.hz === Number(hz))?.[metric] ?? null;
}

function floorColor(value, low, high) {
  if (value == null) return '#c7cfcc';
  const fraction = Math.max(0, Math.min(1, (value - low) / (high - low || 1)));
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

function renderFloor(plan, data) {
  const ns = 'http://www.w3.org/2000/svg';
  const get = id => document.getElementById(id);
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
  function draw() {
    const session = get('floor-session').value, speaker = get('floor-speaker').value;
    const metric = get('floor-metric').value, hz = Number(get('floor-frequency').value);
    get('floor-guide-text').textContent = floorGuide(metric);
    const unit = metric === 't20_s' ? 's' : 'dB';
    const records = data.records.filter(r => r.session === session && r.speaker === speaker);
    // Use the same scale for both sessions and speakers for this selection.
    const all = data.records.map(r => floorValue(r, metric, hz)).filter(v => v != null);
    const low = Math.min(...all), high = Math.max(...all);
    get('floor-color-key').hidden = !all.length;
    if (all.length) {
      const label = value => value.toFixed(1) + ' ' + unit;
      get('floor-key-low').textContent = label(low);
      get('floor-key-mid').textContent = high === low ? '' : label((low + high) / 2);
      get('floor-key-high').textContent = high === low ? '' : label(high);
    }
    get('floor-scale').textContent = all.length
      ? 'Color scale: ' + low.toFixed(1) + ' to ' + high.toFixed(1) + ' ' + unit + ' (blue to red).'
      : 'No values available.';
    const points = get('floor-points'), body = get('floor-table').tBodies[0];
    points.replaceChildren();
    body.replaceChildren();
    const heat = get('floor-heat');
    const estimated = get('floor-mode').value === 'estimated';
    heat.replaceChildren();
    get('floor-estimate-note').hidden = !estimated;
    if (estimated) {
      const samples = plan.points.map(point => ({
        ...point,
        value: floorValue(records.find(r => r.number === point.number), metric, hz)
      })).filter(point => Number.isFinite(point.value));
      const hull = floorHull(samples);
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
      if (hull.length) get('floor-estimate-note').textContent = 'Estimated heatmap across the marked seating areas. Colors use nearby measurements. Beyond the outermost measurements, these are less reliable extrapolated estimates. Placement is still a preview.';
    }
    const describe = (number, record, value) => 'Point ' + number + ' · ' + (record?.name ?? 'No matching measurement') + ' · ' + (value == null ? 'Unavailable' : value.toFixed(1) + ' ' + unit);
    const updateSelection = () => {
      const record = records.find(r => r.number === selected);
      get('floor-selection').textContent = selected == null ? 'Select a numbered point.' : describe(selected, record, floorValue(record, metric, hz));
      points.querySelectorAll('.floor-point').forEach(p => p.classList.toggle('selected', Number(p.dataset.number) === selected));
    };
    plan.points.forEach(point => {
      const record = records.find(r => r.number === point.number);
      const value = floorValue(record, metric, hz);
      const group = make('g', { class: 'floor-point', tabindex: 0, role: 'button', 'aria-label': describe(point.number, record, value), 'data-number': point.number });
      group.append(make('circle', { cx: point.x, cy: point.y, r: 28, fill: floorColor(value, low, high) }));
      group.append(make('text', { x: point.x, y: point.y, fill: floorPointInk(value, low, high) }, point.number));
      const choose = () => { selected = point.number; updateSelection(); };
      group.addEventListener('click', choose);
      group.addEventListener('keydown', event => {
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
  Promise.all(['floor-locations.json', 'floor-data.json'].map(path => fetch(path).then(response => {
    if (!response.ok) throw new Error('Floor data unavailable');
    return response.json();
  }))).then(([plan, data]) => {
    if (plan.schema_version !== 1 || data.schema_version !== 1) throw new Error('Unsupported floor data');
    renderFloor(plan, data);
  }).catch(() => { document.getElementById('floor-error').textContent = 'The floor-plan data could not be loaded.'; });
}

if (typeof module !== 'undefined' && module.exports) module.exports = { floorValue, floorColor, floorGuide };
