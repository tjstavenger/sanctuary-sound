const assert = require('node:assert/strict');
const fs = require('node:fs');
const { floorSeatingSamples, floorMedianScale } = require('../webapp/floor.js');
const read = path => JSON.parse(fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const plan = read('webapp/floor-locations.json');
const html = fs.readFileSync('webapp/index.html', 'utf8');
// The seating paths currently consist of straight polygon edges.
const polygons = ['seat-left', 'seat-left-center', 'seat-right-center', 'seat-right'].map(id => {
  const path = html.match(new RegExp('id="' + id + '" d="([^"]+)"'))[1];
  return [...path.matchAll(/(\d+),(\d+)/g)].map(m => [Number(m[1]), Number(m[2])]);
});
function isSeating(x, y) {
  return polygons.some(vertices => {
    let inside = false;
    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
      const [xi, yi] = vertices[i], [xj, yj] = vertices[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  });
}
assert.deepEqual(plan.points.filter(p => isSeating(p.x, p.y)).map(p => p.number), [1,2,3,4,5,6,7,8,9]);
const values = n => n === 3 ? -25 : n === 10 ? -99 : 0;
const samples = floorSeatingSamples(plan, 'L', values, false, isSeating);
assert.equal(samples.length, 9);
assert.ok(samples.some(p => p.number === 3 && p.value === -25));
assert.ok(!samples.some(p => p.number === 10));
const scale = floorMedianScale(samples.map(p => p.value));
assert.equal(scale.low, -25);
assert.equal(scale.high, 0);
const mirrored = floorSeatingSamples(plan, 'L', values, true, isSeating);
assert.ok(mirrored.every(p => p.number !== 10 && isSeating(p.x, p.y)));
assert.equal(floorSeatingSamples(plan, 'L', values, false, () => false).length, 0);
console.log('Seating scale and interpolation checks passed.');
