"use client";

import type { ReactNode } from "react";
import "./styles/evangelion-title-card.css";
import { useInView } from "./use-in-view";

/**
 * EvaTitleCard: the episode title card. White ExtraBold mincho on black,
 * lines set very large and compressed, the episode number on top and the
 * English title tucked beside the last line. It cuts in, the way the show's
 * cards do: a hard flash, not a fade.
 *
 *   <EvaTitleCard number="第貳話" lines={["損傷，", "檢出"]} en={["Damage", "Detected"]} />
 */
export interface EvaTitleCardProps {
  /** small Latin line above the number, e.g. "EPISODE 02" */
  kicker?: ReactNode;
  /** episode number, e.g. 第貳話 or 最終話 */
  number?: ReactNode;
  /** the title, one entry per line */
  lines: string[];
  /** English title, one entry per line, set beside the last line */
  en?: string[];
  /** heading level for the number and title */
  as?: "h1" | "h2";
  /** "lg" for the opening card, "md" for episode cards */
  size?: "lg" | "md";
  /** cut in on first paint without waiting for JavaScript (above-the-fold cards) */
  immediate?: boolean;
  className?: string;
}

export function EvaTitleCard({ kicker, number, lines, en, as: H = "h2", size = "md", immediate = false, className }: EvaTitleCardProps) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35 });
  const head = lines.slice(0, -1);
  const last = lines.at(-1);
  return (
    <div ref={ref} className={["eu-tc", className].filter(Boolean).join(" ")} data-size={size} data-on={immediate || inView || undefined}>
      <H className="eu-tc-h">
        {(kicker || number) && (
          <span className="eu-tc-ep">
            {kicker && <span className="eu-tc-kicker">{kicker}</span>}
            {number && <span className="eu-tc-num">{number}</span>}
          </span>
        )}
        {head.map((line) => <span className="eu-tc-line" key={line}><span>{line}</span></span>)}
        <span className="eu-tc-last">
          <span className="eu-tc-line"><span>{last}</span></span>
          {en && <span className="eu-tc-en" lang="en">{en.map((l) => <span key={l}>{l}</span>)}</span>}
        </span>
      </H>
    </div>
  );
}
