// From the MAT 2026 application records and technical file (public/docs/mat-technology-2026.pdf).
export type FieldCase = {
  id: string;
  sector: string;
  code: string;
  title: string;
  metric?: { prefix?: string; digits: string; unit: string; label: string; note: string };
  compare?: { title: string; unit: string; max: number; rows: [string, number][]; tones?: ("mint" | "amber" | "red")[] };
  text: string;
  photos: [string, string][];
};

export const cases: FieldCase[] = [
  {
    id: "wind", sector: "风力发电", code: "WIND", title: "T001 机组齿轮箱",
    metric: { prefix: "≤", digits: "0.1", unit: "m/s²", label: "高频振动能量", note: "介入前 0.6–0.7 m/s²；2026 年 1 月后" },
    compare: { title: "高频振动能量 · 同场对照", unit: " m/s²", max: 0.8, rows: [["T001 介入前", 0.7], ["2# 未加注 · 2026", 0.55], ["T001 · 2026", 0.1]], tones: ["red", "amber", "mint"] },
    text: "2025 年 9 月加注。同一风场的 2# 机组未加注，作为对照：同期 2# 的高频振动能量升到约 0.55 m/s²，T001 则从 0.6–0.7 降到 0.1 以下。11 月的内窥镜还看不出变化，到 2026 年 3 月，修复层已沿齿长方向基本覆盖三级行星轮与太阳轮。",
    photos: [["gear-before", "加注前 · 三级行星轮"], ["gear-after", "2026 年 3 月 · 三级行星轮"]],
  },
  {
    id: "rail", sector: "轨道交通", code: "RAIL", title: "DF8B 机车 16V280 柴油机",
    metric: { digits: "115.2", unit: "万公里", label: "累计运用考核里程", note: "铁道部运输局组织 · 2002.12–2007.11" },
    compare: { title: "平均燃油单耗节约", unit: "%", max: 5, rows: [["较对比新车", 2.2], ["较全段同型号机车平均", 4]] },
    text: "原哈密机务段实施，资阳机车厂与戚墅堰机车车辆工艺研究所检测。考核期内，柴油机技术状态、润滑油理化性能与光谱铁谱指标全部正常。缸套平均磨损量在 60 万与 87 万公里时，分别只有到限值的 23.0% 与 19.0%。",
    photos: [["railway-locomotive", "DF8B 内燃机车"], ["railway-maintenance", "柴油机曲轴检查"]],
  },
  {
    id: "shield", sector: "工程机械", code: "TBM", title: "盾构机主刀盘驱动齿轮箱",
    metric: { prefix: "+", digits: "18.6", unit: "%", label: "能量输出效率", note: "较同型号、同标段、同施工量对照机" },
    compare: { title: "能量输出效率提升", unit: "%", max: 20, rows: [["主刀盘驱动齿轮箱", 18.6], ["螺旋输送机齿轮箱", 8.3]] },
    text: "2013 年由中铁隧道集团立项，用于直径 9.33 米的海瑞克土压平衡盾构机。两处齿轮箱油温分别比对照机低 1.9 ℃ 与 5.3 ℃。按盾构机自动报警系统统计，故障报警总数降到试验前本机和对照机的一半。",
    photos: [["shield-site", "盾构机施工现场"], ["shield-system", "传动系统示意"]],
  },
  {
    id: "road", sector: "公路运输", code: "ROAD", title: "青岛交运巴士",
    metric: { digits: "3-6", unit: "%", label: "燃油节约率", note: "3 台公交车 · 15,000 公里道路试验" },
    text: "在三台公交车上进行 15,000 公里道路试验。发动机输出功率提高 2%–5%，燃油消耗下降 3%–6%，尾气排放降低 30%–50%。",
    photos: [["automotive-powertrain", "客车与货车应用范围示意"]],
  },
  {
    id: "machine", sector: "精密制造", code: "CNC", title: "龙门数控铣床铣头变速箱",
    metric: { prefix: "≥", digits: "2", unit: "个月", label: "维修停机时间缩短", note: "中船大连船用推进器 · 截至 2024 年 6 月" },
    text: "这台进口龙门铣床的铣头变速箱原本每 6 个月大修一次，单次 40–60 万元。2022 年 10 月采用 MAT，到 2024 年 6 月仍运转稳定，累计节省维修费 80 多万元。另一家工厂的 C616-1 车床加注两个月后，噪声由 76.5 dB 降至 72.5 dB，主轴远端径向跳动由 0.025 mm 降至 0.020 mm。",
    photos: [["precision-machine", "龙门数控铣床"]],
  },
  {
    id: "thermal", sector: "热电冷却", code: "ACC", title: "神华电厂空冷岛风机齿轮箱",
    metric: { digits: "2.1", unit: "%", label: "驱动电流降幅", note: "试验机一；试验机二为 1.9%" },
    compare: { title: "驱动电流降幅", unit: "%", max: 2.5, rows: [["试验机一", 2.1], ["试验机二", 1.9]] },
    text: "两台空冷岛风机加注后，驱动电流分别下降 2.1% 与 1.9%，振动讯号同步下降。驱动电流随负载变化，这一降幅不等同于整机节电率。",
    photos: [["thermal-fans", "空冷岛大型风机"]],
  },
  {
    id: "steel", sector: "冶金装备", code: "MILL", title: "钢铁轧线轧轮轴承",
    metric: { digits: "1500", unit: "小时", label: "加注后复检", note: "加注前 · 200 小时 · 1,500 小时" },
    text: "在加注前、运转 200 小时与 1,500 小时三个节点，分别检查滚子与滚道。后续影像中，滚子表面的磨痕明显减轻。三次拍摄的角度与光照略有不同，判读时请留意。",
    photos: [["steel-bearing-before", "加注前 · 滚子"], ["steel-bearing-after", "运转 1,500 小时 · 滚子"]],
  },
  {
    id: "marine", sector: "船舶动力", code: "MARINE", title: "柴油机与舵桨传动系统",
    text: "应用部位包括船用柴油机、传动齿轮箱与舵桨轴承。依负载、油品与表面损伤选定加注位置，并以温度、振动与油样分析追踪运转状态。",
    photos: [["marine-propulsion", "船用柴油机与轴系推进传动示意"]],
  },
];
