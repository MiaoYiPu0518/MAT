import "./styles/evangelion-area-chart.css";

// Shared EVA chart types and scale.
export type AreaTone = "amber" | "red" | "blue" | "mint" | "grey";
export type AreaCurve = "natural" | "linear" | "step";

export interface AreaSeries {
  key: string;
  label: string;
  tone?: AreaTone;
}

export type AreaDatum = Record<string, number | string>;

export const niceMax = (v: number) => {
  if (v <= 0) return 1;
  const e = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / e;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e;
};
