import type { Metadata } from "next";
import OperationFile from "./OperationFile";

export const metadata: Metadata = {
  title: "摩擦界面，在运转中重构｜MAT 技术介绍（设计评审稿）",
  description: "MAT 在役微观再制造：损伤判定、材料加注、闪温驱动原位熔覆、磨损与修复的动态平衡，以及八个行业的应用记录。",
  robots: { index: false, follow: false },
};

export default function EvaTechIntro() {
  return <OperationFile />;
}
