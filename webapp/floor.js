/* Measured values and optional spatial estimates at proposed plan positions. */
function floorValue(record, metric, hz) {
  if (!record) return null;
  if (metric === 'spl') return record.spl[String(hz)] ?? null;
  return record.bands.find(band => band.hz === Number(hz))?.[metric] ?? null;
}

function floorColor(value, low, high) {
  if (value == null) return '#c7cfcc';
  const fraction = Math.max(0, Math.min(1, (value - low) / (high - low || 1)));
  const start = [230, 241, 226], end = [130, 183, 165];
  return 'rgb(' + start.map((v, i) => Math.round(v + (end[i] - v) * fraction)).join(',') + ')';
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
    const unit = metric === 't20_s' ? 's' : 'dB';
    const records = data.records.filter(r => r.session === session && r.speaker === speaker);
    // Use the same scale for both sessions and speakers for this selection.
    const all = data.records.map(r => floorValue(r, metric, hz)).filter(v => v != null);
    const low = Math.min(...all), high = Math.max(...all);
    get('floor-scale').textContent = all.length
      ? 'Color scale: ' + low.toFixed(1) + ' to ' + high.toFixed(1) + ' ' + unit + ' (light to dark).'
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
      get('floor-hull').setAttribute('points', hull.map(p => p.x + ',' + p.y).join(' '));
      if (hull.length) {
        const step = 18;
        const left = Math.floor(Math.min(...hull.map(p => p.x)) / step) * step;
        const top = Math.floor(Math.min(...hull.map(p => p.y)) / step) * step;
        const right = Math.max(...hull.map(p => p.x)), bottom = Math.max(...hull.map(p => p.y));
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
      if (hull.length) get('floor-estimate-note').textContent = 'Estimated heatmap. Colors between markers are calculated from nearby points. Areas outside the boundary of available measurements are left blank. Placement is still a preview.';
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
      group.append(make('text', { x: point.x, y: point.y, fill: '#132d29' }, point.number));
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

if (typeof module !== 'undefined' && module.exports) module.exports = { floorValue, floorColor };
