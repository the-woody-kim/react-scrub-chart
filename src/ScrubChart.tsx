import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { areaPath, domainOf, indexAt, smoothPath, type Point } from "./curve.js";

export type ScrubSeries = {
  id: string;
  label: string;
  values: readonly number[];
  /** Any CSS colour. Falls back to the theme's `--scrub-series-N` colours. */
  color?: string;
};

export type ScrubMarker = {
  /** The data index the marker stands on. */
  index: number;
  /** Shown as a tag while the scrubber is on this index. */
  label: string;
  color?: string;
};

export type ScrubChartProps = {
  series: readonly ScrubSeries[];
  /** One label per data point, shown in the header while scrubbing. */
  labels?: readonly string[];
  /** Indices to label along the bottom. Defaults to the first and last. */
  ticks?: readonly number[];
  markers?: readonly ScrubMarker[];
  title?: string;
  /** Shown in the header when nobody is scrubbing. */
  restLabel?: string;
  /** The y-range. Defaults to zero (or the lowest value) up to the highest value. */
  domain?: readonly [number, number];
  /** Values to draw dashed guide lines at. Defaults to the quarters of the domain. */
  guides?: readonly number[];
  format?: (value: number) => string;
  /** Plot height in CSS pixels. The width follows the container. */
  height?: number;
  /** Fill under each line. */
  area?: boolean;
  onScrub?: (index: number | null) => void;
  className?: string;
};

const W = 600;
const plain = (value: number) => String(Math.round(value * 10) / 10);

/**
 * A line chart you read by dragging across it. Each series' value at the
 * scrubber shows in the readout, and markers name what happened at an index.
 * Pointer, touch and keyboard (arrow keys, Home, End, Escape) all scrub.
 */
export function ScrubChart({
  series,
  labels,
  ticks,
  markers = [],
  title,
  restLabel,
  domain,
  guides,
  format = plain,
  height = 160,
  area = true,
  onScrub,
  className,
}: ScrubChartProps) {
  const plot = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  // Read by the key handler, so two presses inside one frame both see the latest index.
  const current = useRef<number | null>(null);
  const [fromKeyboard, setFromKeyboard] = useState(false);
  const titleId = useId();

  const count = Math.max(0, ...series.map((s) => s.values.length));
  const [lo, hi] = domain ?? domainOf(series.flatMap((s) => s.values));
  const x = useCallback((i: number) => (count <= 1 ? 0 : (i / (count - 1)) * W), [count]);
  const y = useCallback((v: number) => height - ((v - lo) / (hi - lo || 1)) * height, [height, lo, hi]);

  const drawn = useMemo(
    () =>
      series.map((s, n) => {
        const points: Point[] = s.values.map((v, i) => [x(i), y(v)]);
        const line = smoothPath(points);
        return {
          ...s,
          line,
          fill: areaPath(line, points, y(Math.max(lo, Math.min(hi, 0)))),
          style: { "--series-color": s.color ?? `var(--scrub-series-${(n % 4) + 1})` } as CSSProperties,
        };
      }),
    [series, x, y, lo, hi],
  );

  const guideValues = guides ?? [0.25, 0.5, 0.75].map((t) => lo + (hi - lo) * t);
  const tickIndices = ticks ?? (count > 1 ? [0, count - 1] : []);
  const marker = index === null ? undefined : markers.find((m) => m.index === index);

  const scrub = (next: number | null, keyboard = false) => {
    current.current = next;
    setIndex(next);
    setFromKeyboard(keyboard);
    onScrub?.(next);
  };

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box || count === 0) return;
    scrub(indexAt((e.clientX - box.left) / box.width, count));
  };

  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (count === 0) return;
    const step = e.shiftKey ? Math.max(1, Math.round(count / 10)) : 1;
    const at = current.current ?? (e.key === "ArrowLeft" ? count : -1);
    const next =
      e.key === "ArrowRight" ? Math.min(count - 1, at + step)
      : e.key === "ArrowLeft" ? Math.max(0, at - step)
      : e.key === "Home" ? 0
      : e.key === "End" ? count - 1
      : e.key === "Escape" ? null
      : undefined;
    if (next === undefined) return;
    e.preventDefault();
    scrub(next, true);
  };

  const valueAt = (s: ScrubSeries) => s.values[index ?? s.values.length - 1];
  const header = index === null ? restLabel : labels?.[index];
  const announce =
    fromKeyboard && index !== null
      ? [labels?.[index], ...series.map((s) => `${s.label} ${format(s.values[index])}`), marker?.label]
          .filter(Boolean)
          .join(", ")
      : "";
  const left = (i: number) => `${(x(i) / W) * 100}%`;

  return (
    <figure className={["scrub-chart", className].filter(Boolean).join(" ")} aria-labelledby={title ? titleId : undefined}>
      {(title || header) && (
        <div className="scrub-head">
          {title && <strong id={titleId}>{title}</strong>}
          {header && <span>{header}</span>}
        </div>
      )}
      <dl className="scrub-readout">
        {drawn.map((s) => (
          <div key={s.id} style={s.style}>
            <dt><i aria-hidden="true" />{s.label}</dt>
            <dd>{format(valueAt(s))}</dd>
          </div>
        ))}
      </dl>
      <div
        ref={plot}
        className="scrub-plot"
        style={{ height }}
        tabIndex={0}
        aria-label={`${title ? `${title}. ` : ""}Use the arrow keys to read values.`}
        onPointerDown={track}
        onPointerMove={track}
        onPointerLeave={() => scrub(null)}
        onKeyDown={keys}
        onBlur={() => scrub(null)}
      >
        <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" aria-hidden="true">
          {guideValues.map((v) => <line key={v} className="scrub-guide" x1={0} x2={W} y1={y(v)} y2={y(v)} />)}
          {markers.map((m) => (
            <line
              key={`${m.index}-${m.label}`}
              className="scrub-marker"
              data-on={index === m.index || undefined}
              style={m.color ? ({ "--marker-color": m.color } as CSSProperties) : undefined}
              x1={x(m.index)} x2={x(m.index)} y1={0} y2={height}
            />
          ))}
          {area && drawn.map((s) => <path key={s.id} className="scrub-area" style={s.style} d={s.fill} />)}
          {drawn.map((s) => <path key={s.id} className="scrub-line" style={s.style} d={s.line} />)}
          {index !== null && <line className="scrub-cursor" x1={x(index)} x2={x(index)} y1={0} y2={height} />}
        </svg>
        {index !== null &&
          drawn.map((s) =>
            s.values[index] === undefined ? null : (
              <span
                key={s.id}
                className="scrub-dot"
                style={{ ...s.style, left: left(index), top: `${(y(s.values[index]) / height) * 100}%` }}
              />
            ),
          )}
        {marker && index !== null && (
          <span
            className="scrub-tag"
            data-edge={index > (count - 1) * 0.7 ? "end" : undefined}
            style={{ left: left(index), ...(marker.color ? ({ "--marker-color": marker.color } as CSSProperties) : {}) }}
          >
            {marker.label}
          </span>
        )}
      </div>
      {tickIndices.length > 0 && (
        <div className="scrub-ticks" aria-hidden="true">
          {tickIndices.map((i) => <span key={i} style={{ left: left(i) }}>{labels?.[i] ?? i}</span>)}
        </div>
      )}
      <span className="scrub-live" aria-live="polite">{announce}</span>
    </figure>
  );
}
