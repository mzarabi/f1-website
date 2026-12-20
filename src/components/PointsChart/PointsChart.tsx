import { useCallback, useState } from 'react';
import type { Round } from '../../types/f1';
import styles from './PointsChart.module.css';

// Categorical slots validated for a dark surface; assigned in order, never cycled.
const COLORS = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b'];

const LABEL_GAP = 15;

export interface Series {
  id: string;
  name: string;
  /** Cumulative points after each round. */
  values: number[];
}

/** Pushes labels apart so close finishes stay readable. */
const spreadLabels = (positions: number[]) => {
  const order = positions.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  order.forEach((label, n) => {
    if (n > 0) label.y = Math.max(label.y, order[n - 1].y + LABEL_GAP);
  });
  const result: number[] = [];
  order.forEach(({ y, i }) => (result[i] = y));
  return result;
};

const PointsChart = ({
  rounds,
  series,
}: {
  rounds: Round[];
  series: Series[];
}) => {
  const [active, setActive] = useState<number>();
  // Drawn at the container's real width so text never shrinks with the chart.
  const [width, setWidth] = useState(720);
  const measure = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width)
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const narrow = width < 500;
  const height = narrow ? 220 : 300;
  const plot = {
    left: 34,
    right: width - (narrow ? 16 : 100),
    top: 12,
    bottom: height - 28,
  };
  const shown = series.slice(0, COLORS.length);
  const last = rounds.length - 1;
  if (last < 0) return null;

  const highest = Math.max(1, ...shown.flatMap((s) => s.values));
  const step = [5, 10, 25, 50, 100, 200, 500].find((s) => highest / s <= 5)!;
  const max = Math.ceil(highest / step) * step;

  const x = (i: number) =>
    plot.left + (i / Math.max(1, last)) * (plot.right - plot.left);
  const y = (value: number) =>
    plot.bottom - (value / max) * (plot.bottom - plot.top);
  const labels = spreadLabels(shown.map((s) => y(s.values[last])));

  const hover = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const svgX = ((event.clientX - box.left) / box.width) * width;
    const i = Math.round(
      ((svgX - plot.left) / (plot.right - plot.left)) * last
    );
    setActive(Math.min(last, Math.max(0, i)));
  };

  const keys = (event: React.KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive((i) => Math.min(last, Math.max(0, (i ?? last) + move)));
  };

  return (
    <figure className={styles.chart}>
      {shown.length > 1 && (
        <ul className={styles.legend}>
          {shown.map((s, i) => (
            <li key={s.id}>
              <span style={{ background: COLORS[i] }} />
              {s.name}
            </li>
          ))}
        </ul>
      )}

      <div ref={measure} className={styles.plot}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Championship points by round for ${shown.map((s) => s.name).join(', ')}`}
          tabIndex={0}
          onPointerMove={hover}
          onPointerLeave={() => setActive(undefined)}
          onKeyDown={keys}
          onBlur={() => setActive(undefined)}
        >
          {Array.from({ length: max / step + 1 }, (_, i) => i * step).map(
            (tick) => (
              <g key={tick}>
                <line
                  className={styles.grid}
                  x1={plot.left}
                  x2={plot.right}
                  y1={y(tick)}
                  y2={y(tick)}
                />
                <text x={plot.left - 8} y={y(tick) + 4} textAnchor="end">
                  {tick}
                </text>
              </g>
            )
          )}
          {rounds.map(
            (round, i) =>
              (i === last || (i % (narrow ? 8 : 4) === 0 && last - i > 1)) && (
                <text
                  key={round.round}
                  x={x(i)}
                  y={height - 8}
                  textAnchor="middle"
                >
                  R{round.round}
                </text>
              )
          )}

          {active !== undefined && (
            <line
              className={styles.crosshair}
              x1={x(active)}
              x2={x(active)}
              y1={plot.top}
              y2={plot.bottom}
            />
          )}

          {shown.map((s, n) => (
            <g key={s.id}>
              <polyline
                fill="none"
                stroke={COLORS[n]}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
              />
              <circle
                className={styles.marker}
                cx={x(active ?? last)}
                cy={y(s.values[active ?? last])}
                r={4}
                fill={COLORS[n]}
              />
              {!narrow && (
                <text
                  className={styles.endLabel}
                  x={plot.right + 10}
                  y={labels[n] + 4}
                >
                  {s.name.split(' ').at(-1)}
                </text>
              )}
            </g>
          ))}
        </svg>

        {active !== undefined && (
          <div
            className={styles.tooltip}
            style={
              active > last / 2
                ? { right: `${100 - (x(active) / width) * 100 + 2}%` }
                : { left: `${(x(active) / width) * 100 + 2}%` }
            }
            aria-live="polite"
          >
            <strong>{rounds[active].raceName}</strong>
            {shown
              .map((s, i) => ({ ...s, color: COLORS[i] }))
              .sort((a, b) => b.values[active] - a.values[active])
              .map((s) => (
                <div key={s.id}>
                  <span style={{ background: s.color }} />
                  {s.name}
                  <b>{s.values[active]}</b>
                </div>
              ))}
          </div>
        )}
      </div>

      <details className={styles.table}>
        <summary>View as table</summary>
        <div>
          <table>
            <thead>
              <tr>
                <th>Round</th>
                {shown.map((s) => (
                  <th key={s.id}>{s.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rounds.map((round, i) => (
                <tr key={round.round}>
                  <th>{round.raceName}</th>
                  {shown.map((s) => (
                    <td key={s.id}>{s.values[i]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
};

export default PointsChart;
