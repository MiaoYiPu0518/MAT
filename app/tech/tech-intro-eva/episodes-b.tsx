"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EvaLevelBars } from "@/components/evangelion/level-bars";
import { EvaPhasePlot, type EvaPhaseLink } from "@/components/evangelion/phase-plot";
import { EvaProgress } from "@/components/evangelion/progress";
import { EvaHarmonics } from "@/components/evangelion/harmonics";
import { EvaDigits } from "@/components/evangelion/seven-seg";
import { EvaTitleCard } from "@/components/evangelion/title-card";
import { EvaStatusPlate } from "@/components/evangelion/sync/status-plate";
import { useInView, useReducedMotion } from "@/components/evangelion/use-in-view";
import { cases } from "./cases";
import { SectorMap } from "./SectorMap";
import s from "./eva.module.css";

/* ---------------------------------------------------------------- 动态平衡 */

const links: EvaPhaseLink[] = [
  { key: "rough", label: "表面粗糙度", from: 74, to: 4 },
  { key: "stress", label: "局部应力", from: 58, to: -6 },
  { key: "friction", label: "摩擦损耗", from: 66, to: 8 },
  { key: "vib", label: "振动", from: 82, to: -3 },
  { key: "temp", label: "温升", from: 46, to: 6 },
  { key: "gap", label: "配合间隙", from: -62, to: -8 },
];

const phases = [
  { label: "介入前", en: "UNTREATED", value: 0, text: "磨损单向累积。粗糙度、振动与温升一起偏离设计状态，而且越走越远。" },
  { label: "治理中", en: "RECONSTRUCTING", value: 0.55, text: "以风电 T001 机组为例：加注后头两个月，内窥镜下的齿面看不出变化，振动频谱里的低频冲击却已经先降了下来。" },
  { label: "动态平衡", en: "EQUILIBRIUM", value: 1, text: "约半年后，修复层沿齿长方向基本覆盖三级行星轮，高频振动能量稳定在 0.1 m/s² 以下。" },
];

const path = [
  ["01", "早期介入", "在损伤出现之前", "最理想的介入点在磨合期之后。风电机组可以提前到装配、台架跑合、运输和并网待机阶段，避开早期磨合磨损和假布氏压痕。"],
  ["02", "在线治理", "对已经受损的表面", "已出现微点蚀、电腐蚀纹或浅层疲劳的设备，先用内窥镜和振动频谱确认损伤程度，再决定产品形态与加注量。"],
  ["03", "持续评估", "用数据确认效果", "以温度、振动、油液和内窥镜追踪。拆检时量表面电阻：正常金属 1 cm 两点间约 0.2–0.5 Ω，改性层生成后明显升高，读数还会跳动。"],
];

export function Sync() {
  const [phase, setPhase] = useState(0);
  const [touched, setTouched] = useState(false);
  const [locked, setLocked] = useState(0);
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.45 });
  const reduced = useReducedMotion();
  // Play the sequence once when the plot first comes into view: untreated,
  // reconstructing, equilibrium. Any click hands control to the visitor.
  useEffect(() => {
    if (!inView || touched) return;
    if (reduced) return;
    const a = window.setTimeout(() => setPhase(1), 1800);
    const b = window.setTimeout(() => setPhase(2), 7500);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [inView, touched, reduced]);
  const choose = (i: number) => { setTouched(true); setPhase(i); };
  // reduced motion skips the sequence and opens at equilibrium
  const current = reduced && !touched ? 2 : phase;
  const p = phases[current];
  return (
    <section id="sync" className={s.ep}>
      <div className={s.wrap}>
        <EvaTitleCard className={s.tc} lines={["磨损与修复，", "动态平衡。"]} />
        <div className={s.intro}>
          <p className={s.code}>05 / 动态平衡</p>
          <div className={s.introBody}>
            <p className={s.lead}>MAT 不是一次性的涂层。设备在运转，磨损就不会停；修复层也在同一个位置持续生成。</p>
            <p>当微观增材补偿的速度追上磨损的速度，界面就进入相对动态平衡。此后表面形貌、表层性能与配合间隙不再单向劣化，而是在运转中继续被优化。</p>
          </div>
        </div>

        <div className={s.syncControls}>
          <div className="eu-seg" role="radiogroup" aria-label="治理阶段">
            {phases.map((ph, i) => (
              <button key={ph.label} type="button" role="radio" aria-checked={i === current} className="eu-seg-item"
                data-tone={i === 2 ? "mint" : undefined} onClick={() => choose(i)}>{ph.label}</button>
            ))}
          </div>
          <p aria-live="polite">{p.text}</p>
          <EvaStatusPlate tone={locked === links.length ? "ok" : locked >= 3 ? "warn" : "alert"}
            label={locked === links.length ? `${locked} / ${links.length} 项已收敛` : `收敛中 ${locked} / ${links.length}`} live={false} />
        </div>
        <div ref={ref} className={s.syncStack}>
          <EvaHarmonics sync={p.value} title="磨损与增材补偿"
            status={current === 2 ? "已平衡" : current === 1 ? "收敛中" : "未介入"}
            legend={{ a: "磨损", b: "增材补偿", ring: "相位差" }} />
          <EvaPhasePlot links={links} progress={p.value} band={14} title="界面参数收敛"
          note="示意，非实测数据" onState={(st) => setLocked(st.filter((x) => x.lock).length)} />
        </div>

        <div className={s.micro2}>
          {[["before", "A", "介入前 · 磨损表面", "WORN SURFACE", "可见连续沟槽与表面损伤形貌"],
            ["reconstructed", "B", "治理后 · 重构表面", "RECONSTRUCTED", "沟槽变浅，表面起伏减小"]].map(([img, k, label, , cap]) => (
            <figure key={img} className={s.scan}>
              <div className={s.scanImg}>
                <Image src={`/images/tech/surface-${img}.webp`} alt={`${label}的显微图像，${cap}`} width={324} height={324}
                  sizes="(max-width: 760px) 90vw, 40vw" />
                <i className={s.scanLine} aria-hidden="true" />
                <span className={s.scanTag}>{k}</span>
              </div>
              <figcaption><b>{label}</b><span>{cap}</span></figcaption>
            </figure>
          ))}
        </div>

        <ol className={s.path}>
          {path.map(([n, k, t, text]) => (
            <li key={n}><span className={s.code}>{n} / {k}</span><h3 className={s.h3}>{t}</h3><p>{text}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 应用案例 */

export function Records() {
  const [id, setId] = useState(cases[0].id);
  const item = cases.find((c) => c.id === id) ?? cases[0];
  const index = cases.indexOf(item);
  return (
    <section id="records" className={s.ep}>
      <div className={s.wrap}>
        <EvaTitleCard className={s.tc} lines={["从界面，", "到现场。"]} />
        <div className={s.intro}>
          <p className={s.code}>06 / 八个行业的应用记录</p>
          <div className={s.introBody}>
            <p className={s.lead}>2002 年，第一台试验机车在哈密机务段加注。此后二十多年，MAT 进入了机车、风电、盾构机、机床和电厂。</p>
            <p>以下记录取自各项目的检测报告，数字只代表所列设备与试验工况。点选系统图上的行业，查看对应记录。</p>
          </div>
        </div>

        <div className={s.mapWrap}>
          <SectorMap cases={cases} selected={id} onSelect={setId} />
        </div>
        <div className={s.sectorTabs} role="tablist" aria-label="选择行业">
          {cases.map((c, i) => (
            <button key={c.id} type="button" role="tab" aria-selected={c.id === id} aria-controls="case-panel" onClick={() => setId(c.id)}>
              <span>{String(i + 1).padStart(2, "0")}</span>{c.sector}
            </button>
          ))}
        </div>

        <article id="case-panel" className={s.case} role="tabpanel" aria-live="polite">
          <div className={s.caseMetric}>
            <p className={s.code}>案例 {String(index + 1).padStart(2, "0")} / {item.sector}</p>
            <h3 className={s.caseTitle}>{item.title}</h3>
            {item.metric ? (
              <div className={s.readout}>
                <span className={s.micro}>{item.metric.label}</span>
                <div className={s.readoutValue}>
                  {item.metric.prefix && <b aria-hidden="true">{item.metric.prefix}</b>}
                  <EvaDigits value={item.metric.digits} />
                  <small>{item.metric.unit}</small>
                </div>
                <span className={s.readoutNote}>{item.metric.note}</span>
              </div>
            ) : (
              <EvaStatusPlate tone="neutral" label="应用部位记录" live={false} />
            )}
            {item.compare && (
              <EvaLevelBars key={item.id} label={item.compare.title} max={item.compare.max} segments={16} box className={s.bars}
                columns={item.compare.rows.map(([label, value], i) => ({ key: label, label: `${label} ${value}${item.compare!.unit}`, value, tone: item.compare!.tones?.[i] ?? "mint" }))} />
            )}
            <p>{item.text}</p>
          </div>
          <div className={s.casePhotos} data-count={item.photos.length}>
            {item.photos.map(([src, label], i) => (
              <figure key={src}>
                <Image src={`/images/tech/${src}-2026.webp`} alt={label} width={580} height={435} sizes="(max-width: 760px) 90vw, 30vw" />
                <figcaption><span>图 {String(i + 1).padStart(2, "0")}</span>{label}</figcaption>
              </figure>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 技术咨询 */

const checklist = ["设备型号与运转年限", "磨损部位照片或内窥镜影像", "润滑油或润滑脂牌号", "近期油温、振动或油样记录"];
const manual = "/docs/mat-technology-2026.pdf";

export function Contact() {
  const [ready, setReady] = useState<string[]>([]);
  const all = ready.length === checklist.length;
  return (
    <section id="contact" className={`${s.ep} ${s.final}`}>
      <div className={s.wrap}>
        <EvaTitleCard className={s.tc} lines={["为您的设备，", "做一次评估。"]} />
        <div className={s.contactGrid}>
          <div>
            <p className={s.code}>07 / 工程评估</p>
            <p className={s.lead}>先把设备的情况告诉我们。</p>
            <p className={s.contactCopy}>MAT 工程师会根据损伤类型、润滑方式和运转负载，判断设备是否适用，选择产品形态和加注量，并约定复检周期。效果以加注前后的内窥镜影像和振动频谱对比确认。</p>
            <div className={s.actions}>
              <Link href="/contact" className="eu-btn" data-variant={all ? "nominal" : "primary"}>联系 MAT 技术团队 <span aria-hidden="true">↗</span></Link>
              <a href="tel:+8613604098408" className="eu-btn">+86 136 0409 8408</a>
            </div>
          </div>
          <div className={s.panel}>
            <div className={s.panelHead}>
              <span>评估资料清单</span>
              <EvaStatusPlate tone={all ? "ok" : "warn"} label={all ? "资料已备齐" : `${ready.length} / ${checklist.length}`} />
            </div>
            <div className={s.checkBody}>
              <EvaProgress value={ready.length} max={checklist.length} tone={all ? "mint" : "amber"} aria-label="资料准备进度" />
              <div className="eu-check-group">
                {checklist.map((item) => (
                  <label className="eu-check-row" key={item}>
                    <input className="eu-check-box" type="checkbox" checked={ready.includes(item)}
                      onChange={(e) => setReady(e.target.checked ? [...ready, item] : ready.filter((x) => x !== item))} />
                    <span className="eu-check-label">{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
        <nav className={s.docs} aria-label="技术资料">
          <a href={manual} target="_blank" rel="noopener noreferrer"><b>MAT 技术介绍（2026）</b><span>PDF · 94 页 ↗</span></a>
          <Link href="/tech/reports/"><b>应用报告</b><span>↗</span></Link>
          <Link href="/tech/papers/"><b>学术论文</b><span>↗</span></Link>
        </nav>
        <footer className={s.end}>
          <span>© 北京摩安迈特技术有限公司</span>
          <Link href="#boot">返回顶部 ↑</Link>
        </footer>
      </div>
    </section>
  );
}
