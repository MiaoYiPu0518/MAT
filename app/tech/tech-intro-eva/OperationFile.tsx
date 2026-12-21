"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EvaShell } from "@/components/evangelion/shell";
import { EvaDigits } from "@/components/evangelion/seven-seg";
import { EvaTitleCard } from "@/components/evangelion/title-card";
import { EvaStatusPlate } from "@/components/evangelion/sync/status-plate";
import { Deploy, Flash, Threat } from "./episodes-a";
import { Contact, Records, Sync } from "./episodes-b";
import s from "./eva.module.css";

export const sections = [
  ["boot", "概述"],
  ["threat", "损伤判定"],
  ["deploy", "材料加注"],
  ["flash", "作用机理"],
  ["sync", "动态平衡"],
  ["records", "应用案例"],
  ["contact", "技术咨询"],
] as const;

/** The two looks under review. Both render the same markup. */
type Look = "original" | "modern";
const LOOKS: [Look, string][] = [["original", "原版风格"], ["modern", "现代风格"]];

function Masthead({ look, onLook }: { look: Look; onLook: (l: Look) => void }) {
  const [active, setActive] = useState("boot");
  useEffect(() => {
    const els = sections.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    let raf = 0;
    const track = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      const current = els.filter((el) => el.getBoundingClientRect().top <= line).at(-1);
      setActive(current?.id ?? "boot");
    };
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(track); };
    track();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <header className={s.mast}>
      <Link className={s.brand} href="/" aria-label="MAT 摩安迈特首页">
        <svg viewBox="0 0 106 32" fill="currentColor" aria-hidden="true">
          <path d="M0 31 7 1h12l3 17L33 1h12l-7 30H28l4-17-11 17h-6l-3-17-4 17zM40 31 59 1h12l6 30H66l-.8-5H54l-3 5zm18-12h6l-1-9zM76 1h30l-2 8H94l-5 22H79l5-22h-10z" fillRule="evenodd" />
        </svg>
        <span>技术介绍</span>
      </Link>
      <nav aria-label="页面章节">
        {sections.map(([id, name], i) => (
          <Link key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
            <b>{String(i + 1).padStart(2, "0")}</b><span>{name}</span>
          </Link>
        ))}
      </nav>
      <div className={s.lookSwitch} role="radiogroup" aria-label="界面风格">
        {LOOKS.map(([id, label]) => (
          <button key={id} type="button" role="radio" aria-checked={look === id} onClick={() => onLook(id)}>{label}</button>
        ))}
      </div>
    </header>
  );
}

function useClock() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = window.setInterval(() => setT(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(t / 3600) % 100)}:${p(Math.floor(t / 60) % 60)}:${p(t % 60)}`;
}

function Boot() {
  const clock = useClock();
  return (
    <section id="boot" className={`${s.ep} ${s.boot}`}>
      <div className={s.wrap}>
        <div className={s.bootTop}>
          <span>MAT 摩安迈特技术®</span>
          <span>在役微观再制造</span>
        </div>
        <EvaTitleCard as="h1" size="lg" immediate className={s.tc} lines={["摩擦界面，", "在运转中重构。"]} />
        <div className={s.bootGrid}>
          <p className={s.lead}>
            设备每转一圈，齿面和滚道都在磨损。MAT 让同一份摩擦能反过来做修复：功能材料随润滑油进入接触区，在那里抛光、填补、改性，生成一层新的表面。<strong>不拆机，不停机。</strong>
          </p>
          <div className={s.clocks}>
            <div className={s.clock} data-tone="run">
              <span className={s.micro}>连续运转</span>
              <EvaDigits value={clock} />
              <EvaStatusPlate tone="ok" label="运转中" live={false} />
            </div>
            <div className={s.clock} data-tone="stop">
              <span className={s.micro}>停机时间</span>
              <EvaDigits value="00:00:00" />
              <EvaStatusPlate tone="neutral" label="无需停机" live={false} />
            </div>
          </div>
        </div>
        <Link href="#threat" className={s.cue}><span>了解技术原理</span><b aria-hidden="true">↓</b></Link>
      </div>
    </section>
  );
}

export default function OperationFile() {
  const [look, setLook] = useState<Look>("original");
  // ?style=original|modern keeps the choice in links and reloads
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("style");
    if (q === "original" || q === "modern") setLook(q);
  }, []);
  const choose = (l: Look) => {
    setLook(l);
    const url = new URL(window.location.href);
    url.searchParams.set("style", l);
    window.history.replaceState(null, "", url);
  };
  return (
    <div lang="zh-CN" className={s.edition}>
      <EvaShell key={look} theme={look} className={s.file}>
        <Masthead look={look} onLook={choose} />
        <div className={s.main}>
          <Boot />
          <Threat />
          <Deploy />
          <Flash />
          <Sync />
          <Records />
          <Contact />
        </div>
      </EvaShell>
    </div>
  );
}
