"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLang } from "./lang";

/* ─────────────────────────────────────────────────────────────────────────────
   PALETTE  (matches globals.css vars; explicit hex for canvas)
───────────────────────────────────────────────────────────────────────────── */
const C = {
  void950: "#08080a",
  void900: "#0d0d11",
  void800: "#14141a",
  void700: "#1d1d26",
  flux500: "#ef3b2e",   // first-principles path
  flux400: "#ff6f5e",
  iris500: "#5b8def",   // analogy / market
  iris400: "#93b4ff",
  gold500: "#d9a441",   // materials floor / value
  gold400: "#f0c46a",
  plasm500: "#f97316",  // caveats
  plasm400: "#fdaa5e",
  steel500: "#9aa0b4",
  steel400: "#c2c6d4",
  ink50:   "#f6f6f8",
  ink300:  "#adadbe",
  ink500:  "#71717f",
};

/* ─────────────────────────────────────────────────────────────────────────────
   BATTERY MATERIALS DATA
   Illustrative commodity floor costs — clearly labelled as such.
   Source: illustrative figures for teaching purposes only.
───────────────────────────────────────────────────────────────────────────── */
interface Material {
  id: string;
  label: { en: string; zh: string };
  kgPerKwh: number;       // kg of this material per kWh of battery capacity
  usdPerKg: number;       // illustrative commodity price $/kg
  color: string;
}

const MATERIALS: Material[] = [
  { id: "lithium",    label: { en: "Lithium carbonate", zh: "碳酸锂"     }, kgPerKwh: 0.75, usdPerKg: 22,  color: C.gold400 },
  { id: "nickel",     label: { en: "Nickel",            zh: "镍"         }, kgPerKwh: 0.60, usdPerKg: 14,  color: C.steel400 },
  { id: "cobalt",     label: { en: "Cobalt",            zh: "钴"         }, kgPerKwh: 0.10, usdPerKg: 30,  color: C.iris400 },
  { id: "manganese",  label: { en: "Manganese",         zh: "锰"         }, kgPerKwh: 0.35, usdPerKg: 3,   color: "#a78bfa" },
  { id: "aluminium",  label: { en: "Aluminium",         zh: "铝"         }, kgPerKwh: 0.30, usdPerKg: 2.5, color: C.steel500 },
  { id: "carbon",     label: { en: "Graphite (anode)",  zh: "石墨（负极）" }, kgPerKwh: 0.55, usdPerKg: 5,   color: "#6b7280" },
  { id: "polymers",   label: { en: "Polymer separators",zh: "聚合物隔膜" }, kgPerKwh: 0.08, usdPerKg: 8,   color: C.plasm400 },
  { id: "electrolyte",label: { en: "Electrolyte salts", zh: "电解质盐"   }, kgPerKwh: 0.20, usdPerKg: 12,  color: C.flux400 },
];

// compute cost contribution per kWh
function materialCost(m: Material) {
  return m.kgPerKwh * m.usdPerKg;
}

const TOTAL_MATERIALS_FLOOR = MATERIALS.reduce((s, m) => s + materialCost(m), 0); // ~$60/kWh illustrative
const ANALOGY_PRICE = 600; // "market wisdom" anchor circa 2011-era analogy thinking, $/kWh

/* ─────────────────────────────────────────────────────────────────────────────
   BATTERY TEARDOWN CANVAS
   Animated stacked bar builds up material layers → reveals the floor price.
───────────────────────────────────────────────────────────────────────────── */
interface TeardownCanvasProps {
  revealed: boolean;
  hoveredId: string | null;
  lang: "en" | "zh";
}

function TeardownCanvas({ revealed, hoveredId, lang }: TeardownCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0); // 0→1 animation progress
  const rafRef = useRef(0);
  const lastTsRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(dpr, dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = (ts: number) => {
      if (!lastTsRef.current) lastTsRef.current = ts;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.05);
      lastTsRef.current = ts;

      const target = revealed ? 1 : 0;
      const speed = 1.6;
      progressRef.current += (target - progressRef.current) * Math.min(speed * dt, 1);

      const ctx = canvas.getContext("2d");
      if (!ctx) { rafRef.current = requestAnimationFrame(loop); return; }

      const rect = canvas.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.void900;
      ctx.fillRect(0, 0, W, H);

      const prog = progressRef.current;
      const BAR_X = 18;
      const BAR_W = Math.min(W * 0.38, 140);
      const BAR_TOP = 28;
      const BAR_BOTTOM = H - 50;
      const BAR_H_TOTAL = BAR_BOTTOM - BAR_TOP;

      // ── Analogy bar (always shown, full height) ──────────────────────────
      const analogyBarH = BAR_H_TOTAL;
      const analogyGrad = ctx.createLinearGradient(BAR_X, BAR_TOP, BAR_X, BAR_BOTTOM);
      analogyGrad.addColorStop(0, `${C.iris400}44`);
      analogyGrad.addColorStop(1, `${C.iris500}99`);

      ctx.save();
      ctx.fillStyle = analogyGrad;
      ctx.strokeStyle = `${C.iris400}88`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(BAR_X, BAR_TOP, BAR_W, analogyBarH, 4);
      else ctx.rect(BAR_X, BAR_TOP, BAR_W, analogyBarH);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Analogy label (top)
      ctx.save();
      ctx.font = `bold 9px 'JetBrains Mono', monospace`;
      ctx.fillStyle = C.iris400;
      ctx.textAlign = "center";
      ctx.shadowColor = C.iris500;
      ctx.shadowBlur = 6;
      ctx.fillText(`$${ANALOGY_PRICE}/kWh`, BAR_X + BAR_W / 2, BAR_TOP - 8);
      ctx.shadowBlur = 0;
      ctx.font = `7px 'JetBrains Mono', monospace`;
      ctx.fillStyle = `${C.iris400}80`;
      ctx.fillText(lang === "zh" ? "类比思维" : "BY ANALOGY", BAR_X + BAR_W / 2, BAR_TOP - 18);
      ctx.restore();

      // ── Materials stacked bar (right side, animated) ──────────────────────
      const MAT_X = BAR_X + BAR_W + 20;
      const MAT_W = Math.min(W * 0.38, 140);
      // Total pixel height proportional to analogy bar but scaled by fraction
      const matScaleFactor = TOTAL_MATERIALS_FLOOR / ANALOGY_PRICE; // ~0.1
      const MAT_FULL_H = BAR_H_TOTAL * matScaleFactor;

      // Build each material's pixel height
      const visibleH = MAT_FULL_H * prog;
      let runningCost = 0;
      let drawnH = 0;

      MATERIALS.forEach((m) => {
        const cost = materialCost(m);
        const segFraction = cost / TOTAL_MATERIALS_FLOOR;
        const segH = MAT_FULL_H * segFraction;
        const segDrawH = Math.min(segH, Math.max(0, visibleH - drawnH));
        if (segDrawH <= 0) { drawnH += segH; return; }

        const segY = BAR_BOTTOM - drawnH - segDrawH;
        const isHovered = m.id === hoveredId;

        ctx.save();
        ctx.fillStyle = isHovered ? m.color : `${m.color}99`;
        ctx.strokeStyle = isHovered ? m.color : `${m.color}55`;
        ctx.lineWidth = isHovered ? 1.5 : 0.8;
        if (isHovered) {
          ctx.shadowColor = m.color;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(MAT_X, segY, MAT_W, segDrawH, 2);
        else ctx.rect(MAT_X, segY, MAT_W, segDrawH);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        drawnH += segH;
        runningCost += cost;
      });

      // Mat bar label + value (shown when prog > 0.05)
      if (prog > 0.05) {
        const shownCost = (TOTAL_MATERIALS_FLOOR * prog).toFixed(0);
        ctx.save();
        ctx.font = `bold 9px 'JetBrains Mono', monospace`;
        ctx.fillStyle = C.gold400;
        ctx.textAlign = "center";
        ctx.shadowColor = C.gold500;
        ctx.shadowBlur = 8;
        ctx.fillText(`$${shownCost}/kWh`, MAT_X + MAT_W / 2, BAR_BOTTOM - drawnH * prog - 8);
        ctx.shadowBlur = 0;
        if (prog > 0.6) {
          ctx.font = `7px 'JetBrains Mono', monospace`;
          ctx.fillStyle = `${C.gold400}80`;
          ctx.fillText(lang === "zh" ? "材料底价" : "MATERIALS FLOOR", MAT_X + MAT_W / 2, BAR_BOTTOM - drawnH * prog - 18);
        }
        ctx.restore();
      }

      // ── Gap arrow + annotation ────────────────────────────────────────────
      if (prog > 0.75) {
        const gapAlpha = (prog - 0.75) / 0.25;
        const arrowX = BAR_X + BAR_W + 10 + MAT_W / 2 + 10;
        const arrowTop = BAR_BOTTOM - MAT_FULL_H + 2;
        const arrowBot = BAR_BOTTOM - 4;

        ctx.save();
        ctx.globalAlpha = gapAlpha;
        // bracket lines
        ctx.strokeStyle = C.gold500;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(BAR_X + BAR_W + 2, arrowTop);
        ctx.lineTo(arrowX - 4, arrowTop);
        ctx.moveTo(arrowX - 4, arrowTop);
        ctx.lineTo(arrowX - 4, arrowBot);
        ctx.moveTo(BAR_X + BAR_W + 2, arrowBot);
        ctx.lineTo(arrowX - 4, arrowBot);
        ctx.stroke();
        ctx.setLineDash([]);
        // arrowheads
        ctx.fillStyle = C.gold500;
        ctx.beginPath();
        ctx.moveTo(arrowX - 4 - 3, arrowTop + 6);
        ctx.lineTo(arrowX - 4 + 3, arrowTop + 6);
        ctx.lineTo(arrowX - 4, arrowTop);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(arrowX - 4 - 3, arrowBot - 6);
        ctx.lineTo(arrowX - 4 + 3, arrowBot - 6);
        ctx.lineTo(arrowX - 4, arrowBot);
        ctx.fill();

        // "GAP ×N×" label in the gap region
        const gapMid = (arrowTop + arrowBot) / 2;
        const multiplier = (ANALOGY_PRICE / TOTAL_MATERIALS_FLOOR).toFixed(0);
        ctx.font = `bold 9px 'JetBrains Mono', monospace`;
        ctx.textAlign = "center";
        ctx.fillStyle = C.gold400;
        ctx.shadowColor = C.gold500;
        ctx.shadowBlur = 8;
        ctx.fillText(`×${multiplier}`, arrowX - 4, gapMid - 4);
        ctx.shadowBlur = 0;
        ctx.font = `7px 'JetBrains Mono', monospace`;
        ctx.fillStyle = `${C.gold400}90`;
        ctx.fillText(lang === "zh" ? "差距" : "GAP", arrowX - 4, gapMid + 10);
        ctx.restore();
      }

      // ── Axis labels at bottom ─────────────────────────────────────────────
      ctx.save();
      ctx.font = `7px 'JetBrains Mono', monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = `${C.ink500}90`;
      ctx.fillText(lang === "zh" ? "类比路径" : "ANALOGY", BAR_X + BAR_W / 2, H - 8);
      ctx.fillText(lang === "zh" ? "第一原理" : "1st PRINCIPLES", MAT_X + MAT_W / 2, H - 8);
      ctx.restore();

      // ── Baseline label ────────────────────────────────────────────────────
      ctx.save();
      ctx.strokeStyle = `${C.steel500}30`;
      ctx.lineWidth = 0.5;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.moveTo(BAR_X, BAR_BOTTOM);
      ctx.lineTo(MAT_X + MAT_W, BAR_BOTTOM);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `6.5px 'JetBrains Mono', monospace`;
      ctx.fillStyle = `${C.steel500}60`;
      ctx.textAlign = "left";
      ctx.fillText("$/kWh", BAR_X, BAR_BOTTOM + 12);
      ctx.restore();

      void runningCost;
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [revealed, hoveredId, lang]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      aria-label={
        lang === "zh"
          ? "电池包成本拆解图：类比价格 vs 材料底价"
          : "Battery pack cost teardown: analogy price vs materials floor"
      }
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MATERIALS LEGEND  — interactive; hover highlights canvas segment
───────────────────────────────────────────────────────────────────────────── */
interface MaterialsLegendProps {
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  lang: "en" | "zh";
}

function MaterialsLegend({ hoveredId, onHover, lang }: MaterialsLegendProps) {
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;
  const total = TOTAL_MATERIALS_FLOOR;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="label-mono text-[0.58rem] mb-1" style={{ color: C.gold500 }}>
        {L("MATERIALS BREAKDOWN · illustrative figures", "材料成本拆分 · 仅供示意")}
      </div>
      {MATERIALS.map((m) => {
        const cost = materialCost(m);
        const pct = (cost / total) * 100;
        const isHov = m.id === hoveredId;
        return (
          <div
            key={m.id}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 cursor-default transition-all duration-150"
            style={{
              background: isHov ? `${m.color}18` : "transparent",
              border: `1px solid ${isHov ? `${m.color}44` : "transparent"}`,
            }}
            onMouseEnter={() => onHover(m.id)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(m.id)}
            onBlur={() => onHover(null)}
            tabIndex={0}
            aria-label={`${m.label[lang]}: $${cost.toFixed(1)}/kWh`}
          >
            {/* swatch */}
            <div
              className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
              style={{
                background: m.color,
                boxShadow: isHov ? `0 0 8px ${m.color}99` : "none",
              }}
            />
            {/* label */}
            <span
              className={`flex-1 text-[0.7rem] leading-none ${lang === "zh" ? "zh" : ""}`}
              style={{ color: isHov ? m.color : C.ink300 }}
            >
              {m.label[lang]}
            </span>
            {/* pct bar */}
            <div className="w-12 h-1 rounded-full overflow-hidden" style={{ background: `${m.color}1a` }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, background: m.color, opacity: isHov ? 1 : 0.55 }}
              />
            </div>
            {/* cost value */}
            <span
              className="font-mono text-[0.65rem] w-16 text-right flex-shrink-0"
              style={{ color: isHov ? m.color : C.steel500 }}
            >
              ${cost.toFixed(1)}/kWh
            </span>
          </div>
        );
      })}
      {/* total row */}
      <div
        className="flex items-center justify-between px-2 py-2 rounded-lg mt-1"
        style={{ background: `${C.gold500}0f`, border: `1px solid ${C.gold500}25` }}
      >
        <span className={`label-mono text-[0.62rem] ${lang === "zh" ? "zh" : ""}`} style={{ color: C.gold400 }}>
          {L("FLOOR TOTAL", "底价合计")}
        </span>
        <span className="font-mono font-bold text-[0.82rem]" style={{ color: C.gold400 }}>
          ~${TOTAL_MATERIALS_FLOOR.toFixed(0)}/kWh
        </span>
      </div>
      <p
        className={`text-[0.63rem] leading-relaxed mt-0.5 ${lang === "zh" ? "zh" : ""}`}
        style={{ color: `${C.ink500}bb`, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
      >
        {L(
          "Figures are illustrative commodity estimates used for teaching. The actual floor ignores manufacturing, R&D cost amortisation, yield losses, thermal management, safety systems, and margin — see caveats below.",
          "数字为教学用途的示意性大宗商品估值。实际底价未计入制造、研发摊销、良率损失、热管理、安全系统及利润——详见下方注意事项。",
        )}
      </p>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   METHOD PANEL  — generalised 3-step first-principles method
───────────────────────────────────────────────────────────────────────────── */
function MethodPanel({ lang }: { lang: "en" | "zh" }) {
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const steps = [
    {
      num: "01",
      color: C.flux500,
      head: { en: "Assume you're wrong", zh: "假设你是错的" },
      body: {
        en: "Every inherited price, rule, or estimate is a compressed opinion — not a physical law. Begin by questioning it. The analogy path treats the present as destiny; the physics path treats it as a starting guess.",
        zh: "每一个继承来的价格、规则或估算，都是压缩了的意见——而非物理定律。从质疑它开始。类比路径将现状视为命运；物理路径将其视为初始猜测。",
      },
    },
    {
      num: "02",
      color: C.gold500,
      head: { en: "Decompose to what you're sure is true", zh: "分解至你确信的真实依据" },
      body: {
        en: "Strip away every layer of market convention, historical accident, and accumulated overhead until you reach bedrock — physical constants, commodity spot prices, material properties. These are the fixed points from which you rebuild.",
        zh: "剥去每一层市场惯例、历史偶然和累积开销，直到触及基础——物理常数、大宗商品现价、材料特性。这些是你重建的固定出发点。",
      },
    },
    {
      num: "03",
      color: C.iris500,
      head: { en: "Rebuild from the ground up", zh: "从零开始重建" },
      body: {
        en: "Recompose the cost (or design) from its constituent parts. The gap between your floor and the market price is the frontier: every dollar of that gap is either recoverable through engineering, or is genuinely necessary cost that the decomposition reveals for the first time.",
        zh: "从组成部分重新合成成本（或设计）。底价与市场价之间的差距就是突破口：这一差距中的每一美元，要么可以通过工程手段收回，要么是分解过程首次揭示的真实必要成本。",
      },
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      {steps.map((s) => (
        <div
          key={s.num}
          className="panel rounded-xl p-4 flex gap-4"
          style={{ borderColor: `${s.color}25`, boxShadow: `0 0 32px -16px ${s.color}40` }}
        >
          <div
            className="shrink-0 label-mono text-[0.68rem] w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${s.color}18`, color: s.color, border: `1px solid ${s.color}35` }}
          >
            {s.num}
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <div
              className={`display text-[0.86rem] font-bold leading-snug ${lang === "zh" ? "zh" : ""}`}
              style={{ color: s.color }}
            >
              {s.head[lang]}
            </div>
            <p
              className={`text-[0.75rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
            >
              {s.body[lang]}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PRICE COMPARISON SVG  — shows Analogy bar vs Materials floor
   A quick visual anchor before the interactive teardown.
───────────────────────────────────────────────────────────────────────────── */
function PriceComparisonSVG({ lang }: { lang: "en" | "zh" }) {
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;
  const W = 340;
  const H = 100;
  const maxBar = 80;

  const analogyH = maxBar;
  const floorH = maxBar * (TOTAL_MATERIALS_FLOOR / ANALOGY_PRICE);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
      <defs>
        <linearGradient id="fp-iris-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.iris400} stopOpacity="0.55" />
          <stop offset="100%" stopColor={C.iris500} stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="fp-gold-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.gold400} stopOpacity="0.75" />
          <stop offset="100%" stopColor={C.gold500} stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Analogy bar */}
      <rect x={30} y={H - 14 - analogyH} width={60} height={analogyH} rx={4}
        fill="url(#fp-iris-grad)" stroke={C.iris400} strokeWidth="0.8" strokeOpacity="0.6" />
      <text x={60} y={H - 14 - analogyH - 6} textAnchor="middle"
        fill={C.iris400} fontSize="8" fontFamily="JetBrains Mono, monospace" fontWeight="bold">
        ${ANALOGY_PRICE}
      </text>
      <text x={60} y={H - 4} textAnchor="middle"
        fill={`${C.iris400}80`} fontSize="6.5" fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.08em">
        {L("ANALOGY", "类比")}
      </text>

      {/* Floor bar */}
      <rect x={120} y={H - 14 - floorH} width={60} height={floorH} rx={4}
        fill="url(#fp-gold-grad)" stroke={C.gold400} strokeWidth="0.8" strokeOpacity="0.8" />
      <text x={150} y={H - 14 - floorH - 6} textAnchor="middle"
        fill={C.gold400} fontSize="8" fontFamily="JetBrains Mono, monospace" fontWeight="bold">
        ~${TOTAL_MATERIALS_FLOOR.toFixed(0)}
      </text>
      <text x={150} y={H - 4} textAnchor="middle"
        fill={`${C.gold400}80`} fontSize="6.5" fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.08em">
        {L("FLOOR", "底价")}
      </text>

      {/* gap bracket */}
      <line x1={100} y1={H - 14 - analogyH} x2={100} y2={H - 14 - floorH}
        stroke={C.gold500} strokeWidth="0.8" strokeDasharray="3 4" />
      <text x={105} y={(H - 14 - analogyH + H - 14 - floorH) / 2 + 3}
        fill={C.gold400} fontSize="7.5" fontFamily="JetBrains Mono, monospace" fontWeight="bold">
        {`×${(ANALOGY_PRICE / TOTAL_MATERIALS_FLOOR).toFixed(0)}`}
      </text>
      <text x={105} y={(H - 14 - analogyH + H - 14 - floorH) / 2 + 13}
        fill={`${C.gold400}70`} fontSize="6" fontFamily="JetBrains Mono, monospace">
        {L("gap", "差距")}
      </text>

      {/* editorial note */}
      <text x={200} y={H * 0.38} fill={`${C.ink500}80`} fontSize="6.5"
        fontFamily="JetBrains Mono, monospace" letterSpacing="0.05em">
        {L("Illustrative figures —", "示意数字——")}
      </text>
      <text x={200} y={H * 0.38 + 10} fill={`${C.ink500}80`} fontSize="6.5"
        fontFamily="JetBrains Mono, monospace" letterSpacing="0.05em">
        {L("not sourced specs.", "非原始规格数据。")}
      </text>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   CAVEATS PANEL
───────────────────────────────────────────────────────────────────────────── */
function CaveatsPanel({ lang }: { lang: "en" | "zh" }) {
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  const caveats = [
    {
      icon: "◈",
      color: C.plasm500,
      head: { en: "The floor ignores real costs", zh: "底价忽略了真实成本" },
      body: {
        en: "The materials commodity floor is a physical lower-bound, not a production cost. Manufacturing, tooling, yield losses, thermal-management systems, safety certification, R&D amortisation, and margin all sit above it. Decomposing to the floor tells you where the frontier is — not what a finished product must cost.",
        zh: "材料大宗商品底价是物理下限，并非生产成本。制造、工装、良率损失、热管理系统、安全认证、研发摊销及利润均在其之上。分解到底价告诉你前沿在哪里——而非成品的必要成本。",
      },
    },
    {
      icon: "◉",
      color: C.steel400,
      head: { en: "Works cleanest where physics dominates", zh: "在物理主导的领域效果最清晰" },
      body: {
        en: "First-principles cost decomposition is sharpest when a product is well-described by atomic physics and commodity chemistry. It is less clean for software, services, or markets driven by coordination, trust, or brand — where the 'true floor' is genuinely unclear. Musk applies this method to rockets and batteries; its scope in human and institutional systems is more limited.",
        zh: "当产品可由原子物理和大宗商品化学充分描述时，第一原理成本分解最为精确。对于软件、服务或由协调、信任或品牌驱动的市场，其效果则不那么清晰——因为那里的「真实底价」本就难以确定。马斯克将此方法用于火箭和电池；而在人类和制度系统中，其适用范围更为有限。",
      },
    },
    {
      icon: "◇",
      color: C.iris400,
      head: { en: "The analogy path is not stupid", zh: "类比路径并非没有道理" },
      body: {
        en: "Reasoning by analogy uses real-world information and is often the fastest, lowest-risk heuristic. Its failure mode is mistaking contingent convention for physical law — treating the present cost structure as permanent. The correction is not to discard analogy, but to know when you've crossed from 'informed prior' into 'unchallenged assumption'.",
        zh: "类比推理利用的是真实世界的信息，通常是最快、风险最低的启发式方法。它的失效模式是将偶然的惯例误认为物理定律——将当前成本结构视为永恒。纠正方法不是抛弃类比，而是要知道何时已从「知情先验」越过了「未受质疑的假设」。",
      },
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      {caveats.map((c, i) => (
        <div
          key={i}
          className="panel rounded-xl p-4 flex gap-3"
          style={{ borderColor: `${c.color}22`, boxShadow: `0 0 28px -16px ${c.color}35` }}
        >
          <div
            className="shrink-0 text-sm w-7 h-7 flex items-center justify-center rounded-lg"
            style={{ color: c.color, background: `${c.color}15`, border: `1px solid ${c.color}28` }}
          >
            {c.icon}
          </div>
          <div className="flex flex-col gap-1">
            <div
              className={`display text-[0.82rem] font-bold ${lang === "zh" ? "zh" : ""}`}
              style={{ color: c.color }}
            >
              {c.head[lang]}
            </div>
            <p
              className={`text-[0.74rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
            >
              {c.body[lang]}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────────────────────── */
export default function FirstPrinciplesLab() {
  const { lang } = useLang();
  const L = useCallback((en: string, zh: string) => lang === "zh" ? zh : en, [lang]);

  // Whether teardown animation is triggered
  const [teardownRevealed, setTeardownRevealed] = useState(false);
  const [hoveredMaterial, setHoveredMaterial] = useState<string | null>(null);

  // Tab for Method vs Caveats mini-nav
  const [tab, setTab] = useState<"method" | "caveats">("method");

  return (
    <div className="w-full flex flex-col gap-10">

      {/* ── SECTION HEADER ───────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <div className="label-mono" style={{ color: C.flux500 }}>
          {L("Theme 02 · Think Like a Physicist", "主题02 · 像物理学家一样思考")}
        </div>
        <h2 className={`display text-3xl md:text-4xl leading-tight spark-text ${lang === "zh" ? "zh" : ""}`}>
          {L("The First Principles Lab", "第一原理实验室")}
        </h2>
        <p
          className={`text-sm max-w-2xl leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "In The Book of Elon, Musk's battery-pack example is the definitive illustration of first-principles reasoning. Two paths to the same question — What should a battery cost? — produce answers an order of magnitude apart. The difference is the method, not the data.",
            "在《埃隆之书》中，马斯克的电池包案例是第一原理思维的权威示范。同一个问题——电池应该花多少钱？——两条路径给出的答案相差一个数量级。区别在于方法，而非数据。",
          )}
        </p>
      </div>

      <div className="h-px rule-flux opacity-40 rounded-full" />

      {/* ── PART 1: THE TWO PATHS ────────────────────────────────────────── */}
      <div className="flex flex-col gap-5">
        <div className="label-mono" style={{ color: C.iris500 }}>
          {L("Part 1 · Two Ways of Asking the Same Question", "第一部分 · 同一问题的两种问法")}
        </div>

        {/* Two-path comparison cards */}
        <div className="grid sm:grid-cols-2 gap-4">

          {/* Analogy path */}
          <div
            className="panel rounded-2xl p-5 flex flex-col gap-3"
            style={{ borderColor: `${C.iris500}30`, boxShadow: `0 0 40px -18px ${C.iris500}55` }}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: C.iris400, boxShadow: `0 0 8px ${C.iris500}` }}
              />
              <div className="label-mono text-[0.6rem]" style={{ color: C.iris400 }}>
                {L("PATH A — BY ANALOGY", "路径A——类比思维")}
              </div>
            </div>
            <div
              className={`display text-xl font-bold leading-snug ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.iris400 }}
            >
              {L('"Batteries have always cost $600/kWh."', '"电池一直以来都要600美元/kWh。"')}
            </div>
            <p
              className={`text-[0.78rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
            >
              {L(
                "The conventional argument, circa 2011, ran as follows: pack prices have historically been high; the supply chain is complex; battery packs for EVs will therefore remain expensive. This is a perfectly reasonable inference from observed history. Its hidden assumption: that existing prices reflect a floor, not a convention.",
                "约2011年的传统论点如下：历史上电池包价格一直很高；供应链复杂；因此电动车电池包将持续昂贵。这是从历史观察中得出的完全合理的推断。其隐藏假设：现有价格反映的是底线，而非惯例。",
              )}
            </p>
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg"
              style={{ background: `${C.iris500}0d`, border: `1px solid ${C.iris500}20` }}
            >
              <span className="font-mono text-[0.65rem]" style={{ color: `${C.iris400}80` }}>
                {L("ANCHOR PRICE", "锚定价格")}
              </span>
              <span className="font-mono font-bold text-base ml-auto" style={{ color: C.iris400 }}>
                ~${ANALOGY_PRICE}/kWh
              </span>
            </div>
          </div>

          {/* First principles path */}
          <div
            className="panel rounded-2xl p-5 flex flex-col gap-3"
            style={{ borderColor: `${C.flux500}30`, boxShadow: `0 0 40px -18px ${C.flux500}55` }}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: C.flux400, boxShadow: `0 0 8px ${C.flux500}` }}
              />
              <div className="label-mono text-[0.6rem]" style={{ color: C.flux400 }}>
                {L("PATH B — FIRST PRINCIPLES", "路径B——第一原理")}
              </div>
            </div>
            <div
              className={`display text-xl font-bold leading-snug ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.flux400 }}
            >
              {L('"What are batteries made of? What do those cost on the spot market?"', '"电池由什么组成？这些材料在现货市场的价格是多少？"')}
            </div>
            <p
              className={`text-[0.78rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
            >
              {L(
                "Attributed to Musk's reasoning at Tesla and SpaceX, paraphrased from The Book of Elon: instead of accepting the market price as given, decompose the product to its physical constituents — lithium, nickel, cobalt, aluminium, carbon, polymer separators, electrolyte salts — and price each at commodity rates. The sum reveals a materials floor far below the prevailing pack price.",
                "源自马斯克在特斯拉和SpaceX的推理方式，改写自《埃隆之书》：不是接受市场价格作为既定事实，而是将产品分解为其物理组成部分——锂、镍、钴、铝、碳、聚合物隔膜、电解质盐——并以大宗商品价格为每项定价。总和揭示了远低于现行电池包价格的材料底价。",
              )}
            </p>
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg"
              style={{ background: `${C.gold500}0d`, border: `1px solid ${C.gold500}25` }}
            >
              <span className="font-mono text-[0.65rem]" style={{ color: `${C.gold400}80` }}>
                {L("MATERIALS FLOOR", "材料底价")}
              </span>
              <span className="font-mono font-bold text-base ml-auto" style={{ color: C.gold400 }}>
                ~${TOTAL_MATERIALS_FLOOR.toFixed(0)}/kWh
              </span>
            </div>
          </div>
        </div>

        {/* Quick SVG anchor */}
        <div
          className="rounded-xl overflow-hidden border"
          style={{
            background: C.void900,
            borderColor: `${C.gold500}18`,
          }}
        >
          <div className="px-4 pt-4 pb-2">
            <PriceComparisonSVG lang={lang} />
          </div>
          <div
            className={`px-4 pb-3 text-[0.68rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
            style={{ color: `${C.ink500}99`, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
          >
            {L(
              "The analogy price (~$600/kWh) and the materials commodity floor (~$60/kWh) are illustrative teaching figures drawn from the book's example, not sourced specifications. The actual ratio the book references is roughly 10×.",
              "类比价格（约$600/kWh）和材料大宗商品底价（约$60/kWh）是书中案例的示意教学数字，并非原始规格数据。书中援引的实际比率约为10倍。",
            )}
          </div>
        </div>
      </div>

      <div className="h-px rule-flux opacity-25 rounded-full" />

      {/* ── PART 2: INTERACTIVE TEARDOWN ─────────────────────────────────── */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <div className="label-mono mb-1" style={{ color: C.gold500 }}>
              {L("Part 2 · The Battery Teardown", "第二部分 · 电池包拆解")}
            </div>
            <h3 className={`display text-xl font-bold ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink50 }}>
              {L("Build the floor from materials up", "从材料向上构建底价")}
            </h3>
          </div>
          <button
            onClick={() => setTeardownRevealed(r => !r)}
            className="self-start sm:self-auto px-4 py-2 rounded-full font-mono text-[0.7rem] border transition-all duration-200 hover:scale-[1.03]"
            style={{
              borderColor: teardownRevealed ? `${C.gold500}70` : `${C.flux500}50`,
              color: teardownRevealed ? C.gold400 : C.flux400,
              background: teardownRevealed ? `${C.gold500}15` : `${C.flux500}12`,
              boxShadow: teardownRevealed ? `0 0 18px -6px ${C.gold500}55` : `0 0 14px -6px ${C.flux500}44`,
            }}
            aria-pressed={teardownRevealed}
          >
            {teardownRevealed
              ? L("▲ Collapse teardown", "▲ 收起拆解")
              : L("▼ Run the teardown", "▼ 展开拆解")}
          </button>
        </div>

        <p
          className={`text-sm leading-relaxed max-w-2xl ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "Hover or focus a material row to highlight its layer in the chart. Watch the materials stack build up to reveal the floor — and the gap it exposes beneath the analogy price.",
            "悬停或聚焦某一材料行，可在图表中高亮其对应层。观察材料堆叠逐渐累积，揭示底价——以及它在类比价格之下所暴露的差距。",
          )}
        </p>

        {/* Teardown: canvas left, legend right */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-5 items-start">

          {/* Canvas */}
          <div
            className="rounded-2xl overflow-hidden border"
            style={{
              background: C.void900,
              borderColor: teardownRevealed ? `${C.gold500}28` : `${C.iris500}1a`,
              boxShadow: teardownRevealed
                ? `0 0 60px -24px ${C.gold500}44`
                : `0 0 40px -20px ${C.iris500}30`,
              transition: "border-color 0.4s, box-shadow 0.4s",
            }}
          >
            <div style={{ height: 280 }}>
              <TeardownCanvas
                revealed={teardownRevealed}
                hoveredId={hoveredMaterial}
                lang={lang}
              />
            </div>
            {/* hint when not triggered */}
            {!teardownRevealed && (
              <div
                className={`px-4 py-2 text-center text-[0.65rem] font-mono pulse ${lang === "zh" ? "zh" : ""}`}
                style={{ color: `${C.flux400}70` }}
              >
                {L("← Run teardown to animate the stack", "← 展开拆解以启动动画")}
              </div>
            )}
          </div>

          {/* Materials legend */}
          <div
            className="panel rounded-2xl p-4"
            style={{ borderColor: `${C.gold500}18` }}
          >
            <MaterialsLegend
              hoveredId={hoveredMaterial}
              onHover={setHoveredMaterial}
              lang={lang}
            />
          </div>
        </div>
      </div>

      <div className="h-px rule-flux opacity-25 rounded-full" />

      {/* ── PART 3: METHOD + CAVEATS ─────────────────────────────────────── */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="label-mono" style={{ color: C.flux400 }}>
            {L("Part 3 · The General Method", "第三部分 · 通用方法论")}
          </div>
          {/* mini-tab */}
          <div className="flex gap-1">
            {(["method", "caveats"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-full font-mono text-[0.62rem] border transition-all ${lang === "zh" ? "zh" : ""}`}
                style={{
                  borderColor: tab === t
                    ? (t === "method" ? `${C.flux500}70` : `${C.plasm500}70`)
                    : `${C.steel500}25`,
                  color: tab === t
                    ? (t === "method" ? C.flux400 : C.plasm400)
                    : C.ink500,
                  background: tab === t
                    ? (t === "method" ? `${C.flux500}18` : `${C.plasm500}18`)
                    : "transparent",
                  boxShadow: tab === t
                    ? `0 0 14px -4px ${t === "method" ? C.flux500 : C.plasm500}55`
                    : "none",
                }}
              >
                {t === "method"
                  ? L("The 3-step method", "三步法")
                  : L("Caveats & scope", "注意事项与适用范围")}
              </button>
            ))}
          </div>
        </div>

        {tab === "method" ? (
          <MethodPanel lang={lang} />
        ) : (
          <CaveatsPanel lang={lang} />
        )}
      </div>

      {/* ── CLOSING OBSERVATION ──────────────────────────────────────────── */}
      <div
        className={`rounded-xl border px-5 py-4 text-sm leading-relaxed ${lang === "zh" ? "zh" : ""}`}
        style={{
          borderColor: `${C.flux500}15`,
          background: `${C.flux500}04`,
          color: C.ink500,
          fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
        }}
      >
        {L(
          "The battery example in The Book of Elon is not just a story about cost reduction. It is a demonstration that the distance between the world as it is and the world as it could be is often not a law of physics — it is a failure of imagination encoded in a price. First-principles reasoning is the method for measuring that gap precisely. Whether it can then be closed is an engineering question.",
          "《埃隆之书》中的电池案例，不仅仅是一个关于降本的故事。它揭示了一个道理：世界现状与它本应达到的状态之间的距离，往往不是物理定律——而是编码在价格中的想象力缺失。第一原理推理正是精确衡量这一差距的方法。至于能否填平它，则是一个工程问题。",
        )}
      </div>

    </div>
  );
}
