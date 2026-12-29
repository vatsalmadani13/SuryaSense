import { useEffect, useRef, useState } from 'react';
import { number } from '../utils/calc';
import './LineChart.css';

// A clean step for the side scale. Example: the highest value 503 gives steps of 200.
function niceStep(highest) {
  const rough = highest / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map((n) => n * power).find((step) => step >= rough);
}

// Joins the points with a smooth line that never goes above or below the real values.
function smoothPath(points) {
  const slope = points.map((p, i) => {
    if (i === 0 || i === points.length - 1) return 0;
    const before = p.y - points[i - 1].y;
    const after = points[i + 1].y - p.y;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`;
      const last = points[i - 1];
      const third = (p.x - last.x) / 3;
      return `C${last.x + third},${last.y + slope[i - 1] / 3} ${p.x - third},${p.y - slope[i] / 3} ${p.x},${p.y}`;
    })
    .join('');
}

// labels: what is written under each point
// lines: [{ name, values, colour }]
// showAll: write the number on every point, not only on the highest one
// names: plain text for each point, used in the hover box and the table
export default function LineChart({
  title,
  labels,
  names = labels,
  lines,
  digits = 0,
  showAll = false,
}) {
  const box = useRef(null);
  const [width, setWidth] = useState(900);
  const [active, setActive] = useState(null); // the point under the mouse or finger

  // Draw again when the space for the chart changes.
  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  const show = (value) => number(value, digits);
  const height = width < 600 ? 190 : 250;
  const top = 28;
  const highest = Math.max(...lines.flatMap((line) => line.values), 0.1);
  const step = niceStep(highest);
  const scaleTop = Math.ceil(highest / step) * step;
  const ticks = Array.from({ length: Math.round(scaleTop / step) + 1 }, (_, i) => i * step);

  const left = number(scaleTop).length * 8 + 14;
  const slot = (width - left) / labels.length;
  const x = (i) => left + slot * (i + 0.5);
  const y = (value) => top + (height - top) * (1 - value / scaleTop);

  const drawn = lines.map((line) => ({
    ...line,
    points: line.values.map((value, i) => ({ x: x(i), y: y(value) })),
  }));

  // The highest point of the first line shows its number.
  const best = lines[0].values.indexOf(Math.max(...lines[0].values));

  const pick = (e) => {
    const mouse = e.clientX - box.current.getBoundingClientRect().left;
    setActive(Math.min(labels.length - 1, Math.max(0, Math.floor((mouse - left) / slot))));
  };
  const onKey = (e) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    setActive((now) => (now === null ? 0 : (now + move + labels.length) % labels.length));
  };

  return (
    <figure className="line-chart">
      {lines.length > 1 && (
        <figcaption>
          {lines.map((line) => (
            <span key={line.name}>
              <i style={{ background: line.colour }} />
              {line.name}
            </span>
          ))}
        </figcaption>
      )}

      <div
        className="line-chart-box"
        ref={box}
        tabIndex={0}
        role="group"
        aria-label={`${title}. Use the left and right arrow keys to read each value.`}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={onKey}
      >
        <svg width={width} height={height + 6} aria-hidden="true">
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={left} x2={width} y1={y(tick)} y2={y(tick)} className="line-chart-grid" />
              <text x={left - 10} y={y(tick) + 4} textAnchor="end">
                {number(tick, step < 1 ? 1 : 0)}
              </text>
            </g>
          ))}
          {active !== null && (
            <line
              x1={x(active)}
              x2={x(active)}
              y1={top}
              y2={height}
              className="line-chart-cursor"
            />
          )}

          {/* Light colour under the first line */}
          <path
            d={`${smoothPath(drawn[0].points)}L${x(labels.length - 1)},${height}L${x(0)},${height}Z`}
            fill={lines[0].colour}
            opacity="0.12"
          />
          {drawn.map((line) => (
            <g key={line.name}>
              <path d={smoothPath(line.points)} stroke={line.colour} className="line-chart-line" />
              {line.points.map((point, i) => (
                <circle
                  key={i}
                  cx={point.x}
                  cy={point.y}
                  r={i === active ? 6 : 4}
                  fill={line.colour}
                  className="line-chart-dot"
                />
              ))}
            </g>
          ))}
          {active === null &&
            drawn[0].points.map(
              (point, i) =>
                (showAll || i === best) && (
                  <text key={i} x={point.x} y={point.y - 12} className="line-chart-best">
                    {show(lines[0].values[i])}
                  </text>
                ),
            )}
        </svg>

        {active !== null && (
          <div
            className="line-chart-tip"
            role="status"
            style={{ left: Math.min(width - 85, Math.max(85, x(active))) }}
          >
            <b>{names[active]}</b>
            {lines.map((line) => (
              <span key={line.name}>
                <i style={{ background: line.colour }} />
                {line.name} <strong>{show(line.values[active])}</strong>
              </span>
            ))}
          </div>
        )}

        <div
          className="line-chart-labels"
          style={{ marginLeft: left, gridTemplateColumns: `repeat(${labels.length}, 1fr)` }}
        >
          {labels.map((label, i) => (
            <div key={i}>{label}</div>
          ))}
        </div>
      </div>

      <details>
        <summary>See the numbers</summary>
        <table>
          <thead>
            <tr>
              <th />
              {lines.map((line) => (
                <th key={line.name} className="right">
                  {line.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {names.map((name, i) => (
              <tr key={i}>
                <th scope="row">{name}</th>
                {lines.map((line) => (
                  <td key={line.name} className="right">
                    {show(line.values[i])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
