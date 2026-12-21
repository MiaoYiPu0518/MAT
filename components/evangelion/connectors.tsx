"use client";

import { useEffect, useState, type ReactNode } from "react";
import "./styles/evangelion-connectors.css";
import { useInView, useReducedMotion } from "./use-in-view";

/**
 * EvaConnectors: a synapse connector bank after the show's plug-in screens.
 * Columns of slanted slabs, each with a socket tab and a code, wired to a
 * bus. When the bank scrolls into view the slabs engage one by one (stepped,
 * column by column). Slabs marked `fail` never engage and read red; a
 * border-line plate can be hung on any column.
 */
export type EvaConnectorStatus = "ok" | "fail";

export interface EvaConnectorColumn {
  key: string;
  label: string;
  code: string;
  /** one entry per slab; omitted entries engage normally */
  slabs: { code: string; status?: EvaConnectorStatus }[];
  /** hang the red border-line plate on this column */
  borderLine?: string;
}

const COL_W = 172;
const SLAB_H = 46;
const TOP = 76;

export function EvaConnectors({ columns, title, titleJp, note, step = 55, className }: {
  columns: EvaConnectorColumn[];
  title?: ReactNode;
  titleJp?: ReactNode;
  note?: ReactNode;
  step?: number;
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.3 });
  const reduced = useReducedMotion();
  const total = columns.reduce((n, c) => n + c.slabs.length, 0);
  const [lit, setLit] = useState(0);
  const shown = reduced ? total : lit;

  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setLit((n) => {
      if (n >= total) { window.clearInterval(id); return n; }
      return n + 1;
    }), step);
    return () => window.clearInterval(id);
  }, [inView, reduced, total, step]);

  const rows = Math.max(...columns.map((c) => c.slabs.length));
  const W = columns.length * COL_W + 20;
  const H = TOP + rows * SLAB_H + 30;

  let order = 0;
  let engaged = 0;
  const failed = columns.reduce((n, c) => n + c.slabs.filter((s) => s.status === "fail").length, 0);

  const drawn = columns.map((col, ci) => {
    const x = 20 + ci * COL_W;
    const rise = ci % 2 ? -1 : 1;
    const slabs = col.slabs.map((slab, i) => {
      const y = TOP + i * SLAB_H;
      const idx = order++;
      const on = idx < shown;
      const state = slab.status === "fail" ? (on ? "fail" : "idle") : on ? "ok" : "idle";
      if (state === "ok") engaged++;
      const sx = x + 46;
      const w = 104;
      const k = 12 * rise;
      const face = `${sx},${y + 14 + k} ${sx + w},${y + 14 - k} ${sx + w},${y + 36 - k} ${sx},${y + 36 + k}`;
      const side = `${sx},${y + 36 + k} ${sx + w},${y + 36 - k} ${sx + w},${y + 41 - k} ${sx},${y + 41 + k}`;
      return (
        <g key={slab.code} className="eu-conn-slab" data-state={state}>
          <path className="eu-conn-tick" d={`M${x + 10} ${y + 25}H${sx}`} />
          <polygon className="eu-conn-side" points={side} />
          <polygon className="eu-conn-face" points={face} />
          <rect className="eu-conn-tab" x={sx - 6} y={y + 12 + k} width={13} height={13} />
          <text className="eu-conn-code" x={x + 40} y={y + 19} textAnchor="end">{col.code}</text>
          <text className="eu-conn-num" x={x + 40} y={y + 41} textAnchor="end">{slab.code}</text>
        </g>
      );
    });
    return (
      <g key={col.key}>
        <text className="eu-conn-col" x={x + 10} y={30}>{col.label}</text>
        <text className="eu-conn-colcode" x={x + 10} y={50}>{col.code} · {String(col.slabs.length).padStart(2, "0")}</text>
        <path className="eu-conn-bus" data-hot={col.borderLine ? "" : undefined} d={`M${x + 10} ${TOP + 10}V${TOP + col.slabs.length * SLAB_H}`} />
        {slabs}
        {col.borderLine && (
          <g className="eu-conn-border" transform={`translate(${x - 12} ${TOP + rows * SLAB_H * 0.5}) rotate(-90)`}>
            <rect x={-80} y={-11} width={160} height={22} />
            <text x={0} y={6} textAnchor="middle">{col.borderLine}</text>
          </g>
        )}
      </g>
    );
  });

  return (
    <div ref={ref} className={["eu-conn", className].filter(Boolean).join(" ")}>
      <div className="eu-conn-head">
        <span className="eu-conn-title">{title}{titleJp && <i>{titleJp}</i>}</span>
        <span className="eu-conn-count" aria-live="polite">{engaged} / {total - failed}{failed ? <b> · {failed} 处结构损伤</b> : null}</span>
      </div>
      <div className="eu-conn-scroll">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`接触点接入图：${engaged} / ${total - failed} 已接入，${failed} 个结构损伤节点`}>
          {drawn}
        </svg>
      </div>
      {note && <div className="eu-conn-foot">{note}</div>}
    </div>
  );
}
