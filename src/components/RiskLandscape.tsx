"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useLang } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   RiskLandscape
   Theme 09 — The Existential Stakes

   Six risks the book names as motivation for the multiplanetary mission,
   plotted on contested likelihood / severity axes with bilingual cards.

   Critical framing: existential risk claims are rhetorically powerful
   and easily misused. Each card labels its metrics as "contested", carries
   the book's framing AND a skeptic's note. A prominent meta-panel asks:
   is this risk being MEASURED or DEPLOYED?
═══════════════════════════════════════════════════════════════════════════ */

/* ─── palette ─── */
const C = {
  void:   "#08080a",
  void9:  "#0d0d11",
  void8:  "#14141a",
  void7:  "#1d1d26",
  // flux = mars-red (high severity)
  flux5:  "#ef3b2e",
  flux4:  "#ff6f5e",
  // iris = steel-blue (multiplanetary hedge)
  iris5:  "#5b8def",
  iris4:  "#93b4ff",
  // gold = amber
  gold5:  "#d9a441",
  gold4:  "#f0c46a",
  // plasm = ember / risk warning
  plasm5: "#f97316",
  plasm4: "#fdaa5e",
  // steel / silver
  steel5: "#9aa0b4",
  steel4: "#c2c6d4",
  // ink
  ink50:  "#f6f6f8",
  ink3:   "#adadbe",
  ink5:   "#71717f",
} as const;

/* ─── risk data ─────────────────────────────────────────────────────────── */
type RiskId =
  | "great-power-war"
  | "misaligned-ai"
  | "regulatory-sclerosis"
  | "unsustainable-energy"
  | "demographic-collapse"
  | "asteroid-impact";

interface Risk {
  id: RiskId;
  // position on likelihood axis [0..1] — contested, interpretive
  likelihood: number;
  // position on severity axis [0..1] — contested, interpretive
  severity: number;
  en_label: string;
  zh_label: string;
  icon: string;
  // the book's framing
  en_book: string;
  zh_book: string;
  // contested note
  en_contested: string;
  zh_contested: string;
  // colour for this node
  color: string;
}

const RISKS: Risk[] = [
  {
    id: "great-power-war",
    likelihood: 0.62,
    severity: 0.82,
    en_label: "Great-Power War / WW3",
    zh_label: "大国战争 / 第三次世界大战",
    icon: "⚔",
    en_book:
      "The book argues that competition among nuclear-armed states — especially in an era of rapid technological disruption — raises the probability of civilisation-scale conflict. A single-planet civilisation has no backup. Musk treats this as one of the clearest arguments for Mars.",
    zh_book:
      "本书认为，在技术快速颠覆时代，核武大国之间的竞争提升了文明规模冲突的概率。单星球文明没有备份。马斯克将此视为移民火星最清晰的理由之一。",
    en_contested:
      "Contested: Long Peace thesis (Pinker et al.) holds that great-power war risk has structurally declined since 1945. Other scholars (Mearsheimer, Allison) disagree sharply. No consensus probability exists.",
    zh_contested:
      "存争议：「长和平」论（平克等人）认为大国战争风险自1945年以来已结构性下降。其他学者（米尔斯海默、艾利森）则强烈反对。目前不存在共识概率。",
    color: C.flux5,
  },
  {
    id: "misaligned-ai",
    likelihood: 0.45,
    severity: 0.95,
    en_label: "Misaligned Artificial Superintelligence",
    zh_label: "错位的人工超级智能",
    icon: "◈",
    en_book:
      "Musk has been among the most vocal public voices on AI existential risk — co-founded OpenAI, later founded xAI partly in response. The book frames misaligned ASI as potentially the highest-severity risk on any axis: a system that optimises hard against human values with superhuman capability.",
    zh_book:
      "马斯克是人工智能生存风险最强烈的公开倡导者之一——他联合创办OpenAI，后来部分出于回应而创立xAI。本书将错位的人工超级智能定位为任何维度上严重性最高的潜在风险：一个以超人能力逆向优化人类价值观的系统。",
    en_contested:
      "Deeply contested: timelines to ASI vary from 5 to 500+ years across credentialed researchers. Many AI scientists consider the scenario speculative or systematically overweighted in public discourse relative to nearer-term AI harms.",
    zh_contested:
      "极具争议：不同资深研究者对人工超级智能到来的时间预估从5年到500年以上不等。许多人工智能科学家认为这一场景具有推测性，或在公共话语中相对于近期人工智能危害被系统性高估。",
    color: C.iris5,
  },
  {
    id: "regulatory-sclerosis",
    likelihood: 0.55,
    severity: 0.48,
    en_label: "Regulatory & Bureaucratic Sclerosis",
    zh_label: "监管与官僚硬化",
    icon: "⊘",
    en_book:
      "The book treats slow, risk-averse regulation — particularly in aerospace, energy, and biotech — as a civilisational drag that could prevent humanity from developing the redundancy it needs. Musk's battles with the FAA over Starship are cited as a direct case study.",
    zh_book:
      "本书将缓慢的、规避风险的监管——尤其是航空航天、能源和生物技术领域——视为文明阻力，可能阻碍人类建立所需的冗余能力。马斯克与FAA围绕星舰的博弈被作为直接案例引用。",
    en_contested:
      "Contested: critics note that regulation exists to prevent real harms (safety, environment, market power). The framing of 'sclerosis' vs 'accountability' is ideologically loaded; the record on deregulation's safety consequences is mixed.",
    zh_contested:
      "存争议：批评者指出监管的存在是为了防止真实伤害（安全、环境、市场力量）。「硬化」与「问责」的框架具有意识形态色彩；去监管在安全后果方面的记录也参差不齐。",
    color: C.plasm5,
  },
  {
    id: "unsustainable-energy",
    likelihood: 0.68,
    severity: 0.71,
    en_label: "Dependence on Unsustainable Energy",
    zh_label: "不可持续能源依赖",
    icon: "⚡",
    en_book:
      "Fossil fuel dependence creates geopolitical fragility, climate feedback loops, and a civilisational energy ceiling. Tesla and solar are the terrestrial hedge; Mars demands energy independence by necessity. The book treats energy transition as both urgent and achievable.",
    zh_book:
      "化石燃料依赖制造地缘政治脆弱性、气候反馈回路和文明能源上限。特斯拉和太阳能是陆地层面的对冲；火星则必然需要能源独立。本书将能源转型视为既紧迫又可实现的目标。",
    en_contested:
      "Contested: climate risk is well-evidenced but timelines and feedback magnitudes carry wide uncertainty. Whether energy risk is best framed as 'existential' vs. 'serious civilisational disruption' is debated; some argue the framing inflates urgency.",
    zh_contested:
      "存争议：气候风险有充分证据，但时间线和反馈量级存在较大不确定性。能源风险最好被定性为「生存性」还是「严重文明扰动」存在争议；一些人认为该框架夸大了紧迫性。",
    color: C.gold5,
  },
  {
    id: "demographic-collapse",
    likelihood: 0.52,
    severity: 0.55,
    en_label: "Demographic Collapse / Falling Birth Rates",
    zh_label: "人口崩溃 / 出生率下降",
    icon: "↓",
    en_book:
      "Musk has repeatedly flagged falling birth rates — especially in developed economies — as an underrated civilisational threat. The book frames population decline as a compounding risk: fewer innovators, shrinking tax bases, collapsing pension systems, less redundancy.",
    zh_book:
      "马斯克多次将出生率下降——尤其是发达经济体——列为被低估的文明威胁。本书将人口下降定性为复合风险：更少的创新者、萎缩的税基、养老金体系崩溃、冗余降低。",
    en_contested:
      "Contested: demographers debate whether low fertility is a crisis or an adjustment. Some models show stabilisation; others show collapse in specific regions. The claim of universal existential threat overstates demographic consensus.",
    zh_contested:
      "存争议：人口学家就低生育率是危机还是调整争论不休。一些模型显示趋于稳定，另一些显示特定地区的崩溃。普遍生存威胁的说法超出了人口学共识。",
    color: C.steel4,
  },
  {
    id: "asteroid-impact",
    likelihood: 0.12,
    severity: 0.88,
    en_label: "Asteroid / Comet Impact",
    zh_label: "小行星与彗星撞击",
    icon: "☄",
    en_book:
      "The book cites the geological record: mass extinctions from bolide impacts are not hypothetical — they have happened. A civilisation confined to one planet has one target. Mars as a second settlement means impact cannot be the end of the species.",
    zh_book:
      "本书引用地质记录：大型天体撞击引发的大规模灭绝不是假设——它确实发生过。局限在一个星球上的文明只有一个靶点。火星作为第二定居点意味着撞击不会成为人类的终点。",
    en_contested:
      "Least contested on probability: NASA's planetary defense surveys track known near-Earth objects; century-scale catastrophic impact risk is genuinely low. The book's rhetorical use here is accurate in direction but small in absolute probability.",
    zh_contested:
      "概率上争议最小：NASA行星防御调查追踪已知近地天体；百年尺度内灾难性撞击风险确实较低。本书在此的修辞方向准确，但绝对概率较小。",
    color: C.plasm4,
  },
];

/* ─── canvas: risk scatter plot ────────────────────────────────────────── */

// deterministic sunburst rings for axis grid
function drawAxisGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  padL: number,
  padB: number,
  plotW: number,
  plotH: number
) {
  // grid lines
  ctx.strokeStyle = "rgba(194,198,212,0.05)";
  ctx.lineWidth = 0.8;
  for (let i = 0; i <= 4; i++) {
    const x = padL + (i / 4) * plotW;
    const y = padB + plotH - (i / 4) * plotH; // from bottom
    // vertical
    ctx.beginPath();
    ctx.moveTo(x, padB);
    ctx.lineTo(x, padB + plotH);
    ctx.stroke();
    // horizontal
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
  }

  // axis lines
  ctx.strokeStyle = "rgba(194,198,212,0.15)";
  ctx.lineWidth = 1;
  // x-axis
  ctx.beginPath();
  ctx.moveTo(padL, padB + plotH);
  ctx.lineTo(padL + plotW, padB + plotH);
  ctx.stroke();
  // y-axis
  ctx.beginPath();
  ctx.moveTo(padL, padB);
  ctx.lineTo(padL, padB + plotH);
  ctx.stroke();
}

function drawPlot(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: number,
  activeId: RiskId | null,
  lang: "en" | "zh"
) {
  ctx.clearRect(0, 0, w, h);

  const padL = 52;
  const padR = 24;
  const padT = 18;
  const padB = 36;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const t = frame * 0.018;

  // background tint
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, "rgba(8,8,10,0)");
  bgGrad.addColorStop(1, "rgba(20,20,26,0.4)");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // quadrant labels (faint)
  ctx.font = "9px JetBrains Mono, monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(194,198,212,0.12)";
  ctx.fillText(lang === "zh" ? "低可能·低烈度" : "Low / Low", padL + plotW * 0.25, padB + plotH * 0.82);
  ctx.fillText(lang === "zh" ? "高可能·低烈度" : "High / Low", padL + plotW * 0.75, padB + plotH * 0.82);
  ctx.fillText(lang === "zh" ? "低可能·高烈度" : "Low / High", padL + plotW * 0.25, padB + plotH * 0.15);
  ctx.fillText(lang === "zh" ? "高可能·高烈度" : "High / High", padL + plotW * 0.75, padB + plotH * 0.15);

  // "danger zone" tint — top-right quadrant (high likelihood + high severity)
  const dzGrad = ctx.createRadialGradient(
    padL + plotW * 0.82, padB + plotH * 0.08, 0,
    padL + plotW * 0.82, padB + plotH * 0.08, plotW * 0.55
  );
  dzGrad.addColorStop(0, "rgba(239,59,46,0.08)");
  dzGrad.addColorStop(1, "rgba(239,59,46,0)");
  ctx.fillStyle = dzGrad;
  ctx.fillRect(padL, padB, plotW, plotH);

  // iris hedge zone — horizontal band crossing ALL severities
  const hedgeGrad = ctx.createLinearGradient(padL, padB, padL, padB + plotH);
  hedgeGrad.addColorStop(0, "rgba(91,141,239,0.04)");
  hedgeGrad.addColorStop(0.5, "rgba(91,141,239,0.06)");
  hedgeGrad.addColorStop(1, "rgba(91,141,239,0.04)");
  ctx.fillStyle = hedgeGrad;
  ctx.fillRect(padL, padB, plotW, plotH);

  drawAxisGrid(ctx, w, h, padL, padB, plotW, plotH);

  // axis labels
  ctx.font = "8.5px JetBrains Mono, monospace";
  ctx.fillStyle = C.steel4;
  ctx.textAlign = "center";
  // x-axis label
  ctx.fillText(
    lang === "zh" ? "← 可能性（争议）→" : "← LIKELIHOOD (contested) →",
    padL + plotW / 2,
    h - 6
  );
  // y-axis label (rotated)
  ctx.save();
  ctx.translate(12, padB + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(
    lang === "zh" ? "← 烈度（争议）→" : "← SEVERITY (contested) →",
    0, 0
  );
  ctx.restore();

  // tick marks on axes
  ctx.fillStyle = "rgba(194,198,212,0.3)";
  ctx.font = "7px JetBrains Mono, monospace";
  ctx.textAlign = "center";
  for (let i = 0; i <= 4; i++) {
    const x = padL + (i / 4) * plotW;
    ctx.fillText(["0", "25", "50", "75", "100"][i], x, padB + plotH + 10);
  }
  ctx.textAlign = "right";
  for (let i = 0; i <= 4; i++) {
    const y = padB + plotH - (i / 4) * plotH;
    ctx.fillText(["0", "25", "50", "75", "100"][i], padL - 5, y + 3);
  }

  // draw each risk node
  for (const risk of RISKS) {
    const nx = padL + risk.likelihood * plotW;
    const ny = padB + (1 - risk.severity) * plotH;

    const isActive = risk.id === activeId;
    const phase = risk.likelihood * 37 + risk.severity * 53; // deterministic phase per node
    const pulse = 0.6 + 0.4 * Math.sin(t * 1.6 + phase);

    const baseR = isActive ? 13 : 9;
    const nodeR = baseR * (isActive ? 1.0 + 0.08 * Math.sin(t * 2.5) : 1);

    // outer glow
    const glowR = nodeR * (isActive ? 5 : 3.5);
    const nodeGlow = ctx.createRadialGradient(nx, ny, 0, nx, ny, glowR);
    const rgb = hexToRgb(risk.color);
    nodeGlow.addColorStop(0, `rgba(${rgb},${pulse * (isActive ? 0.38 : 0.22)})`);
    nodeGlow.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = nodeGlow;
    ctx.beginPath();
    ctx.arc(nx, ny, glowR, 0, Math.PI * 2);
    ctx.fill();

    // node fill
    ctx.fillStyle = `rgba(${rgb},${0.55 + pulse * 0.35})`;
    ctx.beginPath();
    ctx.arc(nx, ny, nodeR, 0, Math.PI * 2);
    ctx.fill();

    // node ring
    ctx.beginPath();
    ctx.arc(nx, ny, nodeR, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${rgb},${isActive ? 0.95 : 0.65})`;
    ctx.lineWidth = isActive ? 2 : 1.2;
    ctx.stroke();

    // inner dot
    ctx.fillStyle = `rgba(${rgb},0.9)`;
    ctx.beginPath();
    ctx.arc(nx, ny, nodeR * 0.35, 0, Math.PI * 2);
    ctx.fill();

    // "contested" bracket — small bracket marks above/below the node indicating range uncertainty
    const bracketW = 12;
    const bracketH = 6;
    ctx.strokeStyle = `rgba(${rgb},0.22)`;
    ctx.lineWidth = 0.8;
    // horizontal uncertainty (likelihood)
    ctx.beginPath();
    ctx.moveTo(nx - bracketW, ny - bracketH);
    ctx.lineTo(nx - bracketW, ny);
    ctx.lineTo(nx + bracketW, ny);
    ctx.lineTo(nx + bracketW, ny - bracketH);
    ctx.stroke();

    // label for active node — skip canvas label; handled by React card
    if (!isActive) {
      // short label
      const label = lang === "zh" ? risk.zh_label.split("/")[0].trim() : risk.en_label.split("/")[0].trim();
      const labelLen = Math.min(label.length, 18);
      const shortLabel = label.slice(0, labelLen) + (label.length > 18 ? "…" : "");
      ctx.font = "8.5px JetBrains Mono, monospace";
      ctx.fillStyle = `rgba(${rgb},0.72)`;
      ctx.textAlign = "center";
      // position label to avoid overlap with axes
      const labelY = ny < padB + plotH * 0.15 ? ny + nodeR + 12 : ny - nodeR - 8;
      ctx.fillText(shortLabel, nx, labelY);
    }
  }

  // "multiplanetary hedge" arc — partial arc connecting all nodes, in iris blue
  // drawn as a soft sweeping path from low-severity to high-severity side
  ctx.save();
  ctx.strokeStyle = `rgba(91,141,239,${0.18 + 0.06 * Math.sin(t * 0.7)})`;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 8]);
  // draw a curved line that spans the full height of the plot, on the right side
  const hedgeX = padL + plotW * 0.92;
  ctx.beginPath();
  ctx.moveTo(hedgeX, padB + plotH);
  ctx.bezierCurveTo(
    hedgeX - 30, padB + plotH * 0.6,
    hedgeX + 20, padB + plotH * 0.35,
    hedgeX, padB
  );
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // iris hedge label
  ctx.save();
  ctx.translate(padL + plotW - 6, padB + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.font = "7.5px JetBrains Mono, monospace";
  ctx.fillStyle = `rgba(147,180,255,${0.45 + 0.15 * Math.sin(t * 0.9)})`;
  ctx.textAlign = "center";
  ctx.fillText(
    lang === "zh" ? "↑ 多星球对冲 ↑" : "↑ MULTIPLANETARY HEDGE ↑",
    0, 0
  );
  ctx.restore();
}

/* helper: #rrggbb → "r,g,b" string */
function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

/* ─── scatter canvas component ─────────────────────────────────────────── */
function ScatterPlot({
  activeId,
  onSelect,
  lang,
}: {
  activeId: RiskId | null;
  onSelect: (id: RiskId) => void;
  lang: "en" | "zh";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const frameRef = useRef<number>(0);
  const activeRef = useRef<RiskId | null>(activeId);

  useEffect(() => {
    activeRef.current = activeId;
  }, [activeId]);

  // click → find nearest risk node
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scaleX = canvas.width / dpr / rect.width;
      const scaleY = canvas.height / dpr / rect.height;
      const cx = (e.clientX - rect.left) * scaleX;
      const cy = (e.clientY - rect.top) * scaleY;

      // compute layout params (match drawPlot)
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const padL = 52, padR = 24, padT = 18, padB = 36;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      let bestId: RiskId | null = null;
      let bestDist = Infinity;
      for (const risk of RISKS) {
        const nx = padL + risk.likelihood * plotW;
        const ny = padB + (1 - risk.severity) * plotH;
        const dist = Math.sqrt((cx - nx) ** 2 + (cy - ny) ** 2);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = risk.id;
        }
      }
      if (bestId && bestDist < 40) onSelect(bestId);
    },
    [onSelect]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0,
      h = 0;

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = () => {
      frameRef.current += 1;
      drawPlot(ctx!, w, h, frameRef.current, activeRef.current, lang);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full rounded-xl cursor-crosshair"
      style={{ height: "320px" }}
      onClick={handleClick}
      aria-label={
        lang === "zh"
          ? "存在性风险景观——可点击节点"
          : "Existential risk landscape — click nodes to explore"
      }
    />
  );
}

/* ─── meter bar ─────────────────────────────────────────────────────────── */
function MeterBar({
  value,
  color,
  label,
  contested,
}: {
  value: number;
  color: string;
  label: string;
  contested: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span
          className="label-mono text-[0.58rem]"
          style={{ color: C.steel4 }}
        >
          {label}
        </span>
        <span
          className="font-mono text-[0.64rem]"
          style={{ color }}
        >
          {Math.round(value * 100)}
          <span style={{ color: C.ink5 }}>/100</span>
        </span>
      </div>
      <div
        className="relative h-1.5 rounded-full overflow-hidden"
        style={{ background: "rgba(194,198,212,0.08)" }}
      >
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all duration-700"
          style={{
            width: `${value * 100}%`,
            background: `linear-gradient(90deg, ${color}66, ${color})`,
          }}
        />
      </div>
      <p
        className="text-[0.6rem] font-mono leading-relaxed"
        style={{ color: C.plasm4 }}
      >
        ⚠ {contested}
      </p>
    </div>
  );
}

/* ─── risk detail card ──────────────────────────────────────────────────── */
function RiskCard({
  risk,
  lang,
}: {
  risk: Risk;
  lang: "en" | "zh";
}) {
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);
  const rgb = hexToRgb(risk.color);

  return (
    <div
      className="panel rounded-2xl p-5 space-y-4 rise-in"
      style={{
        borderColor: `rgba(${rgb},0.3)`,
        boxShadow: `0 0 48px -20px rgba(${rgb},0.4)`,
      }}
    >
      {/* header */}
      <div className="flex items-start gap-3">
        <span
          className="text-2xl leading-none mt-0.5 shrink-0"
          style={{ color: risk.color }}
          aria-hidden="true"
        >
          {risk.icon}
        </span>
        <div className="flex-1 min-w-0">
          <h3
            className={`display text-base md:text-lg leading-snug ${lang === "zh" ? "zh" : ""}`}
            style={{ color: risk.color }}
          >
            {L(risk.en_label, risk.zh_label)}
          </h3>
          <p className="label-mono text-[0.55rem] mt-1" style={{ color: C.steel5 }}>
            {L("Theme 09 · The Existential Stakes", "主题09 · 生存赌注")}
          </p>
        </div>
      </div>

      <div className="h-px" style={{ background: `rgba(${rgb},0.15)` }} />

      {/* meters */}
      <div className="space-y-3">
        <MeterBar
          value={risk.likelihood}
          color={risk.color}
          label={L("LIKELIHOOD (interpretive)", "可能性（解读性）")}
          contested={L(
            "Not a calculated probability — a qualitative editorial estimate.",
            "非计算概率——属于定性编辑判断。"
          )}
        />
        <MeterBar
          value={risk.severity}
          color={C.flux5}
          label={L("SEVERITY (interpretive)", "烈度（解读性）")}
          contested={L(
            "Severity scales differ across researchers and frameworks.",
            "不同研究者与框架对烈度的界定存在差异。"
          )}
        />
      </div>

      <div className="h-px" style={{ background: `rgba(${rgb},0.1)` }} />

      {/* book's framing */}
      <div className="space-y-1.5">
        <p className="label-mono text-[0.55rem]" style={{ color: C.iris4 }}>
          {L("Book's framing (paraphrased)", "本书框架（意译）")}
        </p>
        <p
          className={`text-[0.8rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink3 }}
        >
          {L(risk.en_book, risk.zh_book)}
        </p>
      </div>

      {/* contested note */}
      <div
        className="rounded-xl p-3.5 space-y-1"
        style={{
          background: "rgba(249,115,22,0.05)",
          border: "1px solid rgba(249,115,22,0.18)",
        }}
      >
        <p className="label-mono text-[0.55rem]" style={{ color: C.plasm4 }}>
          {L("Contested ·", "存争议 ·")} {L("experts disagree", "专家意见分歧")}
        </p>
        <p
          className={`text-[0.76rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink3 }}
        >
          {L(risk.en_contested, risk.zh_contested)}
        </p>
      </div>
    </div>
  );
}

/* ─── node list (mobile-friendly fallback navigation) ──────────────────── */
function RiskNodeList({
  activeId,
  onSelect,
  lang,
}: {
  activeId: RiskId | null;
  onSelect: (id: RiskId) => void;
  lang: "en" | "zh";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {RISKS.map((risk) => {
        const isActive = risk.id === activeId;
        const rgb = hexToRgb(risk.color);
        return (
          <button
            key={risk.id}
            onClick={() => onSelect(risk.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[0.68rem] font-mono transition-all duration-200 ${lang === "zh" ? "zh" : ""}`}
            style={{
              borderColor: isActive
                ? `rgba(${rgb},0.6)`
                : "rgba(194,198,212,0.12)",
              background: isActive
                ? `rgba(${rgb},0.12)`
                : "transparent",
              color: isActive ? risk.color : C.ink5,
              boxShadow: isActive
                ? `0 0 18px -6px rgba(${rgb},0.5)`
                : undefined,
            }}
            aria-pressed={isActive}
          >
            <span aria-hidden="true">{risk.icon}</span>
            <span>
              {lang === "zh"
                ? risk.zh_label.split("/")[0].trim()
                : risk.en_label.split("/")[0].trim()}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ─── measured vs deployed meta-panel ──────────────────────────────────── */
function MetaPanel({ lang }: { lang: "en" | "zh" }) {
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);
  const [open, setOpen] = useState(true);

  return (
    <div
      className="panel rounded-2xl overflow-hidden"
      style={{
        borderColor: "rgba(239,59,46,0.28)",
        boxShadow: "0 0 64px -28px rgba(239,59,46,0.35)",
      }}
    >
      {/* header — always visible */}
      <button
        className="w-full flex items-start gap-4 p-5 text-left"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="label-mono text-[0.6rem]"
              style={{ color: C.flux4 }}
            >
              {L("Critical Framing", "批判性框架")}
            </span>
            <span
              className="px-2 py-0.5 rounded-full text-[0.55rem] font-mono border"
              style={{
                color: C.flux4,
                borderColor: "rgba(239,59,46,0.3)",
                background: "rgba(239,59,46,0.08)",
              }}
            >
              {L("Read This First", "请先阅读此处")}
            </span>
          </div>
          <h3
            className={`display text-base md:text-xl spark-text ${lang === "zh" ? "zh" : ""}`}
          >
            {L(
              "Measured vs. Deployed: A Methodological Warning",
              "被测量的风险 vs. 被动员的风险：方法论警告"
            )}
          </h3>
        </div>
        <span
          className="label-mono text-[0.55rem] shrink-0 mt-1 transition-transform duration-300"
          style={{
            color: C.flux4,
            transform: open ? "rotate(180deg)" : undefined,
          }}
        >
          ▾
        </span>
      </button>

      {open && (
        <div className="px-5 pb-6 space-y-5 rise-in">
          <div className="h-px rule-flux rounded" />

          {/* the core question */}
          <div
            className="rounded-xl p-4 space-y-2"
            style={{
              background:
                "linear-gradient(135deg, rgba(239,59,46,0.06), rgba(249,115,22,0.04))",
              border: "1px solid rgba(239,59,46,0.18)",
            }}
          >
            <p
              className={`text-[0.9rem] font-semibold leading-snug ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.flux4 }}
            >
              {L(
                "Ask each time: is this risk being measured, or deployed?",
                "每次都要追问：这个风险是在被测量，还是在被动员？"
              )}
            </p>
            <p
              className={`text-[0.8rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink3 }}
            >
              {L(
                "Existential risk framing is rhetorical infrastructure. Used honestly, it focuses attention on neglected tail risks. Used strategically, it bypasses normal scrutiny — regulatory, competitive, democratic — by casting objectors as enemies of human survival. Both uses exist in this book, sometimes in the same paragraph.",
                "生存风险框架是修辞基础设施。诚实使用时，它将注意力集中在被忽视的尾部风险上。战略性使用时，它通过将反对者定性为人类生存的敌人，绕过正常的监管、竞争和民主审查。两种用法都存在于本书中，有时出现在同一段落。"
              )}
            </p>
          </div>

          {/* three indicators */}
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              {
                icon: "◆",
                color: C.iris4,
                en_h: "Signs it's being measured",
                zh_h: "被测量的迹象",
                en_body:
                  "Probability estimates with stated uncertainty. Comparison against alternative interventions. Acknowledgement of competing expert views. Willingness to update on evidence.",
                zh_body:
                  "带有明确不确定性的概率估计。与替代干预方案的比较。承认存在竞争性专家观点。愿意根据证据更新判断。",
              },
              {
                icon: "◈",
                color: C.plasm4,
                en_h: "Signs it's being deployed",
                zh_h: "被动员的迹象",
                en_body:
                  "Risk cited to justify a specific actor's authority. No falsification condition given. Critics dismissed as short-sighted rather than engaged. The same risk appears wherever a policy preference appears.",
                zh_body:
                  "风险被引用以证明特定行为者的权威合法性。没有给出证伪条件。批评者被斥为短视而非被正面回应。同一风险出现在每一个政策偏好出现的地方。",
              },
              {
                icon: "○",
                color: C.gold4,
                en_h: "The honest middle",
                zh_h: "诚实的中间地带",
                en_body:
                  "Most serious thinkers on existential risk occupy uncomfortable middle ground: real risks, genuine uncertainty, and personal interests that could bias framing. This component tries to show all three layers simultaneously.",
                zh_body:
                  "大多数认真研究生存风险的思考者占据令人不安的中间地带：真实的风险、真实的不确定性，以及可能使框架偏斜的个人利益。本组件试图同时展示这三个层面。",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="panel rounded-xl p-4 space-y-2"
                style={{ borderColor: `${item.color}22` }}
              >
                <div className="flex items-center gap-2">
                  <span style={{ color: item.color }}>{item.icon}</span>
                  <span
                    className={`text-[0.74rem] font-semibold ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: item.color }}
                  >
                    {lang === "zh" ? item.zh_h : item.en_h}
                  </span>
                </div>
                <p
                  className={`text-[0.72rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                  style={{ color: C.ink5 }}
                >
                  {lang === "zh" ? item.zh_body : item.en_body}
                </p>
              </div>
            ))}
          </div>

          {/* hedge note */}
          <div
            className="rounded-xl p-4 flex items-start gap-3"
            style={{
              background: "rgba(91,141,239,0.06)",
              border: "1px solid rgba(91,141,239,0.2)",
            }}
          >
            <span style={{ color: C.iris4 }} className="shrink-0 text-base">
              ◇
            </span>
            <p
              className={`text-[0.78rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink3 }}
            >
              {L(
                "The multiplanetary hedge is the book's proposed response across all six categories: a second settlement removes single-point-of-failure exposure regardless of which risk materialises. This is logically coherent. It does not follow that the mission is therefore justified on every other ground the book asserts.",
                "多星球对冲是本书对所有六类风险提出的应对方案：无论哪种风险成真，第二个定居点都消除了单点失败的暴露。这在逻辑上是连贯的。但这并不意味着该任务在本书所主张的其他每一个依据上都是合理的。"
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── hedge summary strip ───────────────────────────────────────────────── */
function HedgeStrip({ lang }: { lang: "en" | "zh" }) {
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);

  return (
    <div
      className="rounded-xl p-4 flex items-center gap-4"
      style={{
        background:
          "linear-gradient(90deg, rgba(91,141,239,0.08), rgba(91,141,239,0.04))",
        border: "1px solid rgba(91,141,239,0.22)",
      }}
    >
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 pulse"
        style={{ background: "rgba(91,141,239,0.15)", color: C.iris4 }}
      >
        ◈
      </div>
      <div className="flex-1 min-w-0">
        <p className="label-mono text-[0.56rem]" style={{ color: C.iris4 }}>
          {L(
            "The Book's Proposed Hedge — Across All Six Risks",
            "本书提出的对冲方案——覆盖所有六类风险"
          )}
        </p>
        <p
          className={`text-[0.8rem] mt-0.5 ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink3 }}
        >
          {L(
            "Becoming multiplanetary — establishing a self-sustaining settlement on Mars — removes the single-planet single-point-of-failure that makes every risk below potentially terminal.",
            "成为多星球物种——在火星上建立可自我维持的定居点——消除了使下列每一种风险都可能成为终结性威胁的「单星球单点失败」问题。"
          )}
        </p>
      </div>
    </div>
  );
}

/* ─── root component ────────────────────────────────────────────────────── */
export default function RiskLandscape() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);

  const [activeId, setActiveId] = useState<RiskId | null>("misaligned-ai");
  const activeRisk = RISKS.find((r) => r.id === activeId) ?? null;

  return (
    <section className="w-full space-y-8 py-2">

      {/* ── header ─────────────────────────────────────────────────────── */}
      <div className="space-y-3">
        <p className="label-mono" style={{ color: C.flux4 }}>
          {L(
            "Theme 09 · The Existential Stakes",
            "主题09 · 生存赌注"
          )}
        </p>
        <h2 className="display text-2xl md:text-3xl spark-text">
          {L("The Risk Landscape", "风险景观")}
        </h2>
        <p
          className={`text-[0.88rem] max-w-2xl leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink3 }}
        >
          {L(
            "Six risks the book names as making the multiplanetary mission urgent — plotted on contested axes of likelihood and severity, each with the book's framing and a critical counterweight. Axes and meters are editorial estimates, not measured probabilities.",
            "本书列举的六类风险，将多星球任务定性为紧迫使命。它们被标绘在存在争议的可能性与烈度坐标轴上，每类风险都附有本书的框架和批判性制衡。坐标轴与指示条是编辑性估计，而非经过测量的概率。"
          )}
        </p>
      </div>

      {/* ── meta panel ─────────────────────────────────────────────────── */}
      <MetaPanel lang={lang} />

      {/* ── hedge strip ────────────────────────────────────────────────── */}
      <HedgeStrip lang={lang} />

      {/* ── main layout: scatter + detail ──────────────────────────────── */}
      <div className="space-y-4">

        {/* scatter plot */}
        <div
          className="panel rounded-2xl p-4 space-y-3"
          style={{ borderColor: "rgba(194,198,212,0.1)" }}
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="label-mono text-[0.58rem]" style={{ color: C.steel4 }}>
              {L(
                "Risk Landscape — Click a Node",
                "风险景观 — 点击节点"
              )}
            </p>
            <span
              className="px-2 py-0.5 rounded-full text-[0.55rem] font-mono border"
              style={{
                color: C.plasm4,
                borderColor: "rgba(249,115,22,0.3)",
                background: "rgba(249,115,22,0.07)",
              }}
            >
              {L("All axes: contested / interpretive", "所有轴：存在争议 / 解读性")}
            </span>
          </div>
          <ScatterPlot activeId={activeId} onSelect={setActiveId} lang={lang} />
        </div>

        {/* node selector (mobile + supplementary) */}
        <RiskNodeList activeId={activeId} onSelect={setActiveId} lang={lang} />

        {/* detail card */}
        {activeRisk && <RiskCard risk={activeRisk} lang={lang} />}
      </div>

      {/* ── rule ──────────────────────────────────────────────────────── */}
      <div className="w-full h-px rule-flux rounded" />

      {/* ── summary comparison table ───────────────────────────────────── */}
      <div className="space-y-3">
        <p className="label-mono" style={{ color: C.steel4 }}>
          {L("All Six Risks — At a Glance", "六类风险一览")}
        </p>
        <div className="panel rounded-xl overflow-x-auto">
          <table className="w-full text-[0.72rem] border-collapse min-w-[520px]">
            <thead>
              <tr
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
              >
                {[
                  { en: "Risk", zh: "风险" },
                  { en: "Likelihood ⚠", zh: "可能性 ⚠" },
                  { en: "Severity ⚠", zh: "烈度 ⚠" },
                  { en: "Contested on", zh: "争议焦点" },
                ].map((h, i) => (
                  <th
                    key={i}
                    className={`text-left px-4 py-3 font-mono ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: C.ink5 }}
                  >
                    {lang === "zh" ? h.zh : h.en}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {RISKS.map((risk) => {
                const rgb = hexToRgb(risk.color);
                const likeStr = ["Very Low","Low","Moderate","High","Very High"][
                  Math.min(4, Math.floor(risk.likelihood * 5))
                ];
                const likeZh = ["极低","低","中等","高","极高"][
                  Math.min(4, Math.floor(risk.likelihood * 5))
                ];
                const sevStr = ["Very Low","Low","Moderate","High","Very High"][
                  Math.min(4, Math.floor(risk.severity * 5))
                ];
                const sevZh = ["极低","低","中等","高","极高"][
                  Math.min(4, Math.floor(risk.severity * 5))
                ];
                return (
                  <tr
                    key={risk.id}
                    className="cursor-pointer transition-colors duration-150"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                    onClick={() => setActiveId(risk.id)}
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && setActiveId(risk.id)}
                    role="button"
                    aria-label={
                      lang === "zh"
                        ? `查看 ${risk.zh_label}`
                        : `View ${risk.en_label}`
                    }
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span style={{ color: risk.color }}>{risk.icon}</span>
                        <span
                          className={`font-semibold ${lang === "zh" ? "zh" : ""}`}
                          style={{ color: `rgba(${rgb},0.9)` }}
                        >
                          {lang === "zh"
                            ? risk.zh_label.split("/")[0].trim()
                            : risk.en_label.split("/")[0].trim()}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <div
                          className="h-1 rounded-full"
                          style={{
                            width: `${risk.likelihood * 100}%`,
                            maxWidth: "80px",
                            background: `rgba(${rgb},0.6)`,
                          }}
                        />
                        <span
                          className={`text-[0.65rem] ${lang === "zh" ? "zh" : ""}`}
                          style={{ color: risk.color }}
                        >
                          {lang === "zh" ? likeZh : likeStr}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <div
                          className="h-1 rounded-full"
                          style={{
                            width: `${risk.severity * 100}%`,
                            maxWidth: "80px",
                            background: `rgba(239,59,46,0.6)`,
                          }}
                        />
                        <span
                          className={`text-[0.65rem] ${lang === "zh" ? "zh" : ""}`}
                          style={{ color: C.flux4 }}
                        >
                          {lang === "zh" ? sevZh : sevStr}
                        </span>
                      </div>
                    </td>
                    <td
                      className={`px-4 py-3 text-[0.68rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                      style={{ color: C.ink5 }}
                    >
                      {lang === "zh"
                        ? risk.zh_contested.split("：")[0]
                        : risk.en_contested.split(":")[0]}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="px-4 py-2 border-t" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
            <p className="text-[0.62rem] font-mono" style={{ color: C.plasm4 }}>
              ⚠{" "}
              {L(
                "All likelihood and severity values are contested editorial estimates — not peer-reviewed probabilities. Click any row to explore.",
                "所有可能性与烈度数值均为存在争议的编辑性估计——而非经过同行评审的概率。点击任意行以深入了解。"
              )}
            </p>
          </div>
        </div>
      </div>

      {/* ── closing note ──────────────────────────────────────────────── */}
      <div
        className="panel panel-iris rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-3">
          <span style={{ color: C.iris4 }}>◇</span>
          <span className="label-mono text-[0.62rem]" style={{ color: C.iris4 }}>
            {L("Editorial Note", "编辑说明")}
          </span>
        </div>
        <p
          className={`text-[0.86rem] leading-relaxed max-w-2xl ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink3 }}
        >
          {L(
            "The six risks above are real in the sense that serious researchers study them. They are contested in that probability estimates, timelines, and relative weightings differ sharply across institutions. The book's move — aggregating them under one framing to justify one mission — is rhetorically coherent but epistemically aggressive. A companion question to ask at every step: what would have to be true for the multiplanetary mission to NOT be the right response to this risk?",
            "上述六类风险是真实存在的，严肃的研究者确实在研究它们。它们同时也是有争议的，因为不同机构对概率估计、时间线和相对权重的判断存在显著差异。本书的操作——将它们整合在一个框架下，以证明一个任务的合理性——在修辞上是连贯的，但在认识论上是激进的。在每一步都值得追问的配套问题是：多星球任务若要不是应对这一风险的正确回应，需要什么条件成立？"
          )}
        </p>
        <div className="h-px" style={{ background: "rgba(91,141,239,0.15)" }} />
        <p
          className={`text-[0.76rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink5 }}
        >
          {L(
            "Sources paraphrased and attributed where named. No original probability research is conducted here. Editorial risk estimates are methodologically distinct from actuarial or scientific risk assessments.",
            "来源在明确命名处均已意译并注明出处。本处不进行原创概率研究。编辑性风险估计在方法论上有别于精算或科学风险评估。"
          )}
        </p>
      </div>

    </section>
  );
}
