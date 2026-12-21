"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./styles/evangelion-harmonics.css";
import { HARMONICS_SKIN, useEvaTheme } from "./theme";
import { useInView, useReducedMotion } from "./use-in-view";

/**
 * EvaHarmonics: phase harmonics after the show's synchronisation scope. Two
 * bundles of flat-topped waves drift across a ruled field; pink rings span
 * the gap between them. `sync` (0..1) closes the phase gap and tightens each
 * bundle until the two run as one. Canvas, drawn only while on screen; under
 * prefers-reduced-motion it paints one still frame.
 */
const STRANDS = 7;
const sq = (v: number) => Math.tanh(2.4 * Math.sin(v)) / Math.tanh(2.4);

export function EvaHarmonics({ sync, title, titleJp, legend, status, className }: {
  sync: number;
  title?: ReactNode;
  titleJp?: ReactNode;
  legend?: { a: string; b: string; ring?: string };
  status?: ReactNode;
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: 0.05 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = useReducedMotion();
  const skin = HARMONICS_SKIN[useEvaTheme()];
  const target = useRef(sync);
  const live = useRef(sync);
  useEffect(() => { target.current = sync; }, [sync]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let t = 0;
    let w = 0;
    let h = 0;

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const s = live.current;
      ctx.clearRect(0, 0, w, h);
      if (skin.bg !== "transparent") { ctx.fillStyle = skin.bg; ctx.fillRect(0, 0, w, h); }
      const top = 14;
      const bot = h - 30;
      const mid = (top + bot) / 2;
      const amp = (bot - top) * 0.36;
      const k = (Math.PI * 2) / (w * 0.62);

      // rails and crosses
      ctx.fillStyle = skin.rail;
      ctx.fillRect(0, top - skin.railHeight, w, skin.railHeight);
      ctx.fillRect(0, bot, w, skin.railHeight);
      ctx.strokeStyle = skin.cross;
      ctx.lineWidth = skin.crossWidth;
      for (let cx = 1; cx < 5; cx++) for (let cy = 0; cy < 3; cy++) {
        const x = (w / 5) * cx;
        const y = top + 22 + cy * ((bot - top - 44) / 2);
        ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6); ctx.stroke();
      }

      const wave = (phase: number) => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const y = mid - amp * sq(k * x - t + phase);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      // the dim tube behind: always spread
      ctx.strokeStyle = skin.back;
      ctx.lineWidth = skin.strand;
      for (let i = 0; i < 9; i++) wave(-2.2 + i * 0.55 + 0.4);

      const gap = (1 - s) * 1.9;
      const spread = 0.07 + (1 - s) * 0.22;
      const blue = skin.main[0];
      const orange = skin.main[2];
      ctx.lineWidth = skin.strand * 1.2;
      for (let i = 0; i < STRANDS; i++) {
        const off = (i - (STRANDS - 1) / 2) * spread;
        ctx.strokeStyle = orange; wave(gap / 2 + off);
        ctx.strokeStyle = blue; wave(-gap / 2 + off);
      }

      // rings across the phase gap
      ctx.strokeStyle = skin.main[1];
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 16; i++) {
        const x = ((i + 0.5) / 16) * w;
        const y1 = mid - amp * sq(k * x - t + gap / 2);
        const y2 = mid - amp * sq(k * x - t - gap / 2);
        const ry = Math.abs(y1 - y2) / 2;
        if (ry < 1.5) continue;
        ctx.beginPath();
        ctx.ellipse(x, (y1 + y2) / 2, 5 + ry * 0.06, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // scale
      ctx.fillStyle = skin.scale;
      ctx.font = skin.font.replace("{wide}", "Barlow Condensed");
      ctx.textAlign = "center";
      for (let n = -5; n <= 5; n++) {
        const x = w / 2 + n * (w / 11.5);
        ctx.fillText(n === 0 ? "0" : n > 0 ? `+${n}` : String(n), x, h - 10);
      }
    };

    const tick = () => {
      live.current += (target.current - live.current) * 0.035;
      t += 0.014;
      draw();
      raf = window.requestAnimationFrame(tick);
    };

    size();
    const ro = new ResizeObserver(() => { size(); draw(); });
    ro.observe(canvas);
    if (reduced) { live.current = target.current; draw(); }
    else if (inView) raf = window.requestAnimationFrame(tick);
    else draw();
    return () => { ro.disconnect(); if (raf) window.cancelAnimationFrame(raf); };
  }, [inView, reduced, skin]);

  return (
    <div ref={ref} className={["eu-harm", className].filter(Boolean).join(" ")}>
      <div className="eu-harm-head">
        <span className="eu-harm-title">{title}{titleJp && <i>{titleJp}</i>}</span>
        {status && <span className="eu-harm-status">{status}</span>}
      </div>
      <canvas ref={canvasRef} data-bloom aria-hidden="true" />
      {legend && (
        <div className="eu-harm-legend">
          <span data-k="a">{legend.a}</span>
          <span data-k="b">{legend.b}</span>
          {legend.ring && <span data-k="ring">{legend.ring}</span>}
        </div>
      )}
    </div>
  );
}
