/* Shared, viewport-positioned value readout for SVG charts. */
function svgPointerPosition(svg, clientX, clientY) {
  const matrix = svg.getScreenCTM();
  if (!matrix) return null;
  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  return point.matrixTransform(matrix.inverse());
}

function createValueTooltip() {
  const tooltip = document.createElement('div');
  tooltip.className = 'value-tooltip';
  tooltip.hidden = true;
  document.body.append(tooltip);
  window.addEventListener('scroll', () => { tooltip.hidden = true; }, { passive: true });
  return {
    show(lines, clientX, clientY) {
      tooltip.replaceChildren(...lines.map(line => {
        const row = document.createElement('div');
        row.textContent = line;
        return row;
      }));
      tooltip.hidden = false;
      const bounds = tooltip.getBoundingClientRect();
      const x = Math.max(8, Math.min(clientX + 14, window.innerWidth - bounds.width - 8));
      const y = Math.max(8, clientY + 14 + bounds.height <= window.innerHeight - 8
        ? clientY + 14 : clientY - bounds.height - 14);
      tooltip.style.left = x + 'px';
      tooltip.style.top = y + 'px';
    },
    hide() { tooltip.hidden = true; }
  };
}
