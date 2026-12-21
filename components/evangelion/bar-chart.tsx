"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { niceMax, type AreaDatum, type AreaSeries, type AreaTone } from "./area-chart";
import "./styles/evangelion-charts.css";

/**
 * EvaBarChart: a bar chart card from EvaAreaChart's family.
 *
 * One markup, two readings, chosen by the theme's CSS
 * (app/ui/evangelion/evangelion-charts.css):
 *
 * - Original draws the energy plate: the bars merge into one stepped green
 *   silhouette, square to the axes, highlighted columns become stacks of amber
 *   capsules, an amber tick ruler runs along the top, dotted vertical guides
 *   stand behind, a mint tick ruler sits underneath, and the title and status
 *   lines sit in thick rounded outline boxes.
 * - Modern and Mono draw a shadcn-style bar chart card: separate rounded bars,
 *   a quiet grid, x labels, and the status lines as small badges.
 *
 * Series colours come from tones, never from props. With warn and alert set,
 * a column past a threshold turns amber, then red (in Mono: brighter).
 */

export interface BarStatus {
  label: string;
  value: string;
  tone?: "amber" | "red" | "mint";
}

export interface EvaBarChartProps {
  data: AreaDatum[];
  xKey: string;
  /** stacked bottom to top in order */
  series: AreaSeries[];
  /** column indices drawn as amber capsule stacks (Original) or accent bars (Modern, Mono) */
  highlight?: number[];
  /** a column total at or past this turns amber */
  warn?: number;
  /** a column total at or past this turns red */
  alert?: number;
  /** status lines in the header, e.g. { label: "RADIATION", value: "NEGATIVE" } */
  status?: BarStatus[];
  /** outlined tags under the plot */
  tags?: string[];
  /** y axis with ticks */
  axes?: boolean;
  legend?: boolean;
  height?: number;
  title?: string;
  titleJp?: string;
  description?: string;
  footer?: ReactNode;
  footerNote?: ReactNode;
  ranges?: { label: string; points: number }[];
  formatX?: (v: number | string) => string;
  formatY?: (v: number) => string;
  className?: string;
}

const TONES: AreaTone[] = ["mint", "blue", "amber", "red"];

const GRADIENTS: AreaTone[] = ["mint", "blue", "amber", "red", "grey"];
const toneOf = (s: AreaSeries, k: number) => s.tone ?? TONES[k % TONES.length];

export function EvaBarChart({
  data,
  xKey,
  series,
  highlight = [],
  warn,
  alert,
  status,
  tags,
  axes = false,
  legend = false,
  height = 240,
  title,
  titleJp,
  description,
  footer,
  footerNote,
  ranges,
  formatX = (v) => String(v),
  formatY = (v) => (Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v))),
  className,
}: EvaBarChartProps) {
  const uid = useId().replace(/:/g, "");
  const plotRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(560);
  const [hover, setHover] = useState<number | null>(null);
  const [range, setRange] = useState(ranges ? ranges[0].points : 0);

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(160, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rows = useMemo(() => (range ? data.slice(-range) : data), [data, range]);

  const offset = data.length - rows.length;
  const hi = useMemo(() => new Set(highlight.map((i) => i - offset)), [highlight, offset]);

  const geo = useMemo(() => {
    const padL = axes ? 40 : 6, padR = 6, padT = 6, padB = 40;
    const W = width, H = height;
    const iw = W - padL - padR, ih = H - padT - padB;
    const base = padT + ih;
    const n = rows.length;
    const band = iw / Math.max(1, n);
    const vals = rows.map((r) => series.map((s) => Number(r[s.key]) || 0));
    const tot = vals.map((v) => v.reduce((a, b) => a + b, 0));
    const ymax = niceMax(Math.max(...tot));
    const level = (i: number): "warn" | "alert" | undefined =>
      alert != null && tot[i] >= alert ? "alert" : warn != null && tot[i] >= warn ? "warn" : undefined;
    const y = (v: number) => base - (v / ymax) * ih;
    const x0 = (i: number) => padL + i * band;

    // shadcn bars: one rect per series per column, stacked
    const bars = vals.map((v, i) => {
      let acc = 0;
      return v.map((val) => {
        const r = { x: x0(i) + band * 0.16, w: band * 0.68, y: y(acc + val), h: y(acc) - y(acc + val) };
        acc += val;
        return r;
      });
    });

    // the energy plate: columns that touch, so the tops read as one stepped
    // silhouette; highlighted columns are left empty for the capsules
    const plate = vals.flatMap((v, i) => {
      if (hi.has(i)) return [];
      let acc = 0;
      return v.map((val, k) => {
        const r = { i, k, x: x0(i) - 0.3, w: band + 0.6, y: y(acc + val), h: y(acc) - y(acc + val) };
        acc += val;
        return r;
      });
    });

    const CAP = 15;
    const caps = [...hi]
      .filter((i) => i >= 0 && i < n)
      .map((i) => {
        const count = Math.max(1, Math.round((tot[i] / ymax) * (ih / CAP)));
        return {
          i,
          pills: Array.from({ length: count }, (_, j) => ({
            x: x0(i) + band * 0.06,
            w: band * 0.88,
            y: base - (j + 1) * CAP + 2,
            h: CAP - 4,
          })),
        };
      });

    // the rulers
    const topTicks = Array.from({ length: Math.floor(iw / 9) }, (_, j) => ({
      x: padL + 4 + j * 9,
      major: j % 6 === 0,
      skip: j % 12 === 11,
    }));
    const axisTicks = Array.from({ length: Math.floor(iw / 6) + 1 }, (_, j) => ({
      x: padL + j * 6,
      major: j % 5 === 0,
    }));
    const guides = Array.from({ length: Math.ceil(iw / 36) + 2 }, (_, j) => padL + j * 36);

    const yTicks = Array.from({ length: 5 }, (_, i) => (ymax * i) / 4);
    const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 31))));
    return { W, H, padL, padT, iw, ih, base, band, x0, y, bars, plate, level, caps, topTicks, axisTicks, guides, yTicks, every, vals, n };
  }, [rows, series, width, height, axes, hi, warn, alert]);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor((e.clientX - r.left - geo.padL) / geo.band);
    setHover(i >= 0 && i < geo.n ? i : null);
  };

  const hx = hover != null ? geo.x0(hover) + geo.band / 2 : 0;
  const tipLeft = hover != null && hx > geo.W * 0.62;

  return (
    <div className={["eu-ac eu-bc", className].filter(Boolean).join(" ")}>
      {(title || ranges || status) && (
        <div className="eu-ac-head">
          <div className="eu-ac-titles">
            {title && (
              <div className="eu-ac-title">
                {title}
                {titleJp && <span className="eu-ac-jp">{titleJp}</span>}
              </div>
            )}
            {description && <div className="eu-ac-desc">{description}</div>}
          </div>
          {status && status.length > 0 && (
            <ul className="eu-chart-status" aria-label="Status">
              {status.map((s, i) => (
                <li key={s.label} data-tone={s.tone ?? "amber"} style={{ "--i": i } as CSSProperties}>
                  <span>{s.label}</span>
                  <b>{s.value}</b>
                </li>
              ))}
            </ul>
          )}
          {ranges && (
            <div className="eu-ac-ranges" role="group" aria-label="Range">
              {ranges.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  className="eu-ac-range"
                  aria-pressed={range === r.points}
                  onClick={() => setRange(r.points)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="eu-ac-plot" ref={plotRef}>
        <svg
          key={range}
          width={geo.W}
          height={geo.H}
          viewBox={`0 0 ${geo.W} ${geo.H}`}
          data-bloom
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={title ?? "Bar chart"}
        >
          <defs>
            <clipPath id={`${uid}-clip`}>
              <rect x={geo.padL} y={0} width={geo.iw} height={geo.base} />
            </clipPath>
            {GRADIENTS.map((tone) => (
              <linearGradient key={tone} id={`${uid}-${tone}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="eu-bc-stop-top" data-tone={tone} />
                <stop offset="1" className="eu-bc-stop-low" data-tone={tone} />
              </linearGradient>
            ))}
          </defs>

          {geo.yTicks.map((t, i) => (
            <line key={i} className="eu-ac-grid" x1={geo.padL} x2={geo.W - 6} y1={geo.y(t)} y2={geo.y(t)} />
          ))}
          {axes &&
            geo.yTicks.map((t, i) => (
              <text key={i} className="eu-ac-tick" x={geo.padL - 8} y={geo.y(t)} textAnchor="end" dominantBaseline="central">
                {formatY(t)}
              </text>
            ))}

          {hover != null && (
            <rect className="eu-bc-hover" x={geo.x0(hover)} y={geo.padT} width={geo.band} height={geo.ih} />
          )}

          {/* shadcn bars (Modern, Mono) */}
          <g className="eu-bc-bars">
            {geo.bars.map((col, i) =>
              col.map((b, k) => (
                <rect
                  key={`${i}-${k}`}
                  className="eu-bc-bar"
                  data-tone={hi.has(i) ? "amber" : toneOf(series[k], k)}
                  data-level={geo.level(i)}
                  data-top={k === col.length - 1 ? "" : undefined}
                  x={b.x}
                  width={b.w}
                  rx={k === col.length - 1 ? 4 : 0}
                  style={{ y: b.y, height: Math.max(0, b.h), "--i": i } as CSSProperties}
                />
              )),
            )}
          </g>

          {/* the energy plate (Original) */}
          <g className="eu-bc-plate" clipPath={`url(#${uid}-clip)`}>
            <g>
              <g className="eu-bc-guides">
                {geo.guides.map((gx) => (
                  <line key={gx} x1={gx} x2={gx} y1={geo.padT + 16} y2={geo.base} />
                ))}
              </g>
              <g className="eu-bc-ruler">
                {geo.topTicks.map((t) =>
                  t.skip ? null : (
                    <line key={t.x} data-major={t.major ? "" : undefined} x1={t.x} x2={t.x} y1={geo.padT} y2={geo.padT + (t.major ? 11 : 8)} />
                  ),
                )}
              </g>
              <g className="eu-bc-rise">
                {geo.plate.map((c) => {
                  const lv = geo.level(c.i);
                  const tone = lv === "alert" ? "red" : lv === "warn" ? "amber" : toneOf(series[c.k], c.k);
                  return (
                    <rect
                      key={`${c.i}-${c.k}`}
                      className="eu-bc-step"
                      data-level={lv}
                      x={c.x}
                      width={c.w}
                      fill={`url(#${uid}-${tone})`}
                      style={{ y: c.y, height: Math.max(0, c.h), "--i": c.i } as CSSProperties}
                    />
                  );
                })}
              </g>
              <g className="eu-bc-caps">
                {geo.caps.map((c) =>
                  c.pills.map((p, j) => (
                    <rect
                      key={`${c.i}-${j}`}
                      className="eu-bc-cap"
                      x={p.x}
                      y={p.y}
                      width={p.w}
                      height={p.h}
                      rx={p.h / 2}
                      style={{ "--j": j } as CSSProperties}
                    />
                  )),
                )}
              </g>
            </g>
          </g>

          {/* the floor: a mint tick ruler (Original), a hairline (Modern, Mono) */}
          <g className="eu-bc-axis">
            <line className="eu-bc-axis-line" x1={geo.padL} x2={geo.padL + geo.iw} y1={geo.base + 1} y2={geo.base + 1} />
            <line className="eu-bc-axis-line2" x1={geo.padL} x2={geo.padL + geo.iw} y1={geo.base + 12} y2={geo.base + 12} />
            {geo.axisTicks.map((t) => (
              <line
                key={t.x}
                className="eu-bc-axis-tick"
                data-major={t.major ? "" : undefined}
                x1={t.x}
                x2={t.x}
                y1={geo.base + (t.major ? 2 : 5)}
                y2={geo.base + (t.major ? 12 : 9)}
              />
            ))}
          </g>
          {rows.map((r, i) =>
            i % geo.every === 0 ? (
              <text key={i} className="eu-ac-tick eu-bc-xlabel" x={geo.x0(i) + geo.band / 2} y={geo.H - 8} textAnchor="middle">
                {formatX(r[xKey])}
              </text>
            ) : null,
          )}
        </svg>
        {hover != null && (
          <div className="eu-ac-tip" style={tipLeft ? { right: geo.W - hx + 12 } : { left: hx + 12 }}>
            <div className="eu-ac-tip-x">{formatX(rows[hover][xKey])}</div>
            {series.map((s, k) => (
              <div key={s.key} className="eu-ac-tip-row" data-tone={toneOf(s, k)}>
                <i />
                <span>{s.label}</span>
                <b>{formatY(geo.vals[hover][k])}</b>
              </div>
            ))}
          </div>
        )}
      </div>
      {tags && tags.length > 0 && (
        <ul className="eu-chart-tags">
          {tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      {legend && (
        <div className="eu-ac-legend">
          {series.map((s, k) => (
            <span key={s.key} data-tone={toneOf(s, k)}>
              <i />
              {s.label}
            </span>
          ))}
        </div>
      )}
      {(footer || footerNote) && (
        <div className="eu-ac-foot">
          {footer && <div className="eu-ac-foot-main">{footer}</div>}
          {footerNote && <div className="eu-ac-foot-note">{footerNote}</div>}
        </div>
      )}
    </div>
  );
}
