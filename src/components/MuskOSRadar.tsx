"use client";

import { useState } from "react";
import { useLang, T } from "./lang";
import type { Bi } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════════
   MuskOSRadar — 8-axis meta-model radar mapping the "Musk Operating System":
   the interlocking traits the book distils from SpaceX, Tesla, and Neuralink.

   Five builder-archetype presets morph the polygon; any two can be overlaid.
   Scores are an interpretive analytical lens — not the book's explicit claims.
   ═══════════════════════════════════════════════════════════════════════════════ */

// ─────────────────────────────────── axes ────────────────────────────────────

const AXES: Bi[] = [
  { en: "Purpose /\nMission", zh: "目标\n导向" },
  { en: "First-Principles\nReasoning", zh: "第一性\n原理" },
  { en: "Engineering\nDepth", zh: "工程\n深度" },
  { en: "Manufacturing /\nMake the Thing", zh: "制造" },
  { en: "Extreme\nUrgency", zh: "极致\n紧迫感" },
  { en: "Team Standard /\nIntensity", zh: "团队\n标准" },
  { en: "Risk\nAppetite", zh: "风险\n偏好" },
  { en: "Mission Scale /\nAmbition", zh: "使命\n尺度" },
];

const AXIS_NOTES: Bi[] = [
  {
    en: "How completely every decision traces back to a single civilisational imperative — multi-planetary survival, decarbonisation, accelerating human consciousness. Near-zero when work is driven by quarterly targets; maximal when existential stakes shape every tradeoff.",
    zh: "每一项决策在多大程度上追溯至单一的文明级使命——多星球生存、脱碳、加速人类意识。以季度目标驱动时近乎为零；当生死攸关的赌注塑造每一项权衡时，达到最大值。",
  },
  {
    en: "The discipline of decomposing problems to physical or logical bedrock before rebuilding up — rejecting analogy, convention, and 'best practice' as proxies for truth. Measured by how often a team asks 'what does physics actually allow?' rather than 'what did the last company do?'",
    zh: "在重建之前将问题分解至物理或逻辑基础的纪律——拒绝将类比、惯例和「最佳实践」作为真理的替代品。衡量标准是团队多频繁地问「物理学实际上允许什么」，而不是「上一家公司是怎么做的」。",
  },
  {
    en: "How deep the organisation goes into the physics, chemistry, and systems behind its products — from knowing suppliers' specs only, through in-house prototyping, to full-stack mastery of every subsystem. SpaceX builds rocket engines from raw alloys; that is the ceiling.",
    zh: "组织在产品背后的物理学、化学和系统方面挖掘的深度——从只了解供应商的规格，经由内部原型制作，到掌握每个子系统的全栈技术。SpaceX 从原始合金打造火箭发动机；那就是天花板。",
  },
  {
    en: "The capacity and obsession with actually producing things at scale — designing for manufacturability, compressing unit cost curves, treating the factory itself as the product. Low in pure software or financial firms; the defining axis for Tesla and SpaceX.",
    zh: "大规模实际生产事物的能力与执念——为可制造性而设计、压缩单位成本曲线、将工厂本身视为产品。在纯软件或金融公司中较低；对特斯拉和 SpaceX 而言是决定性轴。",
  },
  {
    en: "The visceral sense that time is the scarcest input and that delay is civilisational failure. Measured by how aggressive deadlines are, how quickly decisions are made, and whether 'we'll figure it out' is accepted as a plan. Potentially corrosive at sustained maximum.",
    zh: "对时间是最稀缺投入、拖延是文明失败的切身感受。以截止日期有多激进、决策速度有多快，以及「我们会想出办法的」是否被视为一个计划来衡量。持续保持最大值可能会有腐蚀性。",
  },
  {
    en: "The performance bar the organisation holds its people to, and the cultural intensity that results — from casual performance-managed environments to elite 'maniacal urgency' cultures demanding extreme hours and output. The book treats this as central; it is also the most contested.",
    zh: "组织对人员的绩效要求，以及由此产生的文化强度——从随性的绩效管理环境，到要求极端工时和产出的「狂热紧迫」精英文化。本书将此视为核心；这也是最具争议性的维度。",
  },
  {
    en: "Willingness to stake the company, personal capital, and public reputation on outcomes that have never been done before — from risk-minimising incumbents protecting market share to betting everything on reusable rockets before any customer existed.",
    zh: "愿意将公司、个人资本和公众声誉押注于从未有人完成的成果——从降低风险保护市场份额的在位者，到在任何客户存在之前就将一切押注于可重复使用的火箭。",
  },
  {
    en: "The scope of the mission in lives affected, time horizon, and civilisational weight — from local or niche to planetary to multi-planetary. A startup solving a city-level parking problem and a company trying to make humanity interplanetary occupy opposite poles.",
    zh: "使命在影响的生命数量、时间跨度和文明重量方面的范围——从地方性或小众，到地球级，再到多星球级。一家解决城市停车问题的初创公司和一家试图让人类成为多星球物种的公司占据两极。",
  },
];

// ─────────────────────────────────── presets ─────────────────────────────────

interface Preset {
  name: Bi;
  note: Bi;
  scores: [number, number, number, number, number, number, number, number];
  color: string;
  interpretive?: boolean;
}

/* Scores order:
   [Purpose/Mission, FirstPrinciples, EngineeringDepth, Manufacturing,
    ExtremeUrgency, TeamStandard, RiskAppetite, MissionScale] */
const PRESETS: Preset[] = [
  {
    name: { en: "The Book's Ideal", zh: "本书的理想" },
    note: {
      en: "The composed Musk OS as the book distils it: near-maximum on all eight axes working as an interlocking system. An interpretive synthesis, not a factual claim.",
      zh: "本书提炼出的完整马斯克操作系统：八个轴近乎最大值，作为联锁系统运转。这是一种诠释性综合，而非事实性断言。",
    },
    scores: [0.97, 0.93, 0.92, 0.91, 0.92, 0.88, 0.90, 0.96],
    color: "#ef3b2e", // mars-red — The Book's Ideal
    interpretive: true,
  },
  {
    name: { en: "Lean Software Startup", zh: "精益软件创业" },
    note: {
      en: "High urgency and risk appetite; low manufacturing and mission scale. The classic YC-era pivot machine — fast, asset-light, but bounded in civilisational scope.",
      zh: "高紧迫感和风险偏好；低制造能力和使命尺度。典型的 YC 时代转型机器——快速、轻资产，但文明范围有限。",
    },
    scores: [0.52, 0.58, 0.44, 0.12, 0.80, 0.62, 0.76, 0.30],
    color: "#5b8def", // iris steel-blue
    interpretive: true,
  },
  {
    name: { en: "Finance-Led Firm", zh: "金融主导的公司" },
    note: {
      en: "Optimises returns, not things. Low engineering depth and near-zero manufacturing; moderate risk (managed, not embraced). Analytical rigour substitutes for first-principles physics.",
      zh: "优化回报，而非产品。低工程深度，近乎零的制造能力；适度的风险（被管理，而非被接受）。分析严谨性取代了第一性原理的物理直觉。",
    },
    scores: [0.30, 0.40, 0.28, 0.08, 0.42, 0.50, 0.44, 0.35],
    color: "#d9a441", // gold amber
    interpretive: true,
  },
  {
    name: { en: "Big-Tech Incumbent", zh: "大科技在位者" },
    note: {
      en: "High engineering depth — these firms employ world-class engineers. But low urgency and muted risk appetite: the franchise must be protected, not bet.",
      zh: "高工程深度——这些公司拥有世界级工程师。但紧迫感低，风险偏好被压低：特许经营权需要被保护，而非被押注。",
    },
    scores: [0.48, 0.60, 0.82, 0.35, 0.36, 0.65, 0.32, 0.52],
    color: "#9aa0b4", // steel silver
    interpretive: true,
  },
  {
    name: { en: "Sustainable / Humane Builder", zh: "可持续而人道的建造者" },
    note: {
      en: "High purpose and engineering depth, but deliberately moderate team intensity and urgency. A counterpoint: does civilisational ambition require maximum human cost? The book's question, not its answer.",
      zh: "高度的目标导向和工程深度，但有意保持适度的团队强度和紧迫感。一种对立观点：文明级雄心一定需要最大的人力代价吗？这是本书提出的问题，而非答案。",
    },
    scores: [0.88, 0.80, 0.78, 0.60, 0.52, 0.48, 0.62, 0.82],
    color: "#f97316", // plasm ember
    interpretive: true,
  },
];

// ─────────────────────────────── geometry ────────────────────────────────────

const SIZE = 460;
const C = SIZE / 2;
const R = SIZE * 0.36;
const N = AXES.length;

function pt(i: number, frac: number): [number, number] {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
  return [C + Math.cos(a) * R * frac, C + Math.sin(a) * R * frac];
}

function polyPoints(scores: readonly number[]): string {
  return scores.map((s, i) => pt(i, s).join(",")).join(" ");
}

// ─────────────────────────────── component ───────────────────────────────────

export default function MuskOSRadar() {
  const { lang } = useLang();

  // primary selected preset (always shown) — default: The Book's Ideal
  const [primary, setPrimary] = useState<number>(0);
  // optional compare overlay (null = off)
  const [compare, setCompare] = useState<number | null>(null);
  // hovered axis for tooltip
  const [axis, setAxis] = useState<number | null>(null);
  // hover on a preset button to dim others
  const [hover, setHover] = useState<number | null>(null);

  const primaryPreset = PRESETS[primary];
  const comparePreset = compare !== null ? PRESETS[compare] : null;

  function handlePresetClick(idx: number) {
    if (idx === primary) return;
    if (compare === null) {
      setPrimary(idx);
    } else {
      if (idx === compare) {
        setCompare(null);
      } else {
        setPrimary(idx);
      }
    }
  }

  function handleCompareToggle(idx: number) {
    if (idx === primary) return;
    setCompare((c) => (c === idx ? null : idx));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      {/* ─── Radar SVG ─── */}
      <div className="relative mx-auto w-full max-w-[540px]">
        <svg viewBox={`-128 -52 ${SIZE + 256} ${SIZE + 104}`} className="w-full">
          {/* grid rings */}
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <polygon
              key={f}
              points={AXES.map((_, i) => pt(i, f).join(",")).join(" ")}
              fill="none"
              stroke="rgba(239,59,46,0.08)"
              strokeWidth={1}
            />
          ))}

          {/* ring labels (25 … 100) at top axis */}
          {[0.25, 0.5, 0.75, 1].map((f) => {
            const [lx, ly] = pt(0, f);
            return (
              <text
                key={f}
                x={lx + 5}
                y={ly}
                fontSize={8}
                dominantBaseline="middle"
                fill="rgba(154,160,180,0.5)"
                style={{ fontFamily: "JetBrains Mono, monospace" }}
              >
                {(f * 100).toFixed(0)}
              </text>
            );
          })}

          {/* axis spokes */}
          {AXES.map((_, i) => {
            const [x, y] = pt(i, 1);
            return (
              <g key={i}>
                <line
                  x1={C}
                  y1={C}
                  x2={x}
                  y2={y}
                  stroke="rgba(239,59,46,0.10)"
                  strokeWidth={1}
                />
                {/* invisible hit target */}
                <circle
                  cx={x}
                  cy={y}
                  r={16}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setAxis(i)}
                  onMouseLeave={() => setAxis(null)}
                />
              </g>
            );
          })}

          {/* compare polygon (drawn below primary so primary is on top) */}
          {comparePreset && (
            <g style={{ transition: "opacity 0.25s" }}>
              <polygon
                points={polyPoints(comparePreset.scores)}
                fill={comparePreset.color}
                fillOpacity={0.07}
                stroke={comparePreset.color}
                strokeWidth={1.6}
                strokeDasharray="5 3"
                strokeLinejoin="round"
                style={{ transition: "points 0.45s cubic-bezier(0.4,0,0.2,1)" }}
              />
              {comparePreset.scores.map((s, i) => {
                const [x, y] = pt(i, s);
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={2.2}
                    fill={comparePreset.color}
                    opacity={0.7}
                  />
                );
              })}
            </g>
          )}

          {/* primary polygon */}
          <g>
            <polygon
              points={polyPoints(primaryPreset.scores)}
              fill={primaryPreset.color}
              fillOpacity={0.11}
              stroke={primaryPreset.color}
              strokeWidth={2.2}
              strokeLinejoin="round"
              style={{
                filter: `drop-shadow(0 0 9px ${primaryPreset.color}88)`,
                transition: "points 0.45s cubic-bezier(0.4,0,0.2,1)",
              }}
            />
            {primaryPreset.scores.map((s, i) => {
              const [x, y] = pt(i, s);
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={3}
                  fill={primaryPreset.color}
                  style={{ filter: `drop-shadow(0 0 4px ${primaryPreset.color})` }}
                />
              );
            })}
          </g>

          {/* axis labels */}
          {AXES.map((ax, i) => {
            const [x, y] = pt(i, 1.19);
            const anchor: "middle" | "start" | "end" =
              Math.abs(x - C) < 40 ? "middle" : x > C ? "start" : "end";
            const lines = ax[lang].split("\n");
            return (
              <text
                key={i}
                textAnchor={anchor}
                dominantBaseline="middle"
                fontSize={lang === "zh" ? 12 : 10.5}
                className={`${
                  axis === i ? "fill-flux-400" : "fill-[#767ba2]"
                } ${lang === "zh" ? "zh" : "font-mono"}`}
                style={{
                  letterSpacing: lang === "zh" ? "0.02em" : "0.04em",
                  cursor: "pointer",
                  textTransform: lang === "zh" ? "none" : "uppercase",
                  transition: "fill 0.15s",
                }}
                onMouseEnter={() => setAxis(i)}
                onMouseLeave={() => setAxis(null)}
              >
                {lines.map((line, li) => (
                  <tspan
                    key={li}
                    x={x}
                    dy={li === 0 ? (lines.length > 1 ? "-0.55em" : "0") : "1.25em"}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            );
          })}

          {/* centre dot */}
          <circle cx={C} cy={C} r={3} fill="rgba(239,59,46,0.30)" />
        </svg>
      </div>

      {/* ─── Controls panel ─── */}
      <div>
        <div className="label-mono">
          {lang === "zh"
            ? "马斯克操作系统 · 建造者原型对比"
            : "musk operating system · builder archetypes"}
        </div>

        <div className="mt-4 space-y-2">
          {PRESETS.map((p, pi) => {
            const isPrimary = pi === primary;
            const isCompare = pi === compare;
            const dimmed =
              hover !== null && hover !== pi && !isPrimary && !isCompare;

            return (
              <div
                key={pi}
                className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-all ${
                  isPrimary
                    ? "border-ink-100/25 bg-void-800/80"
                    : isCompare
                    ? "border-ink-100/15 bg-void-900/60"
                    : "border-ink-100/6 bg-void-950/40"
                } ${dimmed ? "opacity-35" : "opacity-100"}`}
                style={{ transition: "opacity 0.2s, border-color 0.2s" }}
                onMouseEnter={() => setHover(pi)}
                onMouseLeave={() => setHover(null)}
              >
                {/* colour swatch + click-to-set-primary */}
                <button
                  onClick={() => handlePresetClick(pi)}
                  className="flex min-w-0 flex-1 items-start gap-3"
                  aria-pressed={isPrimary}
                >
                  <span
                    className="mt-1 h-3 w-3 flex-none rounded-sm"
                    style={{
                      background: p.color,
                      boxShadow: isPrimary
                        ? `0 0 12px ${p.color}`
                        : isCompare
                        ? `0 0 7px ${p.color}88`
                        : "none",
                    }}
                  />
                  <span className="min-w-0">
                    <span className="display block text-sm text-ink-100">
                      <T v={p.name} />
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-ink-500">
                      <T v={p.note} />
                    </span>
                  </span>
                </button>

                {/* compare toggle button */}
                {!isPrimary && (
                  <button
                    onClick={() => handleCompareToggle(pi)}
                    title={
                      isCompare
                        ? lang === "zh"
                          ? "移除对比"
                          : "Remove overlay"
                        : lang === "zh"
                        ? "添加对比"
                        : "Overlay"
                    }
                    className={`mt-0.5 flex-none rounded border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider transition ${
                      isCompare
                        ? "border-iris-500/50 bg-iris-500/15 text-iris-400"
                        : "border-ink-100/10 text-ink-500 hover:border-iris-500/40 hover:text-iris-400"
                    }`}
                  >
                    {isCompare
                      ? lang === "zh"
                        ? "取消"
                        : "×"
                      : lang === "zh"
                      ? "对比"
                      : "vs"}
                  </button>
                )}

                {isPrimary && (
                  <span className="mt-0.5 flex-none rounded border border-flux-500/40 bg-flux-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-flux-400">
                    {lang === "zh" ? "选中" : "active"}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* ─── axis detail card ─── */}
        <div
          key={axis ?? -1}
          className="mt-6 min-h-[96px] rounded-xl border border-flux-500/20 bg-void-900/60 p-4 lang-fade"
        >
          {axis === null ? (
            <p className="text-sm leading-relaxed text-ink-400">
              <T
                v={{
                  en: "Hover an axis to read what it measures. Click an archetype to morph the polygon; use the vs button to overlay a second archetype for comparison.",
                  zh: "悬停某个轴以阅读它度量什么。点击某个原型，多边形将变形；使用「对比」按钮叠加另一个原型进行比较。",
                }}
              />
            </p>
          ) : (
            <>
              <div className="display text-base flux-glow">
                <T v={AXES[axis]} />
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-300">
                <T v={AXIS_NOTES[axis]} />
              </p>
            </>
          )}
        </div>

        {/* ─── compare legend strip (visible when comparing) ─── */}
        {comparePreset && (
          <div
            className="mt-3 flex items-center gap-4 rounded-lg border border-ink-100/8 bg-void-900/40 px-4 py-2.5"
            style={{ transition: "opacity 0.3s" }}
          >
            <span className="flex items-center gap-2 text-xs text-ink-400">
              <span
                className="inline-block h-2.5 w-5 rounded-sm"
                style={{
                  background: primaryPreset.color,
                  boxShadow: `0 0 8px ${primaryPreset.color}`,
                }}
              />
              <T v={primaryPreset.name} />
            </span>
            <span className="text-xs text-ink-500/40">vs</span>
            <span className="flex items-center gap-2 text-xs text-ink-400">
              <span
                className="inline-block h-2.5 w-5 rounded-sm opacity-70"
                style={{
                  background: comparePreset.color,
                  border: `1px dashed ${comparePreset.color}`,
                }}
              />
              <T v={comparePreset.name} />
            </span>
          </div>
        )}

        {/* ─── interpretive note ─── */}
        <p className="mt-4 text-[10px] leading-relaxed text-ink-500/70 border-t border-ink-100/5 pt-3">
          <T
            v={{
              en: "Scores are an interpretive analytical lens — a way of reading the book's argument spatially. They are not the book's explicit claims, nor verified measurements.",
              zh: "分数是一种诠释性分析视角——一种从空间上阅读本书论点的方式。它们既非本书的明确主张，也非经过验证的量化数据。",
            }}
          />
        </p>
      </div>
    </div>
  );
}
