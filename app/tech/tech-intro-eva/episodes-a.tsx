"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { EvaConnectors, type EvaConnectorColumn } from "@/components/evangelion/connectors";
import { EvaHexField, type EvaHexFieldMode, type EvaHexFieldPattern } from "@/components/evangelion/hex-field";
import { EvaLogicFlow } from "@/components/evangelion/logic-flow";
import { EvaScope } from "@/components/evangelion/scope";
import { EvaTitleCard } from "@/components/evangelion/title-card";
import { EvaStatusPlate, type EvaStatusTone } from "@/components/evangelion/sync/status-plate";
import { useInView, useReducedMotion } from "@/components/evangelion/use-in-view";
import s from "./eva.module.css";

/* ---------------------------------------------------------------- 损伤判定 */

type Damage = {
  name: string; en: string; sign: string;
  verdict: string; tone: EvaStatusTone; mode: EvaHexFieldMode; pattern?: EvaHexFieldPattern; plate: string;
};

// Recoverable patterns and the structural limit follow the MAT 2026 technical file.
const damages: Damage[] = [
  { name: "微点蚀", en: "MICROPITTING", sign: "齿面节线附近成片的灰雾状细小凹坑，常见于重载齿轮与滚道。", verdict: "可修复", tone: "ok", mode: "operation", pattern: "pits", plate: "可原位修复" },
  { name: "擦伤与塑性流变", en: "SCUFFING / PLASTIC FLOW", sign: "表层金属沿滑动方向被挤压流动，留下擦痕与细沟槽。", verdict: "可修复", tone: "ok", mode: "operation", pattern: "streaks", plate: "可原位修复" },
  { name: "粗糙度恶化", en: "ROUGHNESS", sign: "载荷集中在少数微凸峰上，油膜变薄，温升与振动随之上升。", verdict: "可修复", tone: "ok", mode: "operation", pattern: "asperities", plate: "可原位修复" },
  { name: "滚道浅层疲劳", en: "SHALLOW FATIGUE", sign: "滚道表层出现微裂纹与压痕，尚未扩展为剥落。", verdict: "可修复", tone: "ok", mode: "operation", pattern: "fatigue", plate: "可原位修复" },
  { name: "电腐蚀", en: "ELECTRICAL EROSION", sign: "轴电流放电留下的搓板纹与熔蚀坑。按轴承受损面积 <20%、20–50%、>50% 分级。", verdict: "分级评估", tone: "warn", mode: "breach", plate: "先分级再治理" },
  { name: "结构损伤", en: "STRUCTURAL", sign: "断齿、滚动体破碎、大面积剥落、保持架断裂、轴承座永久变形。", verdict: "不适用", tone: "alert", mode: "spread", plate: "超出修复范围" },
];

export function Threat() {
  const [index, select] = useState(0);
  const d = damages[index];
  return (
    <section id="threat" className={s.ep}>
      <div className={s.wrap}>
        <EvaTitleCard className={s.tc} lines={["先判断损伤，", "再决定治理。"]} />
        <div className={s.intro}>
          <p className={s.code}>02 / 损伤型式</p>
          <div className={s.introBody}>
            <p className={s.lead}>疲劳磨损不会一夜之间发生。热、力与化学作用在摩擦表面反复耦合，表层从粗糙、点蚀，一路走到剥落。</p>
            <p>MAT 处理的是前半段：表面仍然完整、损伤停留在表层的时候。所以第一步不是加注，而是看清楚损伤到了哪一步。内窥镜影像、振动频谱和油液分析，是判断的三个依据。</p>
          </div>
        </div>
        <div className={s.threatGrid}>
          <EvaHexField key={d.name} mode={d.mode} pattern={d.pattern} className={s.hex} intensity={d.mode === "breach" ? 90 : 72}
            nameplate="表面状态示意" title={d.plate} subtitle={d.name} spreadProgress={0.78}
            alarm={d.tone === "alert" ? { line: "结构损伤", word: "超限" } : null}
            ariaLabel={`表面扫描示意：${d.name}，${d.plate}`} />
          <div className={s.panel}>
            <div className={s.panelHead}><span>损伤型式判定</span><span>{String(index + 1).padStart(2, "0")} / 06</span></div>
            <ul className={s.dmgList} role="listbox" aria-label="选择损伤型式">
              {damages.map((item, i) => (
                <li key={item.name}>
                  <button type="button" role="option" aria-selected={i === index} data-tone={item.tone} onClick={() => select(i)}>
                    <span className={s.dmgNum}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={s.dmgName}><b>{item.name}</b></span>
                    <span className={s.dmgSign}>{item.sign}</span>
                    <EvaStatusPlate tone={item.tone} label={item.verdict} live={false} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={s.emergency} data-hot={d.tone === "alert" || undefined} role="note">
          <div className={s.hazard} aria-hidden="true" />
          <div className={s.emergencyBody}>
            <strong>结构损伤</strong>
            <p>基体已经断裂或剥落时，任何表面增材都无法恢复它的承载能力，必须依检修规范维修或更换。这时 MAT 能做的，是清理界面、降低摩擦热、延缓失效，为停机检修争取准备时间。</p>
          </div>
          <div className={s.hazard} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 材料加注 */

const flow = [
  { code: "01", title: "MAT 材料", en: "", text: "以天然层状硅酸盐为主的活性复合粉体，晶体结构、硬度与吸附活性经过筛选。" },
  { code: "02", title: "润滑介质", en: "", text: "加入齿轮油或轴承脂，分散均匀，随油液循环到达每一个摩擦副。" },
  { code: "03", title: "接触区", en: "", text: "颗粒吸附在金属表面，向真正承载的接触点富集，填入沟槽与凹坑。" },
  { code: "04", title: "闪温活化", en: "", text: "接触点的瞬态高温与高应力，使材料活化、软化、混合并发生摩擦化学反应。" },
  { code: "05", title: "重构层", en: "", text: "再凝固为非晶或微晶特征的金属陶瓷复合层，与基体冶金结合，不会剥离。" },
];

const premises = [
  ["能量来源", "SOURCE", "设备运转中的摩擦能"],
  ["作用位置", "LOCATION", "摩擦副表面与界面"],
  ["介入方式", "METHOD", "随润滑介质加注，在线原位重构"],
];

// A wind-turbine drivetrain, schematic: every slab is one friction pair the
// material has to reach. The red slabs stand for structural damage.
const pairs = (n: number, fail: number[] = []) =>
  Array.from({ length: n }, (_, i) => ({ code: String(i + 1).padStart(2, "0"), status: fail.includes(i + 1) ? "fail" as const : undefined }));
const drivetrain: EvaConnectorColumn[] = [
  { key: "mb", label: "主轴轴承", code: "MB", slabs: pairs(8) },
  { key: "r1", label: "一级齿圈", code: "R1", slabs: pairs(8) },
  { key: "r2", label: "二级齿圈", code: "R2", slabs: pairs(8) },
  { key: "p3", label: "三级行星轮", code: "P3", slabs: pairs(8, [7]) },
  { key: "s3", label: "三级太阳轮", code: "S3", slabs: pairs(8) },
  { key: "hs", label: "高速轴轴承", code: "HS", slabs: pairs(8, [4, 5, 6]), borderLine: "结构损伤" },
  { key: "gb", label: "电机轴承", code: "GB", slabs: pairs(8) },
];

export function Deploy() {
  return (
    <section id="deploy" className={s.ep}>
      <div className={s.wrap}>
        <EvaTitleCard className={s.tc} lines={["随油加注，", "直达摩擦副。"]} />
        <div className={s.intro}>
          <p className={s.code}>03 / 材料与加注方式</p>
          <div className={s.introBody}>
            <p className={s.lead}>不必拆解设备。MAT 材料随润滑油、脂进入齿轮箱和轴承，在正在磨损的位置富集。</p>
            <p>核心组分选自天然无机矿物，与润滑油、脂不发生反应，不改变油品的理化指标，在 -45 ℃ 仍保持流动性。产品有固态、液态、脂三种形态，按设备结构加注到齿轮箱油池或轴承润滑脂中。</p>
          </div>
        </div>
        <EvaLogicFlow steps={flow} label="MAT 材料作用流程" />
        <EvaConnectors className={s.conn} columns={drivetrain} title="传动链接触副覆盖示意"
          note="风电传动链接触副示意：材料随油液循环，逐一抵达各级齿轮与轴承。红色节点代表结构损伤，不会因加注而恢复，须列入检修计划。" />
        <dl className={s.premises}>
          {premises.map(([k, , v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- 作用机理 */

const mechanisms = [
  ["动态抛光", "DYNAMIC POLISHING", "最先被处理的是微观凸峰。凸峰削平后，实际接触面积变大，局部应力随之下降。在电机与风电轴承里，凸峰尖端的电荷集中也一并减弱，局部击穿的风险跟着降低。"],
  ["固液复合润滑", "COMPOSITE LUBRICATION", "片状硅酸盐颗粒吸附在金属表面，片层之间可以相对滑移，和油膜一起承载。冲击载荷把油膜压薄的瞬间，两个金属表面之间仍隔着一层固体润滑相。"],
  ["原位改性强化", "IN-SITU STRENGTHENING", "闪温点上的材料反复活化与再凝固，逐步长成具有非晶或微晶特征的金属陶瓷复合层：硬度高、耐腐蚀、热稳定，与基体冶金结合。拆检时，改性表面的电阻会升高 10–100 倍。"],
  ["自适应增材修复", "ADAPTIVE REGENERATION", "功能颗粒与磨屑在凹坑、划痕里复合填充。滑动轴承台架试验中，已被磨到失效的轴面运行 180 小时后，多数划痕与凹坑消失，轴径同位增加 20–40 µm。"],
];

export function Flash() {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: 0.4 });
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!inView || held || reduced) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % mechanisms.length), 5200);
    return () => window.clearInterval(id);
  }, [inView, held, reduced]);
  const [name, , text] = mechanisms[active];

  return (
    <section id="flash" className={s.ep}>
      <div className={s.wrap}>
        <EvaTitleCard className={s.tc} lines={["闪温驱动，", "原位熔覆。"]} />
        <div className={s.flashGrid}>
          <div className={s.flashCopy}>
            <p className={s.code}>04 / FTC 理论</p>
            <h3 className={s.h3}>闪温驱动原位熔覆</h3>
            <p>两个金属表面看似贴合，实际只在少数微凸体上接触。每一次啮合，这些点承受的应力远高于名义值，温度在极短时间内骤升又回落，这就是闪温。</p>
            <p>FTC 理论把这些点看作一座座微型熔覆炉。富集在界面上的功能材料在这里活化、流动、反应、再凝固，在基体上原位长出新的材料层。</p>
            <p className={s.small}>右侧波形为示意，说明闪温的瞬态特征，并非实测数据。</p>
          </div>
          <EvaScope title="接触点温度" thresholdLabel="--- 活化阈值" note="示意" peakLabel="闪温" />
        </div>

        <div ref={ref} className={s.mech} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)}>
          <div className={s.mechTabs} role="tablist" aria-label="四种作用机理">
            {mechanisms.map(([n], i) => (
              <button key={n} type="button" role="tab" id={`mech-tab-${i}`} aria-controls="mech-panel" aria-selected={i === active}
                onClick={() => { setActive(i); setHeld(true); }}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <b>{n}</b>
                {i === active && !held && !reduced && <i className={s.mechTimer} aria-hidden="true" key={active} />}
              </button>
            ))}
          </div>
          <div className={s.mechPanel} role="tabpanel" id="mech-panel" aria-labelledby={`mech-tab-${active}`}>
            <div className={s.mechBig} aria-hidden="true">{String(active + 1).padStart(2, "0")}</div>
            <div key={active} className={s.mechText}>
              <p className={s.code}>机理 {String(active + 1).padStart(2, "0")} / 04</p>
              <h3 className={s.mechName}>{name}</h3>
              <p>{text}</p>
            </div>
          </div>
        </div>

        <figure className={s.target}>
          <div className={s.targetImg}>
            <Image src="/images/tech/bearing-eva.webp" alt="滚动轴承结构示意，标示滚动体与滚道接触区" width={840} height={840}
              sizes="(max-width: 760px) 80vw, 420px" />
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="47" className={s.ring} />
              <circle cx="50" cy="50" r="49" className={s.ringTicks} />
              <g className={s.lock}><circle cx="70" cy="27" r="4" /><path d="M70 19v-6M70 35v6M62 27h-6M78 27h6" /></g>
            </svg>
          </div>
          <figcaption>
            <span className={s.code}>作用位置 / 滚动体与滚道接触区</span>
            <p>修复只发生在承受载荷的地方。同一个齿轮拆下来看，工作面上有一层平整的改性层，非工作面则没有任何变化。</p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
