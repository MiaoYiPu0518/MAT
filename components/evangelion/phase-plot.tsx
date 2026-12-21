"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./styles/evangelion-phase-plot.css";
import { useInView, useReducedMotion } from "./use-in-view";

/**
 * EvaPhasePlot: phase convergence after the show's link-sync screen. Each
 * link runs from its label, breaks downward and lands on a deviation axis.
 * As `progress` moves from 0 to 1 every link slides from its `from` offset to
 * its `to` offset; links inside the target band read LOCK.
 *
 * Motion is stepped (70 ms) with a small residual jitter that shrinks as the
 * links settle. Nothing runs offscreen or under prefers-reduced-motion.
 */
export interface EvaPhaseLink {
  key: string;
  label: string;
  sub?: string;
  /** offset at progress 0, in axis units */
  from: number;
  /** offset at progress 1 */
  to: number;
}

export interface EvaPhasePlotProps {
  links: EvaPhaseLink[];
  /** 0..1, where the links are between from and to */
  progress: number;
  /** half width of the axis */
  range?: number;
  /** half width of the target band */
  band?: number;
  title?: ReactNode;
  titleJp?: ReactNode;
  /** corner readout, e.g. "SCHEMATIC" */
  note?: ReactNode;
  className?: string;
  /** called with each link's live state */
  onState?: (states: { key: string; value: number; lock: boolean }[]) => void;
}

const STEP = 70;
const W = 1000;
const ROW = 46;
const TOP = 26;

export function EvaPhasePlot({ links, progress, range = 90, band = 12, title, titleJp, note, className, onState }: EvaPhasePlotProps) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: 0.15 });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);
  const [tick, setTick] = useState(0);
  const shownRef = useRef(0);
  const onStateRef = useRef(onState);
  useEffect(() => { onStateRef.current = onState; });

  useEffect(() => {
    if (reduced || !inView) return;
    const id = window.setInterval(() => {
      const d = progress - shownRef.current;
      shownRef.current = Math.abs(d) < 0.004 ? progress : shownRef.current + d * 0.09;
      setShown(shownRef.current);
      setTick((t) => t + 1);
    }, STEP);
    return () => window.clearInterval(id);
  }, [progress, inView, reduced]);

  const axisY = TOP + links.length * ROW + 70;
  const H = axisY + 60;
  const x0 = 250;
  const breakX = 430;
  const ax = (v: number) => 470 + ((v + range) / (2 * range)) * (W - 500);

  const at = reduced ? progress : shown;
  const values = links.map((l, i) => {
    const base = l.from + (l.to - l.from) * at;
    const jitter = reduced ? 0 : Math.sin(tick * 0.9 + i * 2.1) * (1 - at) * 4 + Math.sin(tick * 2.3 + i) * 0.8;
    return Math.max(-range, Math.min(range, base + jitter));
  });
  const states = links.map((l, i) => ({ key: l.key, value: values[i], lock: Math.abs(values[i]) <= band }));
  const signature = states.map((s) => `${s.key}:${s.lock}`).join("|");
  useEffect(() => { onStateRef.current?.(states); }, [signature]); // eslint-disable-line react-hooks/exhaustive-deps

  const ticks = [-range, -range * 2 / 3, -range / 3, 0, range / 3, range * 2 / 3, range];

  return (
    <div ref={ref} className={["eu-phase", className].filter(Boolean).join(" ")}>
      {(title || note) && (
        <div className="eu-phase-head">
          <span className="eu-phase-title">{title}{titleJp && <i>{titleJp}</i>}</span>
          {note && <span className="eu-phase-note">{note}</span>}
        </div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${typeof title === "string" ? title : "相位收敛"}：${states.filter((s) => s.lock).length} / ${links.length} 项进入目标区间`}>
        <rect className="eu-phase-band" x={ax(-band)} y={axisY - 26} width={ax(band) - ax(-band)} height={26} />
        {links.map((l, i) => {
          const y = TOP + i * ROW + 18;
          const lock = states[i].lock;
          const far = Math.abs(values[i]) > range * 0.55;
          const tone = lock ? "lock" : far ? "alert" : "drift";
          const px = ax(values[i]);
          return (
            <g key={l.key} data-tone={tone}>
              <text className="eu-phase-label" x={20} y={y + 4}>{l.label}</text>
              {l.sub && <text className="eu-phase-sub" x={20} y={y + 24}>{l.sub}</text>}
              <path className="eu-phase-line" d={`M${x0} ${y}H${breakX + i * 9}L${px} ${axisY - 8}`} />
              <rect className="eu-phase-mark" x={px - 7} y={axisY - 15} width={14} height={14} />
            </g>
          );
        })}
        <path className="eu-phase-axis" d={`M20 ${axisY}H${W - 10}`} />
        {ticks.map((t) => (
          <g key={t}>
            <path className="eu-phase-tick" d={`M${ax(t)} ${axisY - 8}V${axisY + 8}`} />
            <text className="eu-phase-tickl" x={ax(t)} y={axisY + 38} textAnchor="middle">{t === 0 ? "±0" : t > 0 ? `+${Math.round(t)}` : Math.round(t)}</text>
          </g>
        ))}
        <path className="eu-phase-zero" d={`M${ax(0)} ${axisY - 26}V${axisY + 14}`} />
      </svg>
      {/* narrow screens: one row per link, the same offsets on a short track */}
      <ul className="eu-phase-rows" aria-hidden="true">
        {links.map((l, i) => {
          const lock = states[i].lock;
          const tone = lock ? "lock" : Math.abs(values[i]) > range * 0.55 ? "alert" : "drift";
          const pct = ((values[i] + range) / (2 * range)) * 100;
          return (
            <li key={l.key} data-tone={tone}>
              <span className="eu-phase-rl"><b>{l.label}</b><small>{l.sub}</small></span>
              <span className="eu-phase-track">
                <i className="eu-phase-tband" style={{ left: `${50 - (band / range) * 50}%`, width: `${(band / range) * 100}%` }} />
                <i className="eu-phase-tzero" />
                <i className="eu-phase-tmark" style={{ left: `${pct}%` }} />
              </span>
              <span className="eu-phase-rs">{lock ? "已收敛" : "偏离"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
