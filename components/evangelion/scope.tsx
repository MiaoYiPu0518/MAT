"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./styles/evangelion-scope.css";
import { useInView, useReducedMotion } from "./use-in-view";

/**
 * EvaScope: a scrolling single-trace oscilloscope. A low, noisy baseline is
 * broken by short spikes; spikes that cross the threshold are tagged. Built
 * for schematic signals: it draws a shape, not measurements.
 */
const N = 180;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Sample = { v: number; peak: boolean };

function makeStream(seed = 7) {
  const r = rng(seed);
  let decay = 0;
  let amp = 0;
  return (): Sample => {
    let v = 0.18 + (r() - 0.5) * 0.05;
    let peak = false;
    if (decay > 0) {
      v += amp * Math.pow(0.45, 4 - decay);
      decay--;
    } else if (r() < 0.045) {
      amp = 0.42 + r() * 0.42;
      v += amp;
      peak = true;
      decay = 3;
    }
    return { v: Math.min(0.98, v), peak };
  };
}

export function EvaScope({ threshold = 0.6, title, titleJp, note, thresholdLabel, peakLabel = "FLASH", className }: {
  threshold?: number;
  title?: ReactNode;
  titleJp?: ReactNode;
  note?: ReactNode;
  thresholdLabel?: string;
  peakLabel?: string;
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: 0.1 });
  const reduced = useReducedMotion();
  const next = useRef(makeStream());
  const [data, setData] = useState<Sample[]>(() => {
    const gen = makeStream(3);
    return Array.from({ length: N }, gen);
  });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => {
      const a = next.current();
      const b = next.current();
      setData((d) => [...d.slice(2), a, b]);
      const hits = [a, b].filter((s) => s.peak && s.v >= threshold).length;
      if (hits) setCount((c) => c + hits);
    }, 60);
    return () => window.clearInterval(id);
  }, [inView, reduced, threshold]);

  const W = 1000;
  const H = 320;
  const x = (i: number) => (i / (N - 1)) * W;
  const y = (v: number) => H - 16 - v * (H - 40);
  const path = data.map((s, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(s.v).toFixed(1)}`).join("");
  const peaks = data.map((s, i) => ({ ...s, i })).filter((s) => s.peak && s.v >= threshold);

  return (
    <div ref={ref} className={["eu-scope", className].filter(Boolean).join(" ")}>
      <div className="eu-scope-head">
        <span className="eu-scope-title">{title}{titleJp && <i>{titleJp}</i>}</span>
        <span className="eu-scope-count" aria-hidden="true">{peakLabel} × {String(count).padStart(3, "0")}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <path key={`v${i}`} className="eu-scope-grid" d={`M${(i + 1) * 100} 0V${H}`} />)}
        {Array.from({ length: 3 }, (_, i) => <path key={`h${i}`} className="eu-scope-grid" d={`M0 ${(i + 1) * (H / 4)}H${W}`} />)}
        <path className="eu-scope-thr" d={`M0 ${y(threshold)}H${W}`} />
        <path className="eu-scope-trace" d={path} />
        {peaks.map((p) => (
          <g key={p.i} className="eu-scope-peak">
            <path d={`M${x(p.i)} ${y(p.v) - 10}V${y(p.v) - 34}`} />
            <rect x={x(p.i) - 5} y={y(p.v) - 5} width={10} height={10} />
          </g>
        ))}
      </svg>
      <div className="eu-scope-foot">
        <span>{thresholdLabel}</span>
        {note && <span>{note}</span>}
      </div>
    </div>
  );
}
