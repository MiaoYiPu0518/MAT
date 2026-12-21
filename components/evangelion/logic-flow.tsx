"use client";

import { useEffect, useState } from "react";
import "./styles/evangelion-logic-flow.css";
import { useInView, useReducedMotion } from "./use-in-view";

/**
 * EvaLogicFlow: a sequence of stages joined by live bars. When it scrolls
 * into view the stages engage one by one; packets then step along the bars.
 * The last stage reads as the result and lights mint.
 */
export interface EvaLogicStep {
  code: string;
  title: string;
  en: string;
  text: string;
}

export function EvaLogicFlow({ steps, interval = 650, label, className }: {
  steps: EvaLogicStep[];
  interval?: number;
  label?: string;
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLOListElement>({ threshold: 0.3 });
  const reduced = useReducedMotion();
  const [lit, setLit] = useState(0);
  const shown = reduced ? steps.length : lit;

  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setLit((n) => {
      if (n >= steps.length) { window.clearInterval(id); return n; }
      return n + 1;
    }), interval);
    return () => window.clearInterval(id);
  }, [inView, reduced, steps.length, interval]);

  const done = shown >= steps.length;
  return (
    <ol ref={ref} className={["eu-flow", className].filter(Boolean).join(" ")} aria-label={label} data-done={done || undefined}>
      {steps.map((step, i) => (
        <li key={step.code} className="eu-flow-step" data-lit={i < shown || undefined} data-result={i === steps.length - 1 || undefined}>
          <div className="eu-flow-node">
            <span className="eu-flow-code">{step.code}</span>
            <strong className="eu-flow-title">{step.title}</strong>
            {step.en && <span className="eu-flow-en">{step.en}</span>}
          </div>
          <p className="eu-flow-text">{step.text}</p>
          {i < steps.length - 1 && <span className="eu-flow-bar" aria-hidden="true"><i /></span>}
        </li>
      ))}
    </ol>
  );
}
