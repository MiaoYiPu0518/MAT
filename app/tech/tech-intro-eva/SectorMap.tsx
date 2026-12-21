"use client";

import type { KeyboardEvent } from "react";
import type { FieldCase } from "./cases";
import s from "./eva.module.css";

/**
 * The eight application sectors as a precision dial: MAT at the hub, one thin
 * spoke per sector, a graduated outer ring, and each sector's headline figure
 * beside its name. Selecting a sector lights its spoke and fills its plate.
 */
const W = 1200;
const H = 660;
const CX = W / 2;
const CY = H / 2 + 4;
const R_HUB = 64;
const R_NODE = 196;
const R_DIAL = 236;

// rounded so server and client print identical attributes
const r2 = (v: number) => Math.round(v * 100) / 100;

const figure = (c: FieldCase) =>
  c.metric ? `${c.metric.prefix ?? ""}${c.metric.digits.replace("-", "–")} ${c.metric.unit}` : "";
const metricName = (c: FieldCase) => c.metric?.label ?? "应用部位记录";

export function SectorMap({ cases, selected, onSelect }: {
  cases: FieldCase[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const n = cases.length;
  const at = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
    return { x: r2(CX + Math.cos(a) * r), y: r2(CY + Math.sin(a) * r), a };
  };
  const key = (id: string) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(id); }
  };
  const ticks = Array.from({ length: 72 }, (_, i) => i);
  const sel = cases.findIndex((c) => c.id === selected);

  return (
    <svg className={s.sector} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="八个应用行业，选择行业查看案例">
      {/* graduated dial */}
      <circle className={s.secRing} cx={CX} cy={CY} r={R_DIAL} />
      <circle className={s.secRingFaint} cx={CX} cy={CY} r={R_NODE} />
      <circle className={s.secRingFaint} cx={CX} cy={CY} r={R_HUB + 28} />
      {ticks.map((i) => {
        const a = (i * Math.PI * 2) / 72;
        const long = i % 9 === 0;
        const r0 = R_DIAL + 4;
        const r1 = R_DIAL + (long ? 16 : 8);
        return (
          <line key={i} className={long ? s.secTickMajor : s.secTick}
            x1={r2(CX + Math.cos(a) * r0)} y1={r2(CY + Math.sin(a) * r0)} x2={r2(CX + Math.cos(a) * r1)} y2={r2(CY + Math.sin(a) * r1)} />
        );
      })}
      {/* crosshair */}
      <path className={s.secCross} d={`M${CX - R_DIAL - 40} ${CY}H${CX - R_HUB - 36}M${CX + R_HUB + 36} ${CY}H${CX + R_DIAL + 40}M${CX} ${CY - R_DIAL - 30}V${CY - R_HUB - 36}M${CX} ${CY + R_HUB + 36}V${CY + R_DIAL + 30}`} />

      {/* spokes */}
      {cases.map((c, i) => {
        const p = at(i, R_NODE);
        const q = at(i, R_HUB + 6);
        return (
          <g key={c.id} className={s.secSpoke} data-on={c.id === selected || undefined}>
            <line x1={q.x} y1={q.y} x2={p.x} y2={p.y} />
            {c.id === selected && (
              <circle className={s.secPacket} r={3.5}>
                <animateMotion dur="2.4s" repeatCount="indefinite" path={`M${q.x} ${q.y}L${p.x} ${p.y}`} />
              </circle>
            )}
          </g>
        );
      })}

      {/* hub */}
      <g className={s.secHub}>
        <rect x={CX - R_HUB - 14} y={CY - 30} width={(R_HUB + 14) * 2} height={60} />
        <text x={CX} y={CY + 9} textAnchor="middle" className={s.secHubLabel}>MAT</text>
        <text x={CX} y={CY + 50} textAnchor="middle" className={s.secHubSub}>在役应用 · 2002 年起</text>
      </g>

      {/* sector plates */}
      {cases.map((c, i) => {
        const p = at(i, R_NODE);
        const cos = Math.cos(p.a);
        const side = Math.abs(cos) < 0.2 ? "mid" : cos > 0 ? "right" : "left";
        const pw = 228;
        const ph = 58;
        const gap = 18;
        const top = Math.sin(p.a) < -0.9;
        const bottom = Math.sin(p.a) > 0.9;
        const x = side === "right" ? p.x + gap : side === "left" ? p.x - gap - pw : p.x - pw / 2;
        const y = top ? p.y - gap - ph : bottom ? p.y + gap : p.y - ph / 2;
        const on = c.id === selected;
        return (
          <g key={c.id} className={s.secNode} data-on={on || undefined} role="button" tabIndex={0}
            aria-pressed={on} aria-label={`${c.sector}：${metricName(c)} ${figure(c)}`}
            onClick={() => onSelect(c.id)} onKeyDown={key(c.id)}>
            <rect className={s.secHit} x={Math.min(x, p.x - 10)} y={Math.min(y, p.y - 10)}
              width={pw + gap + 20} height={ph + gap + 20} />
            <rect className={s.secPin} x={p.x - 5} y={p.y - 5} width={10} height={10} />
            <path className={s.secPlate} d={`M${x} ${y}h${pw - 10}l10 10v${ph - 10}h-${pw}z`} />
            <text className={s.secIdx} x={x + 12} y={y + 20}>{String(i + 1).padStart(2, "0")}</text>
            <text className={s.secName} x={x + 40} y={y + 22}>{c.sector}</text>
            <text className={s.secFig} x={x + 12} y={y + 45}><tspan className={s.secFigName}>{metricName(c)}</tspan>{figure(c) && <tspan dx={8}>{figure(c)}</tspan>}</text>
          </g>
        );
      })}

      {/* file block */}
      <g className={s.secFile}>
        <text x={28} y={40}>{`案例 ${String(sel + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`}</text>
        <text x={28} y={68} className={s.secFileStrong}>{cases[sel]?.title}</text>
        <text x={W - 28} y={40} textAnchor="end">MAT 2026 · 检测报告摘录</text>
      </g>
    </svg>
  );
}
