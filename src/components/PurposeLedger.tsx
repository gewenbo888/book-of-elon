"use client";

import { useRef, useEffect, useState } from "react";
import { useLang } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   PurposeLedger
   Theme 01 — Live for Purpose

   Two interactives drawn from the book's core claim (paraphrased):
   a purposeful life should create more than it consumes, and problems
   should be chosen by future impact rather than probability of success.

   Part 1 — Create vs Consume Balance
     A twin-bar scale. Each activity entry is tagged net-creating or
     net-consuming. User toggles activities on/off and sees the balance tip.

   Part 2 — Problem Chooser Matrix
     XY scatter: Impact on the Future (x) vs Probability of Success (y).
     The book's heuristic — choose high-impact even at low probability —
     manifests as a diagonal cut through the space. User toggles example
     problems on/off. A tension note surfaces the limits of this view.
═══════════════════════════════════════════════════════════════════════════ */

/* ── palette (raw hex for canvas / SVG) ─────────────────────────────────── */
const C = {
  void950:  "#08080a",
  void900:  "#0d0d11",
  void800:  "#14141a",
  void700:  "#1d1d26",
  flux500:  "#ef3b2e",
  flux400:  "#ff6f5e",
  iris500:  "#5b8def",
  iris400:  "#93b4ff",
  gold500:  "#d9a441",
  gold400:  "#f0c46a",
  plasm500: "#f97316",
  plasm400: "#fdaa5e",
  steel400: "#c2c6d4",
  steel500: "#9aa0b4",
  ink50:    "#f6f6f8",
  ink300:   "#adadbe",
  ink500:   "#71717f",
};

/* ── deterministic pseudo-random (for canvas grain) ─────────────────────── */
function seeded(seed: number, salt: number = 0): number {
  const x = Math.sin(seed * 9301 + salt * 49297 + 233720) * 43758.5453;
  return x - Math.floor(x);
}

/* ═══════════════════════════════════════════════════════════════════════════
   PART 1 — CREATE VS CONSUME DATA
═══════════════════════════════════════════════════════════════════════════ */
interface Activity {
  id: string;
  label: { en: string; zh: string };
  note: { en: string; zh: string };
  /** positive = net-creating value; negative = net-consuming */
  weight: number;
  color: "create" | "consume";
}

const ACTIVITIES: Activity[] = [
  {
    id: "build_company",
    label: { en: "Building a company", zh: "创建公司" },
    note: {
      en: "Organises capital and labour around a mission; value persists in products, jobs, and institutions.",
      zh: "将资本与劳动围绕使命组织起来；价值积淀于产品、就业与机构中。",
    },
    weight: 9,
    color: "create",
  },
  {
    id: "first_principles",
    label: { en: "Rebuilding a field from first principles", zh: "从第一原理重建某个领域" },
    note: {
      en: "Discards inherited assumptions. Slow to start, but resets the ceiling for an entire domain.",
      zh: "抛弃继承的假设。起步慢，但重置了整个领域的上限。",
    },
    weight: 8,
    color: "create",
  },
  {
    id: "prolific_writing",
    label: { en: "Prolific original writing / research", zh: "大量原创写作或研究" },
    note: {
      en: "Knowledge compounds; one clear idea reproduced a million times still counts as one idea added.",
      zh: "知识会复利；一个清晰的想法被复制一百万次，仍只算新增一个想法。",
    },
    weight: 6,
    color: "create",
  },
  {
    id: "mentoring",
    label: { en: "Mentoring the next generation", zh: "培育下一代" },
    note: {
      en: "Multiplies human capital. Effect is delayed but compounding — the mentor's ideas persist through others.",
      zh: "倍增人力资本。效果滞后但会复利——导师的思想通过他人延续。",
    },
    weight: 5,
    color: "create",
  },
  {
    id: "safe_job",
    label: { en: "Optimising a comfortable career", zh: "优化一份舒适的职业" },
    note: {
      en: "Not destructive — but the value extracted (salary, status) tends to exceed the marginal value created. A reasonable trade-off; not a purpose.",
      zh: "并非破坏性——但提取的价值（薪酬、地位）往往超过边际创造价值。合理的权衡，但不是使命。",
    },
    weight: -2,
    color: "consume",
  },
  {
    id: "passive_media",
    label: { en: "Passive media consumption", zh: "被动媒体消费" },
    note: {
      en: "Attention and hours spent — the most finite resource. Not zero (input for ideas) but the book treats it as the default to escape.",
      zh: "消耗注意力与时间——最有限的资源。并非零价值（可作为想法输入），但本书将其视为需要逃离的默认状态。",
    },
    weight: -5,
    color: "consume",
  },
  {
    id: "status_signalling",
    label: { en: "Status signalling / positional competition", zh: "地位信号与位置竞争" },
    note: {
      en: "Zero-sum by construction. Resources spent here create nothing net; they redistribute ranking within a fixed hierarchy.",
      zh: "本质上是零和的。在此消耗的资源不产生净价值；它们只是在固定等级中重新分配排名。",
    },
    weight: -7,
    color: "consume",
  },
  {
    id: "worry",
    label: { en: "Ruminating on problems you won't solve", zh: "沉溺于你不会解决的问题" },
    note: {
      en: "Mental bandwidth spent does not translate to value. The book's answer: pick a problem you will actually act on, then stop ruminating.",
      zh: "消耗的心理带宽无法转化为价值。本书的答案：选择一个你会实际行动的问题，然后停止反刍。",
    },
    weight: -4,
    color: "consume",
  },
];

/* ═══════════════════════════════════════════════════════════════════════════
   PART 2 — PROBLEM CHOOSER MATRIX DATA
═══════════════════════════════════════════════════════════════════════════ */
interface Problem {
  id: string;
  label: { en: string; zh: string };
  note: { en: string; zh: string };
  /** 0–1, how much this reshapes the long arc of civilisation */
  impact: number;
  /** 0–1, realistic probability of a small team succeeding */
  probability: number;
  /** book's purpose lens would prioritise? */
  purposePick: boolean;
}

const PROBLEMS: Problem[] = [
  {
    id: "multiplanetary",
    label: { en: "Multi-planetary civilisation", zh: "多行星文明" },
    note: {
      en: "Existential hedge against single-point extinction. Probability: extremely low for any one actor; pursued by SpaceX regardless.",
      zh: "对抗单点灭绝的生存对冲。任何单一参与者成功的概率极低；SpaceX无论如何都在追求。",
    },
    impact: 0.97,
    probability: 0.06,
    purposePick: true,
  },
  {
    id: "sustainable_energy",
    label: { en: "Sustainable energy transition", zh: "可持续能源转型" },
    note: {
      en: "Rewriting the substrate of industrial civilisation. Long-run near-certainty if pursued at scale; the path has strong tailwinds.",
      zh: "重写工业文明的基础。若大规模推进，长期几乎必然成功；这条路有强劲的顺风。",
    },
    impact: 0.90,
    probability: 0.70,
    purposePick: true,
  },
  {
    id: "ai_alignment",
    label: { en: "Safe and aligned AI", zh: "安全对齐的人工智能" },
    note: {
      en: "Defining civilisational variable for the next century. Probability of success by any team: genuinely unknown.",
      zh: "下个世纪决定文明走向的变量。任何团队的成功概率：真正未知。",
    },
    impact: 0.95,
    probability: 0.15,
    purposePick: true,
  },
  {
    id: "saas_productivity",
    label: { en: "B2B SaaS productivity tool", zh: "B2B SaaS 生产力工具" },
    note: {
      en: "Solid business; high odds of a good outcome. Net-positive but incrementally so. The book's lens does not rank this high.",
      zh: "扎实的生意；获得好结果的概率高。净正面但属于渐进改进。本书的视角不会对此高度评价。",
    },
    impact: 0.18,
    probability: 0.75,
    purposePick: false,
  },
  {
    id: "cure_alzheimers",
    label: { en: "Cure for Alzheimer's / dementia", zh: "阿尔茨海默症/痴呆症的治疗方法" },
    note: {
      en: "Affects hundreds of millions; changes quality of life at civilisational scale. Hard science; decades of failure. High-impact bet despite long odds.",
      zh: "影响数亿人；在文明规模上改变生活质量。艰难的科学；数十年的失败。尽管概率低，仍是高影响的赌注。",
    },
    impact: 0.78,
    probability: 0.12,
    purposePick: true,
  },
  {
    id: "social_media_startup",
    label: { en: "New social media platform", zh: "新社交媒体平台" },
    note: {
      en: "Crowded category; network effects heavily favour incumbents. Neither the impact nor the odds are in your favour.",
      zh: "竞争激烈的品类；网络效应严重偏向现有玩家。影响力和成功率都对你不利。",
    },
    impact: 0.22,
    probability: 0.08,
    purposePick: false,
  },
];

/* ═══════════════════════════════════════════════════════════════════════════
   BALANCE CANVAS (Part 1)
   Draws a physical-style scale balance showing create vs consume weight.
═══════════════════════════════════════════════════════════════════════════ */
function drawBalance(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  createSum: number,
  consumeSum: number,
) {
  ctx.clearRect(0, 0, w, h);

  // background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, C.void900);
  bg.addColorStop(1, C.void950);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // subtle grid
  ctx.save();
  ctx.strokeStyle = "rgba(194,198,212,0.04)";
  ctx.lineWidth = 1;
  for (let xi = 0; xi < w; xi += 32) {
    ctx.beginPath(); ctx.moveTo(xi, 0); ctx.lineTo(xi, h); ctx.stroke();
  }
  for (let yi = 0; yi < h; yi += 32) {
    ctx.beginPath(); ctx.moveTo(0, yi); ctx.lineTo(w, yi); ctx.stroke();
  }
  ctx.restore();

  const cx = w * 0.5;
  const cy = h * 0.38;

  // total magnitudes
  const totalCreate = Math.max(createSum, 0);
  const totalConsume = Math.max(-consumeSum, 0);
  const maxVal = Math.max(totalCreate + totalConsume, 1);

  // tilt angle based on net balance — max ±22 degrees
  const netFrac = (totalCreate - totalConsume) / maxVal; // -1 to +1
  const maxTilt = (22 * Math.PI) / 180;
  // animate toward target tilt with a gentle oscillation
  const oscillation = Math.sin(t * 0.8) * 0.01;
  const targetTilt = -netFrac * maxTilt + oscillation;

  // fulcrum
  const fulcrumH = h * 0.18;
  ctx.save();
  ctx.strokeStyle = C.steel400 + "60";
  ctx.lineWidth = 1.5;
  // vertical post
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + fulcrumH); ctx.stroke();
  // triangle base
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy + fulcrumH);
  ctx.lineTo(cx + 18, cy + fulcrumH);
  ctx.lineTo(cx, cy + fulcrumH - 12);
  ctx.closePath();
  ctx.strokeStyle = C.steel400 + "80";
  ctx.stroke();
  // base line
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy + fulcrumH + 1);
  ctx.lineTo(cx + 30, cy + fulcrumH + 1);
  ctx.strokeStyle = C.steel500 + "aa";
  ctx.stroke();
  ctx.restore();

  // beam
  const beamHalfLen = w * 0.38;
  const leftX = cx + Math.cos(Math.PI + targetTilt) * beamHalfLen;
  const leftY = cy + Math.sin(Math.PI + targetTilt) * beamHalfLen;
  const rightX = cx + Math.cos(targetTilt) * beamHalfLen;
  const rightY = cy + Math.sin(targetTilt) * beamHalfLen;

  // beam glow
  ctx.save();
  ctx.shadowColor = C.steel400;
  ctx.shadowBlur = 8;
  ctx.strokeStyle = C.steel400 + "70";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftX, leftY);
  ctx.lineTo(rightX, rightY);
  ctx.stroke();
  ctx.restore();

  // pivot dot
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fillStyle = C.steel400;
  ctx.shadowColor = C.steel400;
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.restore();

  // pan strings + pans
  const panRadius = Math.min(w * 0.14, 44);
  const stringLen = h * 0.18;

  function drawPan(
    px: number, py: number,
    val: number,
    maxV: number,
    color: string,
    label: string,
  ) {
    const panY = py + stringLen;
    const load = Math.min(val / Math.max(maxV, 1), 1);

    // string
    ctx.save();
    ctx.strokeStyle = C.steel500 + "80";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, panY - panRadius);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // pan shadow fill (load intensity)
    ctx.save();
    const fillGrad = ctx.createRadialGradient(px, panY, 0, px, panY, panRadius);
    fillGrad.addColorStop(0, color + Math.round(load * 80 + 30).toString(16).padStart(2, "0"));
    fillGrad.addColorStop(1, color + "11");
    ctx.fillStyle = fillGrad;
    ctx.beginPath();
    ctx.ellipse(px, panY, panRadius, panRadius * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    // pan rim
    ctx.strokeStyle = color + "cc";
    ctx.lineWidth = 1.5;
    ctx.shadowColor = color;
    ctx.shadowBlur = load > 0.1 ? 14 : 4;
    ctx.stroke();
    ctx.restore();

    // load bar
    if (load > 0) {
      const barH = Math.max(load * panRadius * 1.6, 4);
      ctx.save();
      ctx.globalAlpha = 0.8;
      const barGrad = ctx.createLinearGradient(px, panY - barH, px, panY);
      barGrad.addColorStop(0, color + "00");
      barGrad.addColorStop(1, color + "aa");
      ctx.fillStyle = barGrad;
      ctx.fillRect(px - panRadius * 0.7, panY - barH, panRadius * 1.4, barH);
      ctx.restore();
    }

    // label
    ctx.save();
    ctx.font = `bold 9px "JetBrains Mono", monospace`;
    ctx.fillStyle = color + "cc";
    ctx.textAlign = "center";
    ctx.fillText(label.toUpperCase(), px, panY + panRadius * 0.6);
    ctx.restore();

    // value
    const displayVal = Math.round(val);
    ctx.save();
    ctx.font = `600 13px "Fraunces", serif`;
    ctx.fillStyle = displayVal > 0 ? color : C.ink500 + "88";
    ctx.textAlign = "center";
    ctx.shadowColor = color;
    ctx.shadowBlur = displayVal > 0 ? 8 : 0;
    ctx.fillText(`${displayVal > 0 ? "+" : ""}${displayVal}`, px, panY - panRadius * 0.5);
    ctx.restore();
  }

  drawPan(leftX, leftY, totalCreate, maxVal, C.flux400, "create");
  drawPan(rightX, rightY, totalConsume, maxVal, C.plasm500, "consume");

  // net balance label at bottom
  const netVal = totalCreate - totalConsume;
  const netColor = netVal >= 0 ? C.gold400 : C.plasm400;
  ctx.save();
  ctx.font = `600 12px "JetBrains Mono", monospace`;
  ctx.fillStyle = netColor;
  ctx.textAlign = "center";
  ctx.shadowColor = netColor;
  ctx.shadowBlur = 8;
  ctx.fillText(`NET: ${netVal >= 0 ? "+" : ""}${netVal}`, cx, h - 14);
  ctx.restore();

  // decorative grain particles
  for (let i = 0; i < 16; i++) {
    const gx = seeded(i, 3) * w;
    const gy = seeded(i, 4) * h;
    ctx.beginPath();
    ctx.arc(gx, gy, 0.6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(194,198,212,${0.03 + seeded(i, 5) * 0.05})`;
    ctx.fill();
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   MATRIX CANVAS (Part 2)
   Scatter: Impact (x) vs Probability (y). Purpose-lens region highlighted.
═══════════════════════════════════════════════════════════════════════════ */
function drawMatrix(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  t: number,
  active: Set<string>,
  hovered: string | null,
) {
  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, C.void900);
  bg.addColorStop(1, C.void950);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const PAD = { l: 40, r: 20, t: 20, b: 40 };
  const pw = w - PAD.l - PAD.r;
  const ph = h - PAD.t - PAD.b;

  function toX(impact: number) { return PAD.l + impact * pw; }
  function toY(prob: number)   { return PAD.t + (1 - prob) * ph; }

  // purpose-lens region: high impact (x > 0.55), any probability
  // shaded as "what the book prizes"
  const purposeX = toX(0.55);
  ctx.save();
  const regionGrad = ctx.createLinearGradient(purposeX, 0, w, 0);
  regionGrad.addColorStop(0, "rgba(239,59,46,0.04)");
  regionGrad.addColorStop(1, "rgba(239,59,46,0.10)");
  ctx.fillStyle = regionGrad;
  ctx.fillRect(purposeX, PAD.t, w - purposeX - PAD.r, ph);
  ctx.restore();

  // conventional-risk-adjusted region: high prob, any impact (diagonal)
  ctx.save();
  const convGrad = ctx.createLinearGradient(0, PAD.t, 0, PAD.t + ph * 0.45);
  convGrad.addColorStop(0, "rgba(91,141,239,0.07)");
  convGrad.addColorStop(1, "rgba(91,141,239,0.00)");
  ctx.fillStyle = convGrad;
  ctx.fillRect(PAD.l, PAD.t, pw, ph * 0.45);
  ctx.restore();

  // grid lines
  ctx.save();
  ctx.strokeStyle = "rgba(194,198,212,0.06)";
  ctx.lineWidth = 1;
  for (let xi = 0; xi <= 5; xi++) {
    const gx = PAD.l + (xi / 5) * pw;
    ctx.beginPath(); ctx.moveTo(gx, PAD.t); ctx.lineTo(gx, PAD.t + ph); ctx.stroke();
  }
  for (let yi = 0; yi <= 5; yi++) {
    const gy = PAD.t + (yi / 5) * ph;
    ctx.beginPath(); ctx.moveTo(PAD.l, gy); ctx.lineTo(PAD.l + pw, gy); ctx.stroke();
  }
  ctx.restore();

  // axes
  ctx.save();
  ctx.strokeStyle = C.steel500 + "60";
  ctx.lineWidth = 1.5;
  // x axis
  ctx.beginPath();
  ctx.moveTo(PAD.l, PAD.t + ph);
  ctx.lineTo(PAD.l + pw, PAD.t + ph);
  ctx.stroke();
  // y axis
  ctx.beginPath();
  ctx.moveTo(PAD.l, PAD.t);
  ctx.lineTo(PAD.l, PAD.t + ph);
  ctx.stroke();
  ctx.restore();

  // axis arrow tips
  ctx.save();
  ctx.fillStyle = C.steel500 + "90";
  // x arrow
  ctx.beginPath();
  ctx.moveTo(PAD.l + pw + 6, PAD.t + ph);
  ctx.lineTo(PAD.l + pw, PAD.t + ph - 4);
  ctx.lineTo(PAD.l + pw, PAD.t + ph + 4);
  ctx.closePath();
  ctx.fill();
  // y arrow
  ctx.beginPath();
  ctx.moveTo(PAD.l, PAD.t - 6);
  ctx.lineTo(PAD.l - 4, PAD.t);
  ctx.lineTo(PAD.l + 4, PAD.t);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // "purpose lens" boundary line (x = 0.55)
  ctx.save();
  ctx.strokeStyle = C.flux500 + "55";
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(purposeX, PAD.t);
  ctx.lineTo(purposeX, PAD.t + ph);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // region labels
  ctx.save();
  ctx.font = `600 8px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.fillStyle = C.iris400 + "70";
  ctx.fillText("HIGH ODDS", PAD.l + pw - 4, PAD.t + 12);
  ctx.textAlign = "left";
  ctx.fillStyle = C.flux400 + "60";
  ctx.fillText("PURPOSE LENS ›", purposeX + 6, PAD.t + 12);
  ctx.restore();

  // problems
  for (const p of PROBLEMS) {
    const px = toX(p.impact);
    const py = toY(p.probability);
    const isActive = active.has(p.id);
    const isHov = hovered === p.id;
    const isPick = p.purposePick;
    const dotColor = isActive
      ? isPick ? C.flux400 : C.iris400
      : C.steel500 + "44";
    const r = isHov ? 10 : isActive ? 7 : 5;
    const pulse = 0.75 + 0.25 * Math.sin(t * 1.4 + p.impact * 4);

    // glow ring
    if (isActive) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, r * (1.8 + 0.3 * pulse), 0, Math.PI * 2);
      ctx.fillStyle = dotColor + "22";
      ctx.fill();
      ctx.restore();
    }

    // dot
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = isActive ? dotColor + "cc" : dotColor;
    if (isActive) {
      ctx.shadowColor = dotColor;
      ctx.shadowBlur = isHov ? 18 : 10;
    }
    ctx.fill();
    ctx.restore();

    // label
    if (isActive || isHov) {
      const maxLabelW = 90;
      let labelX = px + r + 5;
      let textAlign: CanvasTextAlign = "left";
      if (labelX + maxLabelW > w - PAD.r) {
        labelX = px - r - 5;
        textAlign = "right";
      }
      ctx.save();
      ctx.font = `500 8.5px "JetBrains Mono", monospace`;
      ctx.fillStyle = isActive ? dotColor : C.ink300 + "88";
      ctx.textAlign = textAlign;
      // word wrap rough
      const words = (p.label.en).split(" ");
      let line = "";
      let ly = py - 4;
      for (const w of words) {
        const testLine = line + (line ? " " : "") + w;
        if (ctx.measureText(testLine).width > maxLabelW && line) {
          ctx.fillText(line, labelX, ly);
          line = w;
          ly += 11;
        } else { line = testLine; }
      }
      if (line) ctx.fillText(line, labelX, ly);
      ctx.restore();
    }
  }

  // axis tick labels
  ctx.save();
  ctx.font = `9px "JetBrains Mono", monospace`;
  ctx.fillStyle = C.ink500 + "88";
  for (let xi = 0; xi <= 5; xi++) {
    const gx = PAD.l + (xi / 5) * pw;
    ctx.textAlign = "center";
    ctx.fillText(`${xi * 20}`, gx, PAD.t + ph + 14);
  }
  for (let yi = 0; yi <= 5; yi++) {
    const gy = PAD.t + (yi / 5) * ph;
    ctx.textAlign = "right";
    ctx.fillText(`${100 - yi * 20}`, PAD.l - 5, gy + 3);
  }
  ctx.restore();
}

/* ═══════════════════════════════════════════════════════════════════════════
   BALANCE SECTION
═══════════════════════════════════════════════════════════════════════════ */
function BalanceSection({ lang }: { lang: "en" | "zh" }) {
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const [enabled, setEnabled] = useState<Set<string>>(
    () => new Set(ACTIVITIES.filter((a) => a.weight > 0).map((a) => a.id))
  );
  const [expanded, setExpanded] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tRef      = useRef<number>(0);

  const createSum  = ACTIVITIES.filter((a) => enabled.has(a.id) && a.weight > 0)
    .reduce((s, a) => s + a.weight, 0);
  const consumeSum = ACTIVITIES.filter((a) => enabled.has(a.id) && a.weight < 0)
    .reduce((s, a) => s + a.weight, 0);

  const createRef  = useRef(createSum);
  const consumeRef = useRef(consumeSum);
  useEffect(() => { createRef.current = createSum; }, [createSum]);
  useEffect(() => { consumeRef.current = consumeSum; }, [consumeSum]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width  = Math.floor(rect.width  * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);
    let last = 0;
    function tick(ts: number) {
      const dt = Math.min((ts - last) / 1000, 0.05);
      last = ts;
      tRef.current += dt;
      const rect = canvas!.getBoundingClientRect();
      drawBalance(ctx!, rect.width, rect.height, tRef.current, createRef.current, consumeRef.current);
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggle(id: string) {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const netVal = createSum - Math.abs(consumeSum);

  return (
    <div className="space-y-4">
      {/* canvas */}
      <div
        className="relative rounded-xl overflow-hidden border"
        style={{
          borderColor: "rgba(239,59,46,0.18)",
          boxShadow: `0 0 60px -24px rgba(239,59,46,0.35)`,
        }}
      >
        <canvas
          ref={canvasRef}
          className="block w-full"
          style={{ aspectRatio: "3/1", minHeight: 140 }}
          aria-label={L("Create vs consume balance scale", "创造与消费平衡天平")}
        />
        {/* net verdict */}
        <div
          className="absolute bottom-2 right-3 flex items-center gap-1.5"
          aria-live="polite"
        >
          <span
            className="font-mono text-[0.6rem] tracking-widest uppercase"
            style={{ color: netVal >= 0 ? C.gold400 + "99" : C.plasm400 + "99" }}
          >
            {netVal >= 0
              ? L("net creator", "净创造者")
              : L("net consumer", "净消费者")}
          </span>
        </div>
      </div>

      {/* activity toggles */}
      <div className="grid sm:grid-cols-2 gap-2">
        {ACTIVITIES.map((act) => {
          const on = enabled.has(act.id);
          const isCreate = act.weight > 0;
          const color = isCreate ? C.flux400 : C.plasm400;
          const isOpen = expanded === act.id;
          return (
            <div
              key={act.id}
              className="panel rounded-lg overflow-hidden transition-all duration-300"
              style={{
                borderColor: on ? color + "40" : "rgba(194,198,212,0.08)",
                boxShadow: on ? `0 0 24px -10px ${color}44` : undefined,
              }}
            >
              <div className="flex items-center gap-2 px-3 py-2.5">
                {/* toggle */}
                <button
                  onClick={() => toggle(act.id)}
                  className="flex-shrink-0 w-8 h-4 rounded-full border relative transition-all duration-200"
                  style={{
                    background: on ? color + "30" : "rgba(30,30,40,0.6)",
                    borderColor: on ? color + "70" : "rgba(194,198,212,0.15)",
                  }}
                  aria-pressed={on}
                  aria-label={act.label[lang]}
                >
                  <span
                    className="absolute top-0.5 w-3 h-3 rounded-full transition-all duration-200"
                    style={{
                      left: on ? "calc(100% - 14px)" : "2px",
                      background: on ? color : C.steel500 + "50",
                      boxShadow: on ? `0 0 6px ${color}` : "none",
                    }}
                  />
                </button>

                {/* label */}
                <div
                  className="flex-1 min-w-0 cursor-pointer select-none"
                  onClick={() => setExpanded(isOpen ? null : act.id)}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-mono text-[0.55rem] tracking-widest uppercase px-1 py-0.5 rounded-sm flex-shrink-0"
                      style={{
                        background: color + "18",
                        color: color,
                        border: `1px solid ${color}30`,
                      }}
                    >
                      {isCreate
                        ? L("+create", "+创造")
                        : L("−consume", "−消费")}
                    </span>
                    <span
                      className={`text-[0.7rem] truncate ${lang === "zh" ? "zh" : ""}`}
                      style={{ color: on ? C.ink300 : C.ink500 }}
                    >
                      {act.label[lang]}
                    </span>
                  </div>
                </div>

                {/* weight badge */}
                <span
                  className="font-mono text-[0.58rem] flex-shrink-0 w-6 text-right"
                  style={{ color: on ? color : C.steel500 + "55" }}
                >
                  {act.weight > 0 ? `+${act.weight}` : act.weight}
                </span>

                {/* expand chevron */}
                <button
                  onClick={() => setExpanded(isOpen ? null : act.id)}
                  className="flex-shrink-0 w-4 h-4 flex items-center justify-center"
                  style={{ color: C.ink500 }}
                  aria-label={L("Expand note", "展开备注")}
                >
                  <svg viewBox="0 0 10 10" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d={isOpen ? "M2 7 L5 3 L8 7" : "M2 3 L5 7 L8 3"} />
                  </svg>
                </button>
              </div>

              {/* expanded note */}
              {isOpen && (
                <div
                  className="px-3 pb-3 pt-0"
                  style={{ borderTop: `1px solid ${color}18` }}
                >
                  <p
                    className={`text-[0.67rem] leading-relaxed mt-2 ${lang === "zh" ? "zh" : ""}`}
                    style={{
                      color: C.ink300,
                      fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
                    }}
                  >
                    {act.note[lang]}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* editorial note */}
      <div
        className="rounded-lg px-4 py-3"
        style={{ background: "rgba(239,59,46,0.05)", border: "1px solid rgba(239,59,46,0.12)" }}
      >
        <p className="label-mono mb-1" style={{ color: C.flux400 + "99" }}>
          {L("Commentary", "评注")}
        </p>
        <p
          className={`text-[0.68rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
        >
          {L(
            "The book argues — persuasively, though in paraphrase here — that a life's value is measurable not by what it accumulates but by what it leaves running in the world. The weight numbers above are not literal accounting; they are a provocation. A life of pure consumption is not immoral, but it is, by this framework, a subtraction from the forward ledger of civilisation.",
            "本书论证——在此为意译——人生的价值不应以积累了什么来衡量，而应以它在世界中留下了什么正在运转的事物来衡量。上方的权重数字并非字面上的会计核算；它们是一种激发思考的挑衅。纯消费的人生并非不道德，但在这个框架下，它是从文明向前账本中减去的一笔。",
          )}
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MATRIX SECTION
═══════════════════════════════════════════════════════════════════════════ */
function MatrixSection({ lang }: { lang: "en" | "zh" }) {
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const [active, setActive] = useState<Set<string>>(
    () => new Set(PROBLEMS.map((p) => p.id))
  );
  const [hovered, setHovered] = useState<string | null>(null);
  const [selectedProblem, setSelectedProblem] = useState<string | null>("multiplanetary");
  const [showTension, setShowTension] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tRef      = useRef<number>(0);
  const activeRef = useRef(active);
  const hovRef    = useRef<string | null>(null);

  useEffect(() => { activeRef.current = active; }, [active]);
  useEffect(() => { hovRef.current = hovered; }, [hovered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width  = Math.floor(rect.width  * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);
    let last = 0;
    function tick(ts: number) {
      const dt = Math.min((ts - last) / 1000, 0.05);
      last = ts;
      tRef.current += dt;
      const rect = canvas!.getBoundingClientRect();
      drawMatrix(ctx!, rect.width, rect.height, tRef.current, activeRef.current, hovRef.current);
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleProblem(id: string) {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setSelectedProblem(id);
  }

  const selProblem = selectedProblem ? PROBLEMS.find((p) => p.id === selectedProblem) : null;

  return (
    <div className="space-y-4">
      {/* axis legend */}
      <div className="flex flex-wrap gap-4 text-[0.62rem] font-mono">
        <div className="flex items-center gap-1.5">
          <span className="w-6 h-px" style={{ background: C.iris400 + "80" }} />
          <span style={{ color: C.iris400 }}>
            {L("y — probability of success", "y 轴：成功概率")}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-6 h-px" style={{ background: C.steel400 + "80" }} />
          <span style={{ color: C.steel400 }}>
            {L("x — impact on the future", "x 轴：对未来的影响")}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: C.flux400 }} />
          <span style={{ color: C.flux400 }}>
            {L("purpose pick", "使命首选")}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: C.iris400 }} />
          <span style={{ color: C.iris400 }}>
            {L("conventional pick", "常规首选")}
          </span>
        </div>
      </div>

      {/* matrix canvas */}
      <div
        className="relative rounded-xl overflow-hidden border"
        style={{
          borderColor: "rgba(91,141,239,0.18)",
          boxShadow: `0 0 60px -24px rgba(91,141,239,0.3)`,
        }}
      >
        <canvas
          ref={canvasRef}
          className="block w-full"
          style={{ aspectRatio: "4/3", minHeight: 220 }}
          aria-label={L("Problem chooser matrix — impact vs probability", "问题选择矩阵——影响力 vs 概率")}
        />
        {/* axis labels overlay */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-center pb-1 pointer-events-none">
          <span className="font-mono text-[0.55rem] tracking-widest uppercase" style={{ color: C.steel400 + "80" }}>
            {L("Impact on the Future →", "对未来的影响 →")}
          </span>
        </div>
        <div
          className="absolute left-0 top-0 bottom-0 flex items-center pointer-events-none"
          style={{ writingMode: "vertical-rl", paddingLeft: 2 }}
        >
          <span className="font-mono text-[0.55rem] tracking-widest uppercase" style={{ color: C.steel400 + "80", transform: "rotate(180deg)" }}>
            {L("Probability →", "概率 →")}
          </span>
        </div>
      </div>

      {/* problem toggle list + selected detail */}
      <div className="grid md:grid-cols-[1fr_280px] gap-4">

        {/* toggles */}
        <div className="space-y-1.5">
          <p className="label-mono mb-2" style={{ color: C.steel400 }}>
            {L("Problems — toggle & inspect", "问题 — 切换与查看")}
          </p>
          {PROBLEMS.map((p) => {
            const on = active.has(p.id);
            const color = p.purposePick ? C.flux400 : C.iris400;
            const isSel = selectedProblem === p.id;
            return (
              <button
                key={p.id}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left transition-all duration-200"
                style={{
                  background: isSel ? `${color}0f` : "transparent",
                  borderColor: on ? (isSel ? color + "55" : color + "28") : "rgba(194,198,212,0.07)",
                }}
                onClick={() => toggleProblem(p.id)}
                onMouseEnter={() => setHovered(p.id)}
                onMouseLeave={() => setHovered(null)}
              >
                {/* toggle dot */}
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-all"
                  style={{
                    background: on ? color : C.steel500 + "40",
                    boxShadow: on ? `0 0 6px ${color}` : "none",
                  }}
                />
                <span
                  className={`flex-1 text-[0.71rem] min-w-0 truncate ${lang === "zh" ? "zh" : ""}`}
                  style={{ color: on ? C.ink300 : C.ink500 + "88" }}
                >
                  {p.label[lang]}
                </span>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <span className="font-mono text-[0.55rem]" style={{ color: C.steel500 + "80" }}>
                    {L("impact", "影响")} {Math.round(p.impact * 100)}
                  </span>
                  <span className="font-mono text-[0.55rem]" style={{ color: C.steel500 + "50" }}>·</span>
                  <span className="font-mono text-[0.55rem]" style={{ color: C.steel500 + "80" }}>
                    {L("odds", "概率")} {Math.round(p.probability * 100)}%
                  </span>
                </div>
                {p.purposePick && (
                  <span
                    className="font-mono text-[0.5rem] px-1 py-0.5 rounded-sm flex-shrink-0"
                    style={{
                      background: C.flux500 + "18",
                      color: C.flux400 + "cc",
                      border: `1px solid ${C.flux500}25`,
                    }}
                  >
                    {L("purpose", "使命")}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* selected problem detail */}
        {selProblem && (
          <div
            key={selProblem.id + lang}
            className="panel panel-steel rounded-xl p-4 space-y-3 rise-in h-fit"
            style={{
              borderColor: selProblem.purposePick
                ? "rgba(239,59,46,0.22)"
                : "rgba(91,141,239,0.18)",
            }}
          >
            <div className="flex items-start gap-2">
              <span
                className="mt-0.5 flex-shrink-0"
                style={{ color: selProblem.purposePick ? C.flux400 : C.iris400 }}
              >
                {selProblem.purposePick ? "◈" : "◇"}
              </span>
              <p
                className={`text-[0.78rem] font-medium leading-snug ${lang === "zh" ? "zh" : "display"}`}
                style={{ color: selProblem.purposePick ? C.flux400 : C.iris400 }}
              >
                {selProblem.label[lang]}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { key: L("Impact", "影响力"), val: Math.round(selProblem.impact * 100), color: C.gold400 },
                { key: L("Odds", "成功概率"), val: `${Math.round(selProblem.probability * 100)}%`, color: C.iris400 },
              ].map((stat) => (
                <div
                  key={stat.key}
                  className="rounded-lg p-2 text-center"
                  style={{ background: `${stat.color}0d`, border: `1px solid ${stat.color}20` }}
                >
                  <div className="font-mono text-[0.58rem] tracking-widest uppercase" style={{ color: stat.color + "77" }}>
                    {stat.key}
                  </div>
                  <div className="font-mono text-base font-bold mt-0.5" style={{ color: stat.color }}>
                    {stat.val}
                  </div>
                </div>
              ))}
            </div>

            <p
              className={`text-[0.67rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
            >
              {selProblem.note[lang]}
            </p>

            {/* purpose verdict */}
            <div
              className="rounded px-3 py-2"
              style={{
                background: selProblem.purposePick
                  ? "rgba(239,59,46,0.07)"
                  : "rgba(91,141,239,0.06)",
                border: `1px solid ${selProblem.purposePick ? C.flux500 + "30" : C.iris500 + "25"}`,
              }}
            >
              <p
                className={`text-[0.65rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                style={{
                  color: selProblem.purposePick ? C.flux400 + "cc" : C.iris400 + "bb",
                  fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
                }}
              >
                {selProblem.purposePick
                  ? L(
                      "The book's purpose lens selects this. High future impact justifies the low odds — the expected value of civilisational upside is high even if individual probability is low.",
                      "本书的使命视角选择这个问题。高度的未来影响力证明了低概率的合理性——文明层面的正面期望值很高，即使个体成功概率很低。",
                    )
                  : L(
                      "The book's lens does not prioritise this. Reasonable as a business or personal choice, but it does not clear the threshold of future-shaping impact the heuristic demands.",
                      "本书的视角不优先考虑这个问题。作为商业或个人选择是合理的，但它未能达到该启发式方法所要求的塑造未来影响力的门槛。",
                    )}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* tension note */}
      <div>
        <button
          className="flex items-center gap-2 text-left group w-full"
          onClick={() => setShowTension((v) => !v)}
          aria-expanded={showTension}
        >
          <span
            className="font-mono text-[0.58rem] tracking-widest uppercase"
            style={{ color: C.plasm400 }}
          >
            {L("Editorial Tension", "编辑张力")}
          </span>
          <span style={{ color: C.plasm500 + "80", fontSize: "0.7rem" }}>
            {showTension ? "▲" : "▼"}
          </span>
        </button>

        {showTension && (
          <div
            className="mt-2 rounded-xl px-4 py-4 space-y-2.5 rise-in"
            style={{
              background: "rgba(249,115,22,0.05)",
              border: "1px solid rgba(249,115,22,0.15)",
            }}
          >
            <p
              className={`text-[0.7rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
            >
              {L(
                "The heuristic — choose by impact, not odds — is genuinely powerful for mission-driven work. It explains why certain founders pursue projects that most analysts would reject on expected-value grounds. The tension is real, however:",
                "这个启发式方法——按影响力而非概率选择——对于使命驱动的工作真正有效。它解释了为什么某些创始人会追求大多数分析师会以期望值为由拒绝的项目。然而，张力是真实存在的：",
              )}
            </p>
            <div className="space-y-2">
              {[
                {
                  en: "Survivorship obscures base rates. We study the multi-planetary visionary who succeeded; the literature is silent on those who chose equally 'high-impact' problems and failed without trace.",
                  zh: "幸存者偏差遮蔽了基础概率。我们研究成功的多行星愿景家；文献对那些同样选择了'高影响力'问题却无声失败的人保持沉默。",
                },
                {
                  en: "Ignoring odds can rationalise an indefinite sunk-cost spiral. 'The probability is irrelevant' is a claim that requires extraordinary counterfactual evidence to support.",
                  zh: "忽视概率可能合理化无休止的沉没成本螺旋。'概率无关紧要'是一个需要非凡的反事实证据来支持的主张。",
                },
                {
                  en: "The heuristic assumes you possess unusually high personal impact leverage. Most actors do not — and the belief that one does is itself statistically suspect.",
                  zh: "这个启发式方法假设你拥有异常高的个人影响力杠杆。大多数人并不具备——而认为自己具备的信念本身在统计上也是可疑的。",
                },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="flex-shrink-0 mt-0.5" style={{ color: C.plasm400 + "80", fontSize: "0.6rem" }}>◦</span>
                  <p
                    className={`text-[0.68rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
                  >
                    {item[lang]}
                  </p>
                </div>
              ))}
            </div>
            <p
              className={`text-[0.68rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.steel400 + "cc", fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
            >
              {L(
                "This is not a refutation — it is the honest friction any serious reader should hold alongside the book's framework. The framework works; it also has a failure mode.",
                "这不是对本书的反驳——而是任何认真的读者都应该与本书框架并行持有的诚实张力。该框架有效；它也有失效模式。",
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ROOT COMPONENT
═══════════════════════════════════════════════════════════════════════════ */
export default function PurposeLedger() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const [tab, setTab] = useState<"balance" | "matrix">("balance");

  const tabs: { id: "balance" | "matrix"; en: string; zh: string }[] = [
    { id: "balance", en: "Create vs Consume", zh: "创造 vs 消费" },
    { id: "matrix",  en: "Problem Chooser",   zh: "问题选择矩阵" },
  ];

  return (
    <div className="w-full space-y-6">

      {/* ── header ──────────────────────────────────────────────────────────── */}
      <div>
        <p className="label-mono mb-1" style={{ color: C.flux400 }}>
          {L("Theme 01 · Live for Purpose", "主题 01 · 为使命而活")}
        </p>
        <h3 className={`display text-2xl md:text-3xl leading-tight mb-2 spark-text ${lang === "zh" ? "zh" : ""}`}>
          {L("The Purpose Ledger", "使命账本")}
        </h3>
        <p
          className={`text-sm max-w-2xl leading-relaxed mb-3 ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
        >
          {L(
            "The book argues (in paraphrase) that a purposeful life creates more value than it extracts, and that the right problems to pursue are chosen by their effect on the long arc of the future — not their odds of success. Two tools to make that argument concrete and testable.",
            "本书论证（意译）：有使命的人生创造的价值多于它提取的价值，应当追求的正确问题应按其对未来长弧线的影响来选择——而非按成功概率。两个工具让这一论点具体化并可检验。",
          )}
        </p>
        <div className="rule-flux h-px rounded" />
      </div>

      {/* ── tab bar ─────────────────────────────────────────────────────────── */}
      <div
        className="flex gap-1 p-1 rounded-xl w-fit"
        style={{ background: C.void800, border: "1px solid rgba(194,198,212,0.08)" }}
        role="tablist"
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`px-4 py-1.5 rounded-lg font-mono text-[0.62rem] tracking-wide transition-all duration-200 ${lang === "zh" ? "zh" : ""}`}
              style={{
                background: active ? C.flux500 + "22" : "transparent",
                color: active ? C.flux400 : C.ink500,
                border: active ? `1px solid ${C.flux500}44` : "1px solid transparent",
                boxShadow: active ? `0 0 16px -6px ${C.flux500}66` : undefined,
              }}
            >
              {t[lang]}
            </button>
          );
        })}
      </div>

      {/* ── tab panels ──────────────────────────────────────────────────────── */}
      {tab === "balance" ? (
        <BalanceSection lang={lang} />
      ) : (
        <MatrixSection lang={lang} />
      )}

      {/* ── closing attribution ─────────────────────────────────────────────── */}
      <div
        className="rounded-xl px-4 py-3 flex gap-3"
        style={{ background: "rgba(91,141,239,0.04)", border: "1px solid rgba(91,141,239,0.10)" }}
      >
        <span style={{ color: C.iris400 + "80", fontSize: "0.9rem", flexShrink: 0, lineHeight: 1.5 }}>◇</span>
        <p
          className={`text-[0.67rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink500, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
        >
          {L(
            "The ideas above are this site's analytical commentary on the book's framework. The create/consume balance and the impact-vs-probability matrix are interpretive tools — the book's own language and examples are not reproduced here. Readers should verify interpretations against the primary source.",
            "以上内容是本站对书中框架的分析性评注。创造/消费平衡以及影响力 vs 概率矩阵是解读性工具——本书自身的语言与例子未在此复现。读者应对照原著核实诠释的准确性。",
          )}
        </p>
      </div>
    </div>
  );
}
