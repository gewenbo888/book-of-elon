"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useLang } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   THE ALGORITHM — Interactive walkthrough of Musk's 5-step engineering method
   as documented in Eric Jorgenson's "The Almanack" compilation and widely
   attributed to Musk's operating practice at SpaceX and Tesla.

   STEP ORDER (enforced):
     1 · Question  — challenge every requirement; trace it to a name
     2 · Delete    — remove all unnecessary parts; add back ~10% you deleted too much
     3 · Simplify  — only after deleting; don't optimise what shouldn't exist
     4 · Accelerate — speed up cycle time; never before steps 1–3
     5 · Automate  — last; automating a flawed process locks in the flaw
   ════════════════════════════════════════════════════════════════════════ */

function Lf(en: string, zh: string, lang: string) {
  return lang === "zh" ? zh : en;
}

/* ─── TYPES ─── */
type StepId = "question" | "delete" | "simplify" | "accelerate" | "automate";
type PartStatus = "active" | "questioned" | "deleted" | "simplified" | "accelerated" | "automated";

type Part = {
  id: number;
  label: { en: string; zh: string };
  cost: number;       // relative cost/time units (1–10)
  necessary: boolean; // survives deletion?
  simplified: boolean;// can be merged/streamlined further?
  status: PartStatus;
  owner: string;      // who owns this requirement?
  reason: { en: string; zh: string }; // why it exists
  deleteReason?: { en: string; zh: string }; // why it can be cut
};

type Preset = {
  id: string;
  label: { en: string; zh: string };
  desc: { en: string; zh: string };
  icon: string;
  parts: Omit<Part, "id" | "status">[];
};

/* ─── PRESETS ─── */
const PRESETS: Preset[] = [
  {
    id: "rocket",
    label: { en: "Rocket Assembly Line", zh: "火箭装配流程" },
    desc: {
      en: "A 10-stage booster assembly and integration process inherited from aerospace legacy practices.",
      zh: "一条包含10个环节的火箭助推器装配与集成流程，沿用自航空航天遗留实践。",
    },
    icon: "◈",
    parts: [
      { label: { en: "Vendor Approval Form", zh: "供应商审批表" }, cost: 3, necessary: false, simplified: false, owner: "Procurement", reason: { en: "Historical compliance — required by a contract clause from 1998", zh: "历史合规要求——源自1998年合同条款" }, deleteReason: { en: "Contract expired; no regulation mandates it", zh: "合同已到期，法规无强制要求" } },
      { label: { en: "Stage Inspection", zh: "阶段检验" }, cost: 5, necessary: true, simplified: true, owner: "QA Lead", reason: { en: "Catches defects before next phase; real safety requirement", zh: "在进入下一阶段前发现缺陷；真实的安全要求" } },
      { label: { en: "Dual Sign-off Sheet", zh: "双重签字表" }, cost: 2, necessary: false, simplified: false, owner: "Safety Officer", reason: { en: "Redundant verification — same data already captured in digital log", zh: "冗余核查——数字日志中已记录相同数据" }, deleteReason: { en: "Digital audit trail already satisfies this", zh: "数字审计追踪已满足此要求" } },
      { label: { en: "Engine Mount", zh: "发动机安装架" }, cost: 9, necessary: true, simplified: false, owner: "Structures", reason: { en: "Core structural component — holds engine to airframe", zh: "核心结构部件——将发动机固定到机体" } },
      { label: { en: "Weekly Status Report", zh: "每周状态报告" }, cost: 3, necessary: false, simplified: false, owner: "Program Manager", reason: { en: "Management requested — 'stay informed'", zh: "管理层要求——'保持知情'" }, deleteReason: { en: "Live dashboard renders this redundant", zh: "实时仪表盘使其冗余" } },
      { label: { en: "Wiring Harness", zh: "线束" }, cost: 7, necessary: true, simplified: true, owner: "Avionics", reason: { en: "Carries power and signals — necessary, but routing is suboptimal", zh: "传输电力和信号——必要，但路径不够优化" } },
      { label: { en: "Secondary Backup Sensor", zh: "备用传感器" }, cost: 4, necessary: false, simplified: false, owner: "Systems Engineer", reason: { en: "Added 'just in case' — primary sensor has 99.97% uptime", zh: "以防万一而添加——主传感器正常运行率99.97%" }, deleteReason: { en: "Redundancy adds failure modes, not just safety", zh: "冗余增加了故障模式，不仅是安全性" } },
      { label: { en: "Fuel Feed Line", zh: "燃料输送管" }, cost: 8, necessary: true, simplified: false, owner: "Propulsion", reason: { en: "Delivers propellant to combustion chamber — non-negotiable", zh: "将推进剂输送至燃烧室——不可妥协" } },
      { label: { en: "Third-Party Cert. Review", zh: "第三方认证审查" }, cost: 4, necessary: false, simplified: false, owner: "Legal", reason: { en: "Legal suggested it as 'best practice' — no regulatory basis", zh: "法务作为'最佳实践'建议——无监管依据" }, deleteReason: { en: "Internal audit is equivalent and faster", zh: "内部审计等效且更快" } },
      { label: { en: "Telemetry Module", zh: "遥测模块" }, cost: 6, necessary: true, simplified: true, owner: "Avionics", reason: { en: "Real-time flight data — essential; but current layout wastes cable runs", zh: "实时飞行数据——必要；但当前布局浪费了电缆路径" } },
    ],
  },
  {
    id: "ev",
    label: { en: "EV Production Line", zh: "电动汽车生产线" },
    desc: {
      en: "A 9-stage vehicle manufacturing process at a modern electric vehicle plant.",
      zh: "现代电动汽车工厂的9阶段整车制造流程。",
    },
    icon: "◉",
    parts: [
      { label: { en: "Stamping QC Form", zh: "冲压质检表单" }, cost: 2, necessary: false, simplified: false, owner: "QC Manager", reason: { en: "Carried over from ICE-era process — not applicable to EV body", zh: "沿用自内燃机时代流程——不适用于电动车车身" }, deleteReason: { en: "Digitised optical inspection replaces paper form", zh: "数字化光学检测取代纸质表单" } },
      { label: { en: "Battery Cell Integration", zh: "电池单体集成" }, cost: 10, necessary: true, simplified: false, owner: "Battery Eng.", reason: { en: "Core powertrain — structural and electrical, no substitute", zh: "核心动力系统——结构与电气，无可替代" } },
      { label: { en: "Supplier Liaison Meeting", zh: "供应商联络会议" }, cost: 3, necessary: false, simplified: false, owner: "Supply Chain", reason: { en: "Weekly meeting requested by supplier — info available in portal", zh: "供应商要求的每周会议——信息已在门户网站上可获取" }, deleteReason: { en: "Self-serve portal makes this meeting unnecessary", zh: "自助门户使此会议不必要" } },
      { label: { en: "Motor Assembly", zh: "电机装配" }, cost: 8, necessary: true, simplified: true, owner: "Powertrain", reason: { en: "Required — but 3-part housing can be simplified to 1-piece cast", zh: "必要——但3件式壳体可简化为一体式铸造" } },
      { label: { en: "Paint Inspection Walkthrough", zh: "涂装检查巡检" }, cost: 3, necessary: true, simplified: true, owner: "Paint Dept.", reason: { en: "Customer-facing quality — necessary, but walk-and-mark method is slow", zh: "面向客户的质量——必要，但巡检打标方式效率低" } },
      { label: { en: "Legacy Safety Audit", zh: "遗留安全审计" }, cost: 4, necessary: false, simplified: false, owner: "Compliance", reason: { en: "Inherited from a regulatory era; exemption obtained 2 years ago", zh: "继承自监管时代；2年前已获豁免" }, deleteReason: { en: "Exemption on file; process provides zero marginal safety", zh: "豁免已存档；流程提供零边际安全性" } },
      { label: { en: "Chassis Weld", zh: "底盘焊接" }, cost: 9, necessary: true, simplified: false, owner: "Body Shop", reason: { en: "Structural integrity — non-negotiable load-bearing joint", zh: "结构完整性——不可妥协的承重接头" } },
      { label: { en: "In-Cabin Fit Check", zh: "车内适配检查" }, cost: 3, necessary: true, simplified: true, owner: "Interior Eng.", reason: { en: "Necessary for NVH and alignment — method can be automated", zh: "NVH和对齐必要——方法可以自动化" } },
      { label: { en: "Final Sign-off Binder", zh: "最终签字文件夹" }, cost: 2, necessary: false, simplified: false, owner: "Plant Manager", reason: { en: "Paper trail 'for the record' — everything already digitised", zh: "纸质记录'备案'——所有内容已数字化" }, deleteReason: { en: "Duplicate of digital record; adds zero traceability", zh: "数字记录的副本；不增加任何可追溯性" } },
    ],
  },
  {
    id: "software",
    label: { en: "Software Release Pipeline", zh: "软件发布流水线" },
    desc: {
      en: "An 11-stage CI/CD and release process at a fast-moving engineering team.",
      zh: "快速迭代工程团队的11阶段CI/CD与发布流程。",
    },
    icon: "◎",
    parts: [
      { label: { en: "Manual Changelog Entry", zh: "手动更新日志记录" }, cost: 2, necessary: false, simplified: false, owner: "Release Eng.", reason: { en: "Historical practice; docs team requested it in 2019", zh: "历史做法；文档团队在2019年提出要求" }, deleteReason: { en: "Auto-generated from git commits", zh: "从git提交自动生成" } },
      { label: { en: "Unit Test Suite", zh: "单元测试套件" }, cost: 7, necessary: true, simplified: true, owner: "Eng. Lead", reason: { en: "Core quality gate — catches regressions before integration", zh: "核心质量门控——在集成前捕获回归问题" } },
      { label: { en: "VP Sign-off Email", zh: "VP批准邮件" }, cost: 3, necessary: false, simplified: false, owner: "VP Eng.", reason: { en: "Added after an incident — incident was unrelated to this check", zh: "事故后添加——事故与此检查无关" }, deleteReason: { en: "Monitoring and rollback are faster safeguards", zh: "监控和回滚是更快的保障措施" } },
      { label: { en: "Integration Tests", zh: "集成测试" }, cost: 8, necessary: true, simplified: false, owner: "QA", reason: { en: "System-level correctness check — real requirement", zh: "系统级正确性检查——真实要求" } },
      { label: { en: "Staging Deploy", zh: "预发布部署" }, cost: 5, necessary: true, simplified: true, owner: "DevOps", reason: { en: "Real-world smoke test — needed, but infra is over-provisioned", zh: "真实环境冒烟测试——必要，但基础设施过度配置" } },
      { label: { en: "Marketing Screenshot Review", zh: "市场截图审查" }, cost: 3, necessary: false, simplified: false, owner: "Marketing", reason: { en: "Marketing asked to be included — adds no code quality signal", zh: "市场部要求参与——不增加代码质量信号" }, deleteReason: { en: "Marketing reviews happen separately; this blocks shipping", zh: "市场评审独立进行；这阻塞了发布" } },
      { label: { en: "Load Test", zh: "负载测试" }, cost: 6, necessary: true, simplified: false, owner: "SRE", reason: { en: "Performance regression gate — real requirement for scale", zh: "性能回归门控——规模化的真实要求" } },
      { label: { en: "Manual Smoke Test", zh: "手动冒烟测试" }, cost: 4, necessary: false, simplified: false, owner: "QA Analyst", reason: { en: "Carries over from pre-automation era — now automated", zh: "沿用自自动化前时代——现已自动化" }, deleteReason: { en: "Automated suite covers this; manual step is pure overhead", zh: "自动化套件已覆盖；手动步骤纯属开销" } },
      { label: { en: "Production Deploy", zh: "生产环境部署" }, cost: 7, necessary: true, simplified: true, owner: "DevOps", reason: { en: "The actual delivery mechanism — necessary; deploy scripts are overly complex", zh: "实际交付机制——必要；部署脚本过于复杂" } },
      { label: { en: "Post-deploy Legal Review", zh: "部署后法务审查" }, cost: 3, necessary: false, simplified: false, owner: "Legal", reason: { en: "Legal requested oversight — no regulatory requirement exists", zh: "法务要求监督——不存在监管要求" }, deleteReason: { en: "Legal review is a pre-release gate, not post; this is misplaced", zh: "法务审查应在发布前，不在发布后；此环节位置错误" } },
      { label: { en: "Monitoring & Alerting", zh: "监控与告警" }, cost: 5, necessary: true, simplified: false, owner: "SRE", reason: { en: "Observability — essential for catching issues in production", zh: "可观测性——捕获生产环境问题的必要条件" } },
    ],
  },
];

/* ─── STEP DEFINITIONS ─── */
type Step = {
  id: StepId;
  num: number;
  label: { en: string; zh: string };
  shortLabel: { en: string; zh: string };
  color: string;
  colorHex: string;
  icon: string;
  teaching: { en: string; zh: string };
  warning: { en: string; zh: string }; // shown if user tries to skip ahead
  action: { en: string; zh: string };
};

const STEPS: Step[] = [
  {
    id: "question",
    num: 1,
    label: { en: "Question Every Requirement", zh: "质疑每一项需求" },
    shortLabel: { en: "Question", zh: "质疑" },
    colorHex: "#5b8def",
    color: "iris",
    icon: "?",
    teaching: {
      en: "Every requirement should have an owner — a name, not a department. Requirements from smart, credible people are the most dangerous because they get questioned least. Ask: is this truly necessary, or is it inertia dressed as policy?",
      zh: "每项需求都应有责任人——一个名字，而非一个部门。来自聪明、可信赖之人的需求最危险，因为它们最少被质疑。问：这真的必要，还是以政策为名的惯性？",
    },
    warning: { en: "", zh: "" },
    action: { en: "Flag each requirement's owner and rationale", zh: "标记每项需求的责任人和理由" },
  },
  {
    id: "delete",
    num: 2,
    label: { en: "Delete the Part or Step", zh: "删除零件或环节" },
    shortLabel: { en: "Delete", zh: "删除" },
    colorHex: "#ef3b2e",
    color: "flux",
    icon: "×",
    teaching: {
      en: "If you are not adding back roughly 10% of what you deleted, you didn't delete enough. The bias should always be toward removal. Parts can be added back — the cost of keeping something unnecessary is paid every single cycle.",
      zh: "如果你没有把删除内容的约10%重新加回来，说明你删得还不够。偏好应始终指向删除。零件可以重新加回——保留不必要内容的代价在每个周期都要付出。",
    },
    warning: { en: "", zh: "" },
    action: { en: "Remove non-essential parts; preserve the core", zh: "移除非核心部件；保留本质要素" },
  },
  {
    id: "simplify",
    num: 3,
    label: { en: "Simplify & Optimise", zh: "简化与优化" },
    shortLabel: { en: "Simplify", zh: "简化" },
    colorHex: "#d9a441",
    color: "gold",
    icon: "⊕",
    teaching: {
      en: "Optimise only after deleting. The classic error is streamlining a step that should never have existed. Simplification applied to a necessary process compounds its value — applied to an unnecessary one, it makes the waste more efficient.",
      zh: "只在删除之后再优化。经典错误是简化一个本不应存在的步骤。简化应用于必要流程时能倍增价值——应用于不必要流程时，只是让浪费变得更高效。",
    },
    warning: {
      en: "You must complete Question and Delete before Simplify. Optimising something that should be deleted is a trap.",
      zh: "在简化之前必须完成质疑和删除。优化一个本应删除的东西是陷阱。",
    },
    action: { en: "Merge, streamline, or consolidate what remains", zh: "合并、精简或整合剩余内容" },
  },
  {
    id: "accelerate",
    num: 4,
    label: { en: "Accelerate Cycle Time", zh: "加快周期速度" },
    shortLabel: { en: "Accelerate", zh: "加速" },
    colorHex: "#f97316",
    color: "plasm",
    icon: "▶",
    teaching: {
      en: "Speed up the process — but only after steps 1–3. Accelerating a process that still contains unnecessary parts or complexity just gets you to the wrong outcome faster. Speed is a multiplier: it multiplies both value and error.",
      zh: "加快流程速度——但只能在完成前三步之后。加速一个仍包含不必要部件或复杂性的流程，只会让你更快地走向错误结果。速度是乘数：它既放大价值，也放大错误。",
    },
    warning: {
      en: "Speed before simplification locks in inefficiency. Finish Question, Delete, and Simplify first.",
      zh: "简化之前的加速会锁定低效。先完成质疑、删除和简化。",
    },
    action: { en: "Compress cycle time on the lean, simplified process", zh: "在精简后的流程上压缩周期时间" },
  },
  {
    id: "automate",
    num: 5,
    label: { en: "Automate", zh: "自动化" },
    shortLabel: { en: "Automate", zh: "自动化" },
    colorHex: "#c2c6d4",
    color: "steel",
    icon: "⚙",
    teaching: {
      en: "Automation comes last. Automating a flawed or unnecessary process permanently encodes the flaw — it becomes invisible, harder to remove, and runs at scale. Automate a process you've already questioned, deleted unnecessary parts from, simplified, and validated at speed.",
      zh: "自动化排在最后。将有缺陷或不必要的流程自动化，会永久编码这些缺陷——它变得不可见、更难移除，并以规模运行。自动化的前提是：已质疑、已删除不必要部分、已简化、已验证速度。",
    },
    warning: {
      en: "Automating too early locks flaws in at scale. This is the most common mistake in engineering. Complete all prior steps first.",
      zh: "过早自动化会以规模锁定缺陷。这是工程中最常见的错误。先完成所有前置步骤。",
    },
    action: { en: "Apply automation to the now-clean, validated process", zh: "对已清洁、已验证的流程实施自动化" },
  },
];

/* ─── METRICS CALCULATION ─── */
type Metrics = {
  count: number;
  cost: number;
  cycleTime: number; // 0–100 index (relative)
};

function computeMetrics(parts: Part[], step: StepId | null): Metrics {
  const active = parts.filter((p) => p.status !== "deleted");
  const count = active.length;
  const baseCost = active.reduce((s, p) => s + p.cost, 0);

  // Cycle time: base is count × avg_cost, then modulated by step progress
  let costMult = 1.0;
  let cycleMult = 1.0;

  if (step === "simplify" || step === "accelerate" || step === "automate") {
    const simplifiedCount = active.filter((p) => p.status === "simplified" || p.status === "accelerated" || p.status === "automated").length;
    costMult = 1 - simplifiedCount * 0.08;
  }
  if (step === "accelerate" || step === "automate") {
    cycleMult = 0.65;
  }
  if (step === "automate") {
    cycleMult = 0.4;
  }

  return {
    count,
    cost: Math.round(baseCost * Math.max(0.4, costMult)),
    cycleTime: Math.round(count * 4 * cycleMult),
  };
}

/* ─── PIPELINE CANVAS ─── */
function PipelineCanvas({
  parts,
  activeStep,
  lang,
}: {
  parts: Part[];
  activeStep: StepId | null;
  lang: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);
  const tRef = useRef<number>(0);
  const prevRef = useRef<number>(0);

  const statusColor: Record<PartStatus, string> = {
    active: "#9aa0b4",
    questioned: "#5b8def",
    deleted: "#3a3a4a",
    simplified: "#d9a441",
    accelerated: "#f97316",
    automated: "#c2c6d4",
  };

  const activeStepColor: Record<StepId, string> = {
    question: "#5b8def",
    delete: "#ef3b2e",
    simplify: "#d9a441",
    accelerate: "#f97316",
    automate: "#c2c6d4",
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    const COLS = Math.min(parts.length, 6);
    const ROWS = Math.ceil(parts.length / COLS);
    const PAD = 10;
    const cellW = (W - PAD * 2) / COLS;
    const cellH = (H - PAD * 2) / Math.max(ROWS, 2);

    function drawFrame(t: number) {
      ctx!.clearRect(0, 0, W, H);
      ctx!.fillStyle = "#0d0d11";
      ctx!.fillRect(0, 0, W, H);

      // background grid
      ctx!.strokeStyle = "rgba(91,141,239,0.05)";
      ctx!.lineWidth = 0.5;
      for (let gx = 0; gx <= W; gx += 32) {
        ctx!.beginPath(); ctx!.moveTo(gx, 0); ctx!.lineTo(gx, H); ctx!.stroke();
      }
      for (let gy = 0; gy <= H; gy += 32) {
        ctx!.beginPath(); ctx!.moveTo(0, gy); ctx!.lineTo(W, gy); ctx!.stroke();
      }

      // connector lines
      ctx!.strokeStyle = "rgba(91,141,239,0.08)";
      ctx!.lineWidth = 1;
      ctx!.setLineDash([3, 6]);
      for (let i = 0; i < parts.length - 1; i++) {
        const col0 = i % COLS;
        const row0 = Math.floor(i / COLS);
        const col1 = (i + 1) % COLS;
        const row1 = Math.floor((i + 1) / COLS);
        const x0 = PAD + col0 * cellW + cellW / 2;
        const y0 = PAD + row0 * cellH + cellH / 2;
        const x1 = PAD + col1 * cellW + cellW / 2;
        const y1 = PAD + row1 * cellH + cellH / 2;
        ctx!.beginPath();
        ctx!.moveTo(x0, y0);
        ctx!.lineTo(x1, y1);
        ctx!.stroke();
      }
      ctx!.setLineDash([]);

      // draw parts
      parts.forEach((part, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const cx = PAD + col * cellW + cellW / 2;
        const cy = PAD + row * cellH + cellH / 2;
        const rw = cellW * 0.8;
        const rh = Math.min(cellH * 0.72, 52);

        const hex = statusColor[part.status];
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);

        const isDeleted = part.status === "deleted";
        const isActive = part.status === "active" || part.status === "questioned";
        const breathe = isActive ? 1 + Math.sin(t * 1.6 + i * 0.5) * 0.04 : 1;

        // shadow / glow
        if (!isDeleted) {
          ctx!.shadowColor = `rgba(${r},${g},${b},${0.3 * breathe})`;
          ctx!.shadowBlur = 10;
        }

        // box background
        const bx = cx - rw / 2;
        const by = cy - rh / 2;
        ctx!.beginPath();
        ctx!.roundRect(bx, by, rw * breathe * 0.97 + rw * 0.03, rh, 6);

        if (isDeleted) {
          ctx!.fillStyle = "rgba(20,20,26,0.6)";
        } else {
          const grad = ctx!.createLinearGradient(bx, by, bx, by + rh);
          grad.addColorStop(0, `rgba(${r},${g},${b},0.18)`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0.06)`);
          ctx!.fillStyle = grad;
        }
        ctx!.fill();
        ctx!.shadowBlur = 0;

        // border
        ctx!.strokeStyle = isDeleted
          ? "rgba(58,58,74,0.4)"
          : `rgba(${r},${g},${b},${0.5 + Math.sin(t * 2 + i) * 0.12})`;
        ctx!.lineWidth = isDeleted ? 0.5 : 1.2;
        ctx!.stroke();

        // cost bar
        if (!isDeleted) {
          const barW = rw * 0.78;
          const barH = 3;
          const bx2 = cx - barW / 2;
          const by2 = cy + rh / 2 - 9;
          ctx!.fillStyle = "rgba(255,255,255,0.06)";
          ctx!.beginPath();
          ctx!.roundRect(bx2, by2, barW, barH, 1.5);
          ctx!.fill();
          ctx!.fillStyle = `rgba(${r},${g},${b},0.7)`;
          ctx!.beginPath();
          ctx!.roundRect(bx2, by2, barW * (part.cost / 10), barH, 1.5);
          ctx!.fill();
        }

        // label
        const label = lang === "zh" ? part.label.zh : part.label.en;
        const fontSize = Math.min(8.5, cellW * 0.11);
        ctx!.font = `${fontSize}px JetBrains Mono, monospace`;
        ctx!.textAlign = "center";
        ctx!.textBaseline = "middle";
        ctx!.fillStyle = isDeleted
          ? "rgba(88,88,100,0.5)"
          : `rgba(${r},${g},${b},0.9)`;

        // word-wrap simple: truncate to fit
        const maxW = rw * 0.86;
        const words = label.split(/\s+|(?=[一-鿿])/);
        let line1 = "";
        let line2 = "";
        for (const w of words) {
          const test = line1 ? line1 + (w.charCodeAt(0) > 127 ? "" : " ") + w : w;
          if (ctx!.measureText(test).width < maxW) {
            line1 = test;
          } else {
            line2 += w;
          }
        }
        if (line2) {
          ctx!.fillText(line1, cx, cy - 8, maxW);
          ctx!.fillText(line2.slice(0, 12) + (line2.length > 12 ? "…" : ""), cx, cy + 2, maxW);
        } else {
          ctx!.fillText(line1, cx, cy - 4, maxW);
        }

        // status badge
        if (part.status !== "active") {
          const badgeLabel = part.status.toUpperCase().slice(0, 3);
          ctx!.font = "6px JetBrains Mono, monospace";
          ctx!.fillStyle = isDeleted ? "rgba(80,80,90,0.5)" : `rgba(${r},${g},${b},0.6)`;
          ctx!.fillText(badgeLabel, cx, cy + rh / 2 - 14, maxW);
        }

        // animated flow dot on active step
        if (activeStep && !isDeleted && (part.status === "active" || part.status === "questioned")) {
          const ac = activeStepColor[activeStep];
          const ar = parseInt(ac.slice(1, 3), 16);
          const ag = parseInt(ac.slice(3, 5), 16);
          const ab = parseInt(ac.slice(5, 7), 16);
          const dotPhase = ((t * 0.6 + i * 0.17) % 1);
          const dotAlpha = dotPhase < 0.5 ? dotPhase * 2 : (1 - dotPhase) * 2;
          ctx!.beginPath();
          ctx!.arc(cx - rw / 2 + 6, cy - rh / 2 + 6, 3, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(${ar},${ag},${ab},${dotAlpha * 0.9})`;
          ctx!.fill();
        }
      });
    }

    function step(ts: number) {
      const dt = (ts - prevRef.current) / 1000;
      prevRef.current = ts;
      tRef.current += dt;
      drawFrame(tRef.current);
      frameRef.current = requestAnimationFrame(step);
    }
    frameRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameRef.current);
  }, [parts, activeStep, lang]);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={180}
      className="w-full rounded-xl"
      style={{ minHeight: 120 }}
    />
  );
}

/* ─── METRICS BAR ─── */
function MetricBar({
  label,
  labelZh,
  value,
  maxVal,
  colorHex,
  lang,
  suffix = "",
}: {
  label: string;
  labelZh: string;
  value: number;
  maxVal: number;
  colorHex: string;
  lang: string;
  suffix?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / maxVal) * 100));
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="label-mono text-ink-500 text-[0.58rem]">{Lf(label, labelZh, lang)}</span>
        <span className="font-mono text-[0.72rem]" style={{ color: colorHex }}>
          {value}{suffix}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full rounded-full bg-void-700/80 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${colorHex}66, ${colorHex})`,
          }}
        />
      </div>
    </div>
  );
}

/* ─── WARNING PANEL ─── */
function WrongOrderWarning({
  attempted: attemptedStep,
  current: currentStep,
  lang,
}: {
  attempted: StepId;
  current: StepId | null;
  lang: string;
}) {
  const step = STEPS.find((s) => s.id === attemptedStep)!;
  return (
    <div className="panel panel-plasm rounded-2xl p-5 space-y-3 rise-in">
      <div className="flex items-center gap-3">
        <span className="text-2xl text-plasm-400">⚠</span>
        <div className="label-mono text-plasm-400">
          {Lf("Classic mistake detected", "检测到经典错误", lang)}
        </div>
      </div>
      <p className="text-sm leading-relaxed text-ink-300">
        {Lf(step.warning.en, step.warning.zh, lang)}
      </p>
      <p className="text-xs text-ink-500 italic">
        {Lf(
          "The order is not arbitrary — each step removes a class of waste that the next step cannot clean up.",
          "顺序并非任意——每一步都消除了下一步无法清理的一类浪费。",
          lang
        )}
      </p>
    </div>
  );
}

/* ─── MAIN COMPONENT ─── */
export default function TheAlgorithm() {
  const { lang } = useLang();

  // preset selection
  const [presetId, setPresetId] = useState<string>("rocket");
  // current completed steps (ordered set)
  const [completedSteps, setCompletedSteps] = useState<StepId[]>([]);
  // active step being applied
  const [activeStepId, setActiveStepId] = useState<StepId | null>(null);
  // wrong-order warning
  const [wrongOrderStep, setWrongOrderStep] = useState<StepId | null>(null);
  // selected part for detail
  const [selectedPartId, setSelectedPartId] = useState<number | null>(null);
  // show final summary?
  const [showSummary, setShowSummary] = useState(false);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  // Build parts state from preset + completed steps
  const buildParts = useCallback(
    (completed: StepId[]): Part[] => {
      return preset.parts.map((p, i) => {
        let status: PartStatus = "active";
        if (completed.includes("question")) status = "questioned";
        if (completed.includes("delete")) {
          if (!p.necessary) {
            status = "deleted";
          } else {
            status = "questioned";
          }
        }
        if (completed.includes("simplify") && status !== "deleted") {
          status = p.simplified ? "simplified" : "questioned";
        }
        if (completed.includes("accelerate") && status !== "deleted") {
          status = "accelerated";
        }
        if (completed.includes("automate") && status !== "deleted") {
          status = "automated";
        }
        return { ...p, id: i, status };
      });
    },
    [preset]
  );

  const [parts, setParts] = useState<Part[]>(() => buildParts([]));

  // Rebuild parts when preset or completedSteps change
  useEffect(() => {
    setParts(buildParts(completedSteps));
    setSelectedPartId(null);
  }, [presetId, completedSteps, buildParts]);

  // Reset on preset change
  const handlePresetChange = (id: string) => {
    setPresetId(id);
    setCompletedSteps([]);
    setActiveStepId(null);
    setWrongOrderStep(null);
    setShowSummary(false);
  };

  const initialMetrics = computeMetrics(buildParts([]), null);
  const currentMetrics = computeMetrics(parts, activeStepId);

  // Check if step is unlockable (steps must proceed in order)
  const stepIndex = (id: StepId) => STEPS.findIndex((s) => s.id === id);

  const canApplyStep = (id: StepId): boolean => {
    const idx = stepIndex(id);
    // All prior steps must be completed
    for (let i = 0; i < idx; i++) {
      if (!completedSteps.includes(STEPS[i].id)) return false;
    }
    return !completedSteps.includes(id);
  };

  const isStepDone = (id: StepId) => completedSteps.includes(id);

  const handleStepClick = (id: StepId) => {
    setWrongOrderStep(null);
    if (isStepDone(id)) {
      // toggle detail view
      setActiveStepId(activeStepId === id ? null : id);
      return;
    }
    if (!canApplyStep(id)) {
      setWrongOrderStep(id);
      setActiveStepId(id);
      return;
    }
    setActiveStepId(id);
  };

  const handleApplyStep = (id: StepId) => {
    if (!canApplyStep(id)) return;
    setCompletedSteps((prev) => [...prev, id]);
    setWrongOrderStep(null);
    if (id === "automate") {
      setShowSummary(true);
    }
  };

  const handleReset = () => {
    setCompletedSteps([]);
    setActiveStepId(null);
    setWrongOrderStep(null);
    setShowSummary(false);
    setSelectedPartId(null);
  };

  const activeStep = STEPS.find((s) => s.id === activeStepId) ?? null;

  const deletedCount = parts.filter((p) => p.status === "deleted").length;
  const survivorCount = parts.filter((p) => p.status !== "deleted").length;
  const initialCount = preset.parts.length;

  const pctReduced = initialCount > 0
    ? Math.round((deletedCount / initialCount) * 100)
    : 0;
  const costReduced = initialMetrics.cost > 0
    ? Math.round(((initialMetrics.cost - currentMetrics.cost) / initialMetrics.cost) * 100)
    : 0;
  const cycleReduced = initialMetrics.cycleTime > 0
    ? Math.round(((initialMetrics.cycleTime - currentMetrics.cycleTime) / initialMetrics.cycleTime) * 100)
    : 0;

  const selectedPart = selectedPartId !== null ? parts.find((p) => p.id === selectedPartId) : null;

  return (
    <section className="w-full space-y-8">
      {/* ── HEADER ── */}
      <div className="space-y-3">
        <div className="label-mono">
          {Lf(
            "The 5-Step Algorithm · Musk Engineering Method",
            "五步算法 · 马斯克工程方法",
            lang
          )}
        </div>
        <h2 className="display text-3xl sm:text-4xl spark-text">
          {Lf("The Algorithm", "算法", lang)}
        </h2>
        <p className="text-sm leading-relaxed text-ink-300 max-w-2xl">
          {Lf(
            "An interactive walkthrough of the five-step engineering procedure, developed through practice at SpaceX and Tesla, and documented in Eric Jorgenson's compilation. The method's power lies in its strict ordering — each step removes a class of waste that cannot be addressed by the ones that follow.",
            "这是一个五步工程方法的互动演示，通过SpaceX和Tesla的实践发展而来，并在Eric Jorgenson的著作整理中有所记录。该方法的力量在于其严格的顺序——每一步都消除了后续步骤无法处理的一类浪费。",
            lang
          )}
        </p>
        <div className="h-px rule-flux" />
      </div>

      {/* ── PRESET SELECTOR ── */}
      <div className="space-y-3">
        <div className="label-mono text-steel-500">
          {Lf("Choose a process to run through the algorithm", "选择一个流程来运行算法", lang)}
        </div>
        <div className="flex flex-wrap gap-3">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => handlePresetChange(p.id)}
              className="panel rounded-xl px-4 py-3 text-left transition-all duration-300 flex items-start gap-3 group"
              style={
                presetId === p.id
                  ? {
                      borderColor: "rgba(91,141,239,0.55)",
                      boxShadow: "0 0 24px -8px rgba(91,141,239,0.45)",
                    }
                  : {}
              }
            >
              <span
                className="font-mono text-lg mt-0.5 flex-shrink-0"
                style={{ color: presetId === p.id ? "#93b4ff" : "#71717f" }}
              >
                {p.icon}
              </span>
              <div>
                <div
                  className="font-mono text-[0.7rem] uppercase tracking-[0.14em] mb-1"
                  style={{ color: presetId === p.id ? "#93b4ff" : "#9aa0b4" }}
                >
                  {Lf(p.label.en, p.label.zh, lang)}
                </div>
                <div className="text-[0.65rem] text-ink-500 leading-relaxed max-w-[180px]">
                  {Lf(p.desc.en, p.desc.zh, lang)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── PIPELINE VISUALISATION ── */}
      <div className="panel rounded-2xl p-4 space-y-3 panel-iris">
        <div className="flex items-center justify-between">
          <div className="label-mono text-iris-400">
            {Lf("Process Pipeline", "流程管道", lang)}
            <span className="ml-2 text-ink-500 normal-case tracking-normal">
              · {initialCount} {Lf("stages", "个阶段", lang)}
            </span>
          </div>
          <button
            onClick={handleReset}
            className="label-mono text-ink-500 hover:text-flux-400 transition-colors px-2 py-1 rounded border border-ink-100/10 hover:border-flux-500/30 text-[0.55rem]"
          >
            {Lf("Reset", "重置", lang)}
          </button>
        </div>
        <PipelineCanvas parts={parts} activeStep={activeStepId} lang={lang} />

        {/* Part legend */}
        <div className="flex flex-wrap gap-2 pt-1">
          {(["active", "questioned", "deleted", "simplified", "accelerated", "automated"] as PartStatus[]).map((s) => {
            const colors: Record<PartStatus, string> = {
              active: "#9aa0b4",
              questioned: "#5b8def",
              deleted: "#3a3a4a",
              simplified: "#d9a441",
              accelerated: "#f97316",
              automated: "#c2c6d4",
            };
            const labels: Record<PartStatus, { en: string; zh: string }> = {
              active: { en: "Original", zh: "原始" },
              questioned: { en: "Questioned", zh: "已质疑" },
              deleted: { en: "Deleted", zh: "已删除" },
              simplified: { en: "Simplified", zh: "已简化" },
              accelerated: { en: "Accelerated", zh: "已加速" },
              automated: { en: "Automated", zh: "已自动化" },
            };
            const count = parts.filter((p) => p.status === s).length;
            if (count === 0) return null;
            return (
              <div
                key={s}
                className="flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[0.56rem] uppercase tracking-[0.12em]"
                style={{
                  borderColor: colors[s] + "44",
                  color: colors[s],
                  background: colors[s] + "0d",
                }}
              >
                <div
                  className="h-1.5 w-1.5 rounded-full flex-shrink-0"
                  style={{ background: colors[s] }}
                />
                {Lf(labels[s].en, labels[s].zh, lang)} ({count})
              </div>
            );
          })}
        </div>
      </div>

      {/* ── LIVE METRICS ── */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="panel rounded-xl p-4 space-y-2 panel-steel text-center">
          <div className="label-mono text-ink-500 text-[0.56rem]">{Lf("Parts Remaining", "剩余部件", lang)}</div>
          <div className="display text-3xl text-steel-400">{survivorCount}</div>
          <div className="font-mono text-[0.58rem] text-ink-500">
            {Lf("of", "共", lang)} {initialCount}
          </div>
        </div>
        <div className="panel rounded-xl p-4 space-y-2 panel-gold text-center">
          <div className="label-mono text-ink-500 text-[0.56rem]">{Lf("Relative Cost", "相对成本", lang)}</div>
          <div className="display text-3xl text-gold-400">{currentMetrics.cost}</div>
          <div className="font-mono text-[0.58rem] text-ink-500">
            {Lf("was", "原为", lang)} {initialMetrics.cost}
          </div>
        </div>
        <div className="panel rounded-xl p-4 space-y-2 panel-plasm text-center">
          <div className="label-mono text-ink-500 text-[0.56rem]">{Lf("Cycle Time", "周期时间", lang)}</div>
          <div className="display text-3xl text-plasm-400">{currentMetrics.cycleTime}</div>
          <div className="font-mono text-[0.58rem] text-ink-500">
            {Lf("was", "原为", lang)} {initialMetrics.cycleTime}
          </div>
        </div>
      </div>

      {/* ── STEP NAVIGATOR ── */}
      <div className="space-y-4">
        <div className="label-mono text-steel-500">
          {Lf("Algorithm Steps — execute in order", "算法步骤——按顺序执行", lang)}
        </div>

        {/* Step tabs */}
        <div className="flex flex-wrap gap-2">
          {STEPS.map((step, idx) => {
            const done = isStepDone(step.id);
            const canApply = canApplyStep(step.id);
            const isActive = activeStepId === step.id;
            const locked = !done && !canApply;

            return (
              <button
                key={step.id}
                onClick={() => handleStepClick(step.id)}
                className="flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-[0.65rem] uppercase tracking-[0.12em] transition-all duration-300"
                style={
                  done
                    ? {
                        borderColor: step.colorHex + "66",
                        background: step.colorHex + "15",
                        color: step.colorHex,
                      }
                    : isActive && !locked
                    ? {
                        borderColor: step.colorHex + "99",
                        background: step.colorHex + "1f",
                        color: step.colorHex,
                        boxShadow: `0 0 18px -5px ${step.colorHex}66`,
                      }
                    : locked
                    ? {
                        borderColor: "rgba(255,255,255,0.05)",
                        color: "#3a3a4a",
                        cursor: "default",
                      }
                    : {
                        borderColor: "rgba(255,255,255,0.1)",
                        color: "#9aa0b4",
                      }
                }
                aria-pressed={isActive}
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[0.6rem] flex-shrink-0"
                  style={{
                    background: done ? step.colorHex + "33" : locked ? "#1d1d26" : step.colorHex + "22",
                    color: done || (!locked && canApply) ? step.colorHex : "#3a3a4a",
                  }}
                >
                  {done ? "✓" : String(idx + 1)}
                </span>
                <span>{Lf(step.shortLabel.en, step.shortLabel.zh, lang)}</span>
              </button>
            );
          })}
        </div>

        {/* Active step detail */}
        {activeStep && (
          <div
            className="panel rounded-2xl p-5 space-y-4 rise-in"
            style={{ borderColor: activeStep.colorHex + "44" }}
          >
            {/* Wrong-order warning */}
            {wrongOrderStep && wrongOrderStep === activeStep.id && (
              <WrongOrderWarning attempted={wrongOrderStep} current={activeStepId} lang={lang} />
            )}

            {!wrongOrderStep && (
              <>
                {/* Step header */}
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-xl font-bold"
                    style={{
                      background: activeStep.colorHex + "22",
                      color: activeStep.colorHex,
                      border: `1px solid ${activeStep.colorHex}44`,
                    }}
                  >
                    {activeStep.icon}
                  </div>
                  <div>
                    <div className="label-mono" style={{ color: activeStep.colorHex }}>
                      {Lf(`Step ${activeStep.num}`, `第${activeStep.num}步`, lang)}
                    </div>
                    <h3 className="display text-xl mt-1" style={{ color: activeStep.colorHex }}>
                      {Lf(activeStep.label.en, activeStep.label.zh, lang)}
                    </h3>
                  </div>
                </div>

                <div className="h-px opacity-20" style={{ background: activeStep.colorHex }} />

                {/* Teaching */}
                <p className="text-sm leading-relaxed text-ink-200">
                  {Lf(activeStep.teaching.en, activeStep.teaching.zh, lang)}
                </p>

                {/* Action badge */}
                <div
                  className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em]"
                  style={{
                    borderColor: activeStep.colorHex + "55",
                    background: activeStep.colorHex + "10",
                    color: activeStep.colorHex,
                  }}
                >
                  <span>→</span>
                  {Lf(activeStep.action.en, activeStep.action.zh, lang)}
                </div>

                {/* Part detail if selected */}
                {selectedPart && (
                  <div
                    className="rounded-xl border p-4 space-y-3 rise-in"
                    style={{
                      borderColor: "#5b8def33",
                      background: "rgba(91,141,239,0.05)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-iris-400">
                        {Lf(selectedPart.label.en, selectedPart.label.zh, lang)}
                      </div>
                      <button
                        onClick={() => setSelectedPartId(null)}
                        className="font-mono text-ink-500 hover:text-steel-400 text-sm"
                      >
                        ×
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="label-mono text-ink-500 text-[0.55rem] mb-1">
                          {Lf("Owner", "责任人", lang)}
                        </div>
                        <div className="font-mono text-xs text-steel-400">{selectedPart.owner}</div>
                      </div>
                      <div>
                        <div className="label-mono text-ink-500 text-[0.55rem] mb-1">
                          {Lf("Relative Cost", "相对成本", lang)}
                        </div>
                        <div className="font-mono text-xs text-gold-400">{selectedPart.cost}/10</div>
                      </div>
                    </div>
                    <div>
                      <div className="label-mono text-ink-500 text-[0.55rem] mb-1">
                        {Lf("Why it exists", "存在原因", lang)}
                      </div>
                      <p className="text-xs leading-relaxed text-ink-300">
                        {Lf(selectedPart.reason.en, selectedPart.reason.zh, lang)}
                      </p>
                    </div>
                    {selectedPart.deleteReason && (
                      <div
                        className="rounded-lg border p-3"
                        style={{
                          borderColor: "rgba(239,59,46,0.25)",
                          background: "rgba(239,59,46,0.05)",
                        }}
                      >
                        <div className="label-mono text-flux-400 text-[0.55rem] mb-1">
                          {Lf("Why it can be cut", "为何可以删除", lang)}
                        </div>
                        <p className="text-xs leading-relaxed text-ink-300">
                          {Lf(selectedPart.deleteReason.en, selectedPart.deleteReason.zh, lang)}
                        </p>
                      </div>
                    )}
                    <div
                      className="inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.1em]"
                      style={
                        selectedPart.necessary
                          ? {
                              borderColor: "rgba(91,141,239,0.35)",
                              color: "#93b4ff",
                              background: "rgba(91,141,239,0.08)",
                            }
                          : {
                              borderColor: "rgba(239,59,46,0.35)",
                              color: "#ff6f5e",
                              background: "rgba(239,59,46,0.08)",
                            }
                      }
                    >
                      <div
                        className="h-1.5 w-1.5 rounded-full pulse"
                        style={{
                          background: selectedPart.necessary ? "#93b4ff" : "#ff6f5e",
                        }}
                      />
                      {selectedPart.necessary
                        ? Lf("Necessary — keep", "必要——保留", lang)
                        : Lf("Unnecessary — candidate for deletion", "不必要——删除候选", lang)}
                    </div>
                  </div>
                )}

                {/* Part selector for Question/Delete steps */}
                {(activeStep.id === "question" || activeStep.id === "delete") && !isStepDone(activeStep.id) && (
                  <div>
                    <div className="label-mono text-ink-500 text-[0.58rem] mb-2">
                      {Lf("Inspect any part to question its owner and rationale:", "点击任意部件质疑其责任人和存在理由：", lang)}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {parts.filter((p) => p.status !== "deleted").map((p) => (
                        <button
                          key={p.id}
                          onClick={() => setSelectedPartId(selectedPartId === p.id ? null : p.id)}
                          className="rounded-lg border px-2 py-1 font-mono text-[0.58rem] transition-all duration-200"
                          style={
                            selectedPartId === p.id
                              ? {
                                  borderColor: "#5b8def88",
                                  background: "rgba(91,141,239,0.12)",
                                  color: "#93b4ff",
                                }
                              : {
                                  borderColor: "rgba(255,255,255,0.08)",
                                  color: "#71717f",
                                }
                          }
                        >
                          {Lf(p.label.en, p.label.zh, lang)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Apply button */}
                {!isStepDone(activeStep.id) && canApplyStep(activeStep.id) && (
                  <button
                    onClick={() => handleApplyStep(activeStep.id)}
                    className="flex items-center gap-2 rounded-xl border px-5 py-3 font-mono text-[0.7rem] uppercase tracking-[0.15em] transition-all duration-300 hover:scale-[1.02]"
                    style={{
                      borderColor: activeStep.colorHex + "77",
                      background: activeStep.colorHex + "1a",
                      color: activeStep.colorHex,
                      boxShadow: `0 0 22px -8px ${activeStep.colorHex}55`,
                    }}
                  >
                    <span>{activeStep.icon}</span>
                    {Lf(
                      `Apply Step ${activeStep.num}: ${activeStep.shortLabel.en}`,
                      `应用第${activeStep.num}步：${activeStep.shortLabel.zh}`,
                      lang
                    )}
                  </button>
                )}

                {isStepDone(activeStep.id) && (
                  <div
                    className="flex items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-[0.65rem] uppercase tracking-[0.12em]"
                    style={{
                      borderColor: activeStep.colorHex + "44",
                      background: activeStep.colorHex + "0d",
                      color: activeStep.colorHex + "bb",
                    }}
                  >
                    <span>✓</span>
                    {Lf("Step complete", "步骤已完成", lang)}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* ── DELETE FEEDBACK ── */}
      {completedSteps.includes("delete") && (
        <div className="panel rounded-xl p-4 panel-flux rise-in">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="label-mono text-flux-400 text-[0.58rem] mb-1">
                {Lf("Deletion result", "删除结果", lang)}
              </div>
              <p className="text-sm text-ink-300">
                {Lf(
                  `${deletedCount} of ${initialCount} stages removed (${pctReduced}%). `,
                  `${initialCount}个阶段中删除了${deletedCount}个（${pctReduced}%）。`,
                  lang
                )}
                {pctReduced < 10 ? (
                  <span className="text-plasm-400">
                    {Lf(
                      "Below 10% removed — did you delete enough? The bias should be toward removal.",
                      "删除比例低于10%——删得足够多了吗？偏好应始终指向删除。",
                      lang
                    )}
                  </span>
                ) : (
                  <span className="text-flux-400">
                    {Lf(
                      "~10% will be added back in review — that's the calibration check.",
                      "约10%将在审查中加回——这是校准检查。",
                      lang
                    )}
                  </span>
                )}
              </p>
            </div>
            <div className="font-mono text-2xl font-bold text-flux-400">−{pctReduced}%</div>
          </div>
        </div>
      )}

      {/* ── SUMMARY ── */}
      {showSummary && (
        <div className="panel rounded-2xl p-6 space-y-5 panel-gold rise-in">
          <div className="label-mono text-gold-400">
            {Lf("Algorithm Complete — Summary", "算法完成——总结", lang)}
          </div>
          <h3 className="display text-2xl gold-text">
            {Lf("Process Transformed", "流程已改变", lang)}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              className="rounded-xl border p-4 text-center"
              style={{ borderColor: "rgba(239,59,46,0.3)", background: "rgba(239,59,46,0.06)" }}
            >
              <div className="display text-3xl text-flux-400">{pctReduced}%</div>
              <div className="label-mono text-ink-500 text-[0.56rem] mt-1">
                {Lf("Steps Eliminated", "步骤消除", lang)}
              </div>
            </div>
            <div
              className="rounded-xl border p-4 text-center"
              style={{ borderColor: "rgba(217,164,65,0.3)", background: "rgba(217,164,65,0.06)" }}
            >
              <div className="display text-3xl text-gold-400">{costReduced}%</div>
              <div className="label-mono text-ink-500 text-[0.56rem] mt-1">
                {Lf("Cost Reduction", "成本降低", lang)}
              </div>
            </div>
            <div
              className="rounded-xl border p-4 text-center"
              style={{ borderColor: "rgba(249,115,22,0.3)", background: "rgba(249,115,22,0.06)" }}
            >
              <div className="display text-3xl text-plasm-400">{cycleReduced}%</div>
              <div className="label-mono text-ink-500 text-[0.56rem] mt-1">
                {Lf("Cycle Time Reduction", "周期时间减少", lang)}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <MetricBar
              label="Surviving Parts"
              labelZh="幸存部件"
              value={survivorCount}
              maxVal={initialCount}
              colorHex="#9aa0b4"
              lang={lang}
              suffix={` / ${initialCount}`}
            />
            <MetricBar
              label="Relative Cost"
              labelZh="相对成本"
              value={currentMetrics.cost}
              maxVal={initialMetrics.cost}
              colorHex="#d9a441"
              lang={lang}
            />
            <MetricBar
              label="Cycle Time Index"
              labelZh="周期时间指数"
              value={currentMetrics.cycleTime}
              maxVal={initialMetrics.cycleTime}
              colorHex="#f97316"
              lang={lang}
            />
          </div>

          <div className="rounded-xl border border-iris-500/20 bg-void-900/50 p-4 space-y-2">
            <div className="label-mono text-iris-400 text-[0.58rem]">
              {Lf("The critical lesson", "关键经验", lang)}
            </div>
            <p className="text-sm leading-relaxed text-ink-200">
              {Lf(
                "The order is not incidental — it is the method. Automating a process that hasn't been questioned, deleted, and simplified doesn't just fail to improve it: it permanently encodes the waste and makes it invisible. Every cycle of every automated step runs the original flaw at full speed.",
                "顺序不是偶然的——它就是方法本身。将一个未经质疑、删除和简化的流程自动化，不仅不能改善它，还会永久地编码其中的浪费并使其不可见。自动化步骤的每一个周期都在以全速运行最初的缺陷。",
                lang
              )}
            </p>
          </div>

          <p className="text-[0.65rem] text-ink-500 italic">
            {Lf(
              "Method attributed to Elon Musk's engineering practice at SpaceX and Tesla. Paraphrased from Eric Jorgenson's documentation in \"The Elon Musk Guide to Operating.\"",
              "该方法源自埃隆·马斯克在SpaceX和特斯拉的工程实践，改编自Eric Jorgenson在《埃隆·马斯克运营指南》中的记录。",
              lang
            )}
          </p>

          <button
            onClick={handleReset}
            className="label-mono text-ink-500 hover:text-flux-400 transition-colors px-3 py-2 rounded border border-ink-100/10 hover:border-flux-500/30 text-[0.6rem]"
          >
            {Lf("Run the algorithm again ↺", "再次运行算法 ↺", lang)}
          </button>
        </div>
      )}
    </section>
  );
}
