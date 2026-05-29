"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useLang } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   FactoryProduct
   Theme 05 — You Must Make the Thing
   "The factory is the product."

   Panels:
   1. Learning-curve scrubber: unit cost ↓ / production rate ↑ as the ramp
      moves through Prototype → Ramp-Up → Production Hell → Steady State.
      Canvas draws the S-curve with a live scrubber and highlighted "hell" zone.
   2. Two-products toggle: reframes the company's design effort as two
      separate products — Product A (the end artifact) vs. Product B (the
      factory/production system that actually compounds).
   3. Manufacturing-moat callout with per-metric bars.
   4. Honest caveat: atoms ≠ bits — this lesson doesn't fully generalise.
═══════════════════════════════════════════════════════════════════════════ */

/* ── palette (raw hex for canvas) ────────────────────────────────────────── */
const C = {
  void950:  "#08080a",
  void900:  "#0d0d11",
  void800:  "#14141a",
  void700:  "#1d1d26",
  flux500:  "#ef3b2e",  // factory / Product B (mars-red)
  flux400:  "#ff6f5e",
  iris500:  "#5b8def",  // product A (steel-blue)
  iris400:  "#93b4ff",
  gold500:  "#d9a441",  // production rate / moat (amber)
  gold400:  "#f0c46a",
  plasm500: "#f97316",  // production-hell zone (ember)
  plasm400: "#fdaa5e",
  steel500: "#9aa0b4",  // silver
  steel400: "#c2c6d4",
  ink50:    "#f6f6f8",
  ink300:   "#adadbe",
  ink500:   "#71717f",
};

/* ── deterministic PRNG (avoids Math.random in render) ─────────────────── */
function seeded(s: number, salt: number = 0): number {
  const x = Math.sin(s * 9301 + salt * 49297 + 233720) * 43758.5453;
  return x - Math.floor(x);
}

/* ── manufacturing learning-curve model ─────────────────────────────────── */
/*
  t in [0, 1] maps across four phases:
    0.00–0.10  Prototype      (vol ≈ 1,  cost ≈ 1, quality ↑ slowly)
    0.10–0.40  Ramp-Up        (vol ↑↑,   cost falling steeply)
    0.40–0.70  Production Hell (vol stalls, cost plateaus, crisis)
    0.70–1.00  Steady State   (vol ↑ again, cost → floor)
*/
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

function curvePoint(t: number): { rate: number; cost: number; quality: number } {
  if (t < 0.1) {
    // Prototype phase: very low volume, high cost
    const p = t / 0.1;
    return {
      rate:    lerp(0.005, 0.04, easeInOut(p)),
      cost:    lerp(1.00, 0.92, p),
      quality: lerp(0.35, 0.52, p),
    };
  } else if (t < 0.4) {
    // Ramp-Up: volume climbing, cost plummeting
    const p = (t - 0.1) / 0.3;
    return {
      rate:    lerp(0.04, 0.42, easeInOut(p)),
      cost:    lerp(0.92, 0.55, easeInOut(p)),
      quality: lerp(0.52, 0.70, p),
    };
  } else if (t < 0.70) {
    // Production Hell: rate stalls, cost plateaus or even creeps up slightly
    const p = (t - 0.4) / 0.3;
    // rate plateaus with a visible struggle hump
    const hump = Math.sin(p * Math.PI) * 0.07;
    return {
      rate:    lerp(0.42, 0.48, p) - hump,
      cost:    lerp(0.55, 0.52, p) + Math.sin(p * Math.PI) * 0.06,
      quality: lerp(0.70, 0.78, p * p), // quality lags here
    };
  } else {
    // Steady State: machine hums, cost and rate both converge
    const p = (t - 0.70) / 0.30;
    return {
      rate:    lerp(0.48, 0.98, easeInOut(p)),
      cost:    lerp(0.52, 0.12, easeInOut(p)),
      quality: lerp(0.78, 0.97, easeInOut(p)),
    };
  }
}

/* ── phase metadata ──────────────────────────────────────────────────────── */
const PHASES = [
  {
    id: "prototype",
    range: [0.0, 0.1] as [number, number],
    label: { en: "Prototype", zh: "原型阶段" },
    color: C.iris400,
    desc: {
      en: "One unit. Proof of concept. The demo works; it amazes. Volume is effectively 1.",
      zh: "一件产品。概念验证。演示成功，令人叹服。产量实际上等于1。",
    },
  },
  {
    id: "ramp",
    range: [0.1, 0.4] as [number, number],
    label: { en: "Ramp-Up", zh: "爬坡阶段" },
    color: C.gold400,
    desc: {
      en: "Volume climbs. Cost curves down along the learning curve. Tooling, suppliers, and line layout are all being optimised simultaneously.",
      zh: "产量攀升。成本沿学习曲线下降。工装夹具、供应商与产线布局同步优化。",
    },
  },
  {
    id: "hell",
    range: [0.4, 0.7] as [number, number],
    label: { en: "Production Hell", zh: "产地狱" },
    color: C.plasm500,
    desc: {
      en: "Rate stalls. Bottlenecks surface. A flaw invisible at 100 units is catastrophic at 100,000. This is where most well-funded efforts die.",
      zh: "产率停滞。瓶颈浮现。100件时看不见的缺陷，到10万件时酿成灾难。大多数资金充足的项目都死在这里。",
    },
  },
  {
    id: "steady",
    range: [0.7, 1.0] as [number, number],
    label: { en: "Steady State", zh: "稳定量产" },
    color: C.flux400,
    desc: {
      en: "The machine that builds the machine hums. Cost approaches the floor. Quality stabilises. The moat is now real — a competitor needs years to replicate this.",
      zh: "制造机器的机器开始嗡鸣运转。成本趋近底部。质量趋于稳定。护城河已成真——竞争对手需要数年才能复制。",
    },
  },
];

/* ── two-product definitions ─────────────────────────────────────────────── */
const TWO_PRODUCTS = [
  {
    id: "A",
    color: C.iris500,
    colorHi: C.iris400,
    borderClass: "panel-iris",
    icon: "M 4 20 L 12 4 L 20 20 Z",  // a rocket silhouette (triangle-ish)
    tagEn: "PRODUCT A",
    tagZh: "产品 A",
    labelEn: "The Artifact",
    labelZh: "最终制品",
    subtitleEn: "Car, rocket, phone — the thing the customer sees",
    subtitleZh: "汽车、火箭、手机——客户看到的那个东西",
    pointsEn: [
      "Receives most of the public design credit",
      "Specs can be published, copied, iterated by rivals",
      "One excellent prototype earns press and investment",
      "Value erodes the moment a rival reaches comparable quality",
    ],
    pointsZh: [
      "获得大部分公众设计荣誉",
      "规格可发布、复制、被竞争对手迭代",
      "一件出色的原型即可赢得媒体和投资",
      "一旦对手达到相当品质，价值即开始侵蚀",
    ],
    effort: 0.35,
  },
  {
    id: "B",
    color: C.flux500,
    colorHi: C.flux400,
    borderClass: "panel",
    icon: "M 3 8 H 21 M 3 12 H 21 M 3 16 H 21 M 7 4 V 20 M 17 4 V 20",  // grid/factory
    tagEn: "PRODUCT B",
    tagZh: "产品 B",
    labelEn: "The Factory",
    labelZh: "工厂本身",
    subtitleEn: "The production system — the machine that builds the machine",
    subtitleZh: "生产系统——制造机器的机器",
    pointsEn: [
      "Invisible to the customer, indispensable to scale",
      "Every improvement compounds: better tooling → lower cost → wider margin",
      "Takes as much design intelligence as the product itself",
      "Cannot be cloned from a spec sheet — only from years of operational learning",
    ],
    pointsZh: [
      "对客户不可见，对规模化不可或缺",
      "每一项改进都会复利：更好的工装 → 更低成本 → 更宽利润",
      "需要与产品本身同等的设计智慧",
      "无法从规格表复制——只能从多年运营学习中复制",
    ],
    effort: 0.65,
  },
];

/* ── moat metrics ────────────────────────────────────────────────────────── */
const MOAT_METRICS = [
  {
    en: "Yield rate (good parts / total)",
    zh: "良品率（合格品/总量）",
    value: 0.91,
    color: C.gold400,
  },
  {
    en: "Cycle time compression vs. Year 1",
    zh: "与第一年相比的节拍时间压缩",
    value: 0.77,
    color: C.flux400,
  },
  {
    en: "Supplier integration depth",
    zh: "供应商整合深度",
    value: 0.84,
    color: C.iris400,
  },
  {
    en: "Institutional knowledge (years to replicate)",
    zh: "机构知识（复制所需年数）",
    value: 0.95,
    color: C.plasm400,
  },
  {
    en: "Cost curve distance from nearest rival",
    zh: "与最近竞争对手的成本曲线距离",
    value: 0.68,
    color: C.steel400,
  },
];

/* ═══════════════════════════════════════════════════════════════════════════
   CANVAS: Learning Curve + Scrubber
═══════════════════════════════════════════════════════════════════════════ */

function drawLearningCurve(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scrubT: number,
  animT: number,
) {
  ctx.clearRect(0, 0, w, h);

  // background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, C.void900);
  bg.addColorStop(1, C.void950);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // scan-line texture (subtle)
  for (let sy = 0; sy < h; sy += 3) {
    ctx.fillStyle = "rgba(0,0,0,0.03)";
    ctx.fillRect(0, sy, w, 1);
  }

  const PAD = { top: 28, right: 24, bottom: 44, left: 52 };
  const chartW = w - PAD.left - PAD.right;
  const chartH = h - PAD.top - PAD.bottom;

  // ── phase background zones ───────────────────────────────────────────────
  const phaseAlpha = 0.055;
  const phaseColors = [
    `rgba(93,141,239,${phaseAlpha})`,   // prototype: iris
    `rgba(240,196,106,${phaseAlpha})`,  // ramp: gold
    `rgba(249,115,22,${phaseAlpha * 2.2})`, // hell: plasm (brighter)
    `rgba(255,111,94,${phaseAlpha})`,   // steady: flux
  ];
  PHASES.forEach((ph, i) => {
    const x0 = PAD.left + ph.range[0] * chartW;
    const x1 = PAD.left + ph.range[1] * chartW;
    ctx.fillStyle = phaseColors[i];
    ctx.fillRect(x0, PAD.top, x1 - x0, chartH);
  });

  // ── production hell label ────────────────────────────────────────────────
  const hellX0 = PAD.left + 0.4 * chartW;
  const hellX1 = PAD.left + 0.7 * chartW;
  ctx.save();
  ctx.globalAlpha = 0.45 + 0.15 * Math.sin(animT * 1.8);
  ctx.fillStyle = C.plasm400;
  ctx.font = `600 9px "JetBrains Mono", monospace`;
  ctx.textAlign = "center";
  ctx.fillText("PRODUCTION HELL", (hellX0 + hellX1) / 2, PAD.top + 11);
  ctx.restore();

  // ── grid lines ─────────────────────────────────────────────────────────
  ctx.save();
  ctx.strokeStyle = "rgba(194,198,212,0.07)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const yy = PAD.top + (i / 4) * chartH;
    ctx.beginPath();
    ctx.moveTo(PAD.left, yy);
    ctx.lineTo(PAD.left + chartW, yy);
    ctx.stroke();
  }
  ctx.restore();

  const STEPS = 240;

  // helper: chart coords from t
  function tx(t: number, val: number) {
    return PAD.left + t * chartW;
  }
  function ty(val: number) {
    return PAD.top + chartH - val * chartH;
  }

  // ── cost curve (flux/red) ────────────────────────────────────────────────
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = C.flux500;
  ctx.shadowColor = C.flux500;
  ctx.shadowBlur = 6;
  ctx.beginPath();
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const pt = curvePoint(t);
    if (i === 0) ctx.moveTo(tx(t, 0), ty(pt.cost));
    else ctx.lineTo(tx(t, 0), ty(pt.cost));
  }
  ctx.stroke();
  ctx.restore();

  // ── production rate curve (gold) ─────────────────────────────────────────
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = C.gold500;
  ctx.shadowColor = C.gold500;
  ctx.shadowBlur = 6;
  ctx.beginPath();
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const pt = curvePoint(t);
    if (i === 0) ctx.moveTo(tx(t, 0), ty(pt.rate));
    else ctx.lineTo(tx(t, 0), ty(pt.rate));
  }
  ctx.stroke();
  ctx.restore();

  // ── quality curve (iris, dashed) ─────────────────────────────────────────
  ctx.save();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = C.iris400 + "99";
  ctx.setLineDash([4, 7]);
  ctx.beginPath();
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const pt = curvePoint(t);
    if (i === 0) ctx.moveTo(tx(t, 0), ty(pt.quality));
    else ctx.lineTo(tx(t, 0), ty(pt.quality));
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // ── scrubber vertical line ────────────────────────────────────────────────
  const scrubX = PAD.left + scrubT * chartW;
  ctx.save();
  ctx.strokeStyle = "rgba(246,246,248,0.55)";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(scrubX, PAD.top);
  ctx.lineTo(scrubX, PAD.top + chartH);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // ── scrubber dots ─────────────────────────────────────────────────────────
  const scrubPt = curvePoint(scrubT);
  [
    { val: scrubPt.cost,    color: C.flux500,  label: "COST" },
    { val: scrubPt.rate,    color: C.gold500,  label: "RATE" },
    { val: scrubPt.quality, color: C.iris400,  label: "QUAL" },
  ].forEach(({ val, color, label }) => {
    const dx = scrubX;
    const dy = ty(val);
    ctx.save();
    ctx.beginPath();
    ctx.arc(dx, dy, 5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.restore();

    // small value label
    ctx.save();
    ctx.font = `600 8.5px "JetBrains Mono", monospace`;
    ctx.fillStyle = color;
    ctx.textAlign = scrubT > 0.85 ? "right" : "left";
    ctx.fillText(`${label} ${Math.round(val * 100)}`, dx + (scrubT > 0.85 ? -8 : 8), dy - 1);
    ctx.restore();
  });

  // ── axes ──────────────────────────────────────────────────────────────────
  ctx.save();
  ctx.strokeStyle = "rgba(194,198,212,0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD.left, PAD.top);
  ctx.lineTo(PAD.left, PAD.top + chartH);
  ctx.lineTo(PAD.left + chartW, PAD.top + chartH);
  ctx.stroke();
  ctx.restore();

  // axis labels
  ctx.save();
  ctx.font = `500 9px "JetBrains Mono", monospace`;
  ctx.fillStyle = C.ink500;
  ctx.textAlign = "center";
  ctx.fillText("→ CUMULATIVE VOLUME / TIME", PAD.left + chartW / 2, h - 6);
  ctx.save();
  ctx.translate(12, PAD.top + chartH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("INDEX (0–1)", 0, 0);
  ctx.restore();
  ctx.restore();

  // ── phase tick labels at bottom ──────────────────────────────────────────
  PHASES.forEach((ph, i) => {
    const midX = PAD.left + ((ph.range[0] + ph.range[1]) / 2) * chartW;
    ctx.save();
    ctx.font = `600 8px "JetBrains Mono", monospace`;
    ctx.fillStyle = [C.iris400, C.gold400, C.plasm400, C.flux400][i] + "cc";
    ctx.textAlign = "center";
    ctx.fillText(ph.id.toUpperCase(), midX, PAD.top + chartH + 14);
    ctx.restore();
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════════════ */
export default function FactoryProduct() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  /* ── state ──────────────────────────────────────────────────────────────── */
  const [scrubT, setScrubT]          = useState(0.15);  // deterministic init
  const [focusProduct, setFocusProduct] = useState<"A" | "B" | null>(null);
  const [showCaveat, setShowCaveat]   = useState(false);

  /* ── canvas refs ─────────────────────────────────────────────────────────── */
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tRef      = useRef<number>(0);
  const scrubRef  = useRef(scrubT);

  useEffect(() => { scrubRef.current = scrubT; }, [scrubT]);

  /* ── canvas animation loop ───────────────────────────────────────────────── */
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
      drawLearningCurve(
        ctx!,
        rect.width,
        rect.height,
        scrubRef.current,
        tRef.current,
      );

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  /* ── derived state from scrubber ──────────────────────────────────────────── */
  const pt = curvePoint(scrubT);
  const activePhase = PHASES.find(
    (ph) => scrubT >= ph.range[0] && scrubT <= ph.range[1],
  ) ?? PHASES[PHASES.length - 1];

  /* ── slider interaction ─────────────────────────────────────────────────── */
  const handleScrub = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setScrubT(parseFloat(e.target.value));
  }, []);

  return (
    <div className="w-full space-y-8">

      {/* ── header ──────────────────────────────────────────────────────────── */}
      <div>
        <p className="label-mono mb-1">
          {L("Theme 05 · Manufacturing", "主题 05 · 制造")}
        </p>
        <h3 className={`display text-2xl md:text-3xl leading-tight mb-2 spark-text ${lang === "zh" ? "zh" : ""}`}>
          {L("You Must Make the Thing", "你必须造出那个东西")}
        </h3>
        <p
          className={`text-sm max-w-2xl leading-relaxed mb-1 ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
        >
          {L(
            "A prototype proves possible. A production line proves real. The factory that builds the product is itself a product — one that takes as much design intelligence as what rolls off it, and one that a rival cannot copy from a specification sheet.",
            "原型证明了可能性。产线证明了现实。建造产品的工厂本身就是一件产品——它需要与产品本身同等的设计智慧，而且竞争对手无法从规格表中复制它。",
          )}
        </p>
        <div className="rule-flux h-px rounded mt-3" />
      </div>

      {/* ── learning curve + scrubber ───────────────────────────────────────── */}
      <div className="space-y-4">
        <p className="label-mono">
          {L("The Manufacturing Learning Curve", "制造业学习曲线")}
        </p>

        <div className="grid lg:grid-cols-[1fr_240px] gap-5 items-start">

          {/* canvas */}
          <div
            className="relative rounded-xl overflow-hidden"
            style={{
              border: `1px solid rgba(239,59,46,0.18)`,
              boxShadow: `0 0 60px -20px rgba(239,59,46,0.25)`,
            }}
          >
            <canvas
              ref={canvasRef}
              className="block w-full"
              style={{ aspectRatio: "16/7", minHeight: 200 }}
              aria-label={L("Manufacturing learning curve chart", "制造业学习曲线图")}
            />

            {/* legend strip */}
            <div className="absolute bottom-2 right-3 flex gap-3 flex-wrap justify-end">
              {[
                { color: C.flux500, en: "Unit cost",       zh: "单位成本" },
                { color: C.gold500, en: "Production rate", zh: "生产速率" },
                { color: C.iris400 + "99", en: "Quality",  zh: "质量" },
              ].map((fl) => (
                <div key={fl.en} className="flex items-center gap-1">
                  <span
                    className="block w-5 h-0.5 rounded"
                    style={{ background: fl.color }}
                  />
                  <span
                    className={`font-mono text-[0.52rem] ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: fl.color }}
                  >
                    {fl[lang === "zh" ? "zh" : "en"]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* right: scrubber + live readout */}
          <div className="flex flex-col gap-4">

            {/* scrubber */}
            <div className="panel rounded-xl p-5 space-y-4">
              <p className="label-mono" style={{ color: activePhase.color }}>
                {lang === "zh" ? activePhase.label.zh : activePhase.label.en}
              </p>

              <input
                type="range"
                min="0"
                max="1"
                step="0.005"
                value={scrubT}
                onChange={handleScrub}
                className="w-full h-1.5 rounded cursor-ew-resize"
                style={{
                  accentColor: activePhase.color,
                  background: `linear-gradient(90deg, ${C.iris500} 0%, ${C.gold500} 40%, ${C.plasm500} 70%, ${C.flux500} 100%)`,
                }}
                aria-label={L("Scrub along the production timeline", "沿生产时间轴拖动")}
              />

              <div className="flex justify-between text-[0.58rem] font-mono" style={{ color: C.ink500 }}>
                <span>{L("Prototype", "原型")}</span>
                <span>{L("Steady State", "稳定量产")}</span>
              </div>

              {/* live metrics */}
              <div className="space-y-2.5">
                {[
                  { label: { en: "Unit Cost", zh: "单位成本" }, val: pt.cost,    color: C.flux500, invert: true },
                  { label: { en: "Prod. Rate", zh: "生产速率" }, val: pt.rate,   color: C.gold500, invert: false },
                  { label: { en: "Quality",    zh: "质量" },     val: pt.quality,color: C.iris400, invert: false },
                ].map((bar) => (
                  <div key={bar.label.en}>
                    <div className="flex justify-between mb-1">
                      <span
                        className={`font-mono text-[0.6rem] ${lang === "zh" ? "zh" : ""}`}
                        style={{ color: bar.color }}
                      >
                        {bar.label[lang === "zh" ? "zh" : "en"]}
                      </span>
                      <span className="font-mono text-[0.6rem]" style={{ color: bar.color }}>
                        {Math.round(bar.val * 100)}
                      </span>
                    </div>
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ background: `${bar.color}18` }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.round(bar.val * 100)}%`,
                          background: `linear-gradient(90deg, ${bar.color}88, ${bar.color})`,
                          boxShadow: `0 0 6px ${bar.color}66`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* phase description */}
            <div
              key={activePhase.id + lang}
              className="panel rounded-xl p-4 rise-in"
              style={{ borderColor: `${activePhase.color}40` }}
            >
              <p
                className={`text-[0.7rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                style={{
                  color: C.ink300,
                  fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
                }}
              >
                {lang === "zh" ? activePhase.desc.zh : activePhase.desc.en}
              </p>
            </div>
          </div>
        </div>

        {/* phase navigator pills */}
        <div className="flex flex-wrap gap-2">
          {PHASES.map((ph) => {
            const isActive = activePhase.id === ph.id;
            return (
              <button
                key={ph.id}
                onClick={() => setScrubT((ph.range[0] + ph.range[1]) / 2)}
                className="px-3 py-1.5 rounded-lg font-mono text-[0.62rem] tracking-wide border transition-all duration-200"
                style={{
                  borderColor: isActive ? ph.color : `${ph.color}30`,
                  background:  isActive ? `${ph.color}18` : "transparent",
                  color:       isActive ? ph.color : C.ink500,
                  boxShadow:   isActive ? `0 0 14px -4px ${ph.color}66` : undefined,
                }}
              >
                <span className={lang === "zh" ? "zh" : ""}>
                  {lang === "zh" ? ph.label.zh : ph.label.en}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── two products ─────────────────────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <p className="label-mono">
            {L("A Company Builds Two Products", "一家公司在建造两件产品")}
          </p>
          <span className="text-[0.62rem] font-mono" style={{ color: C.ink500 }}>
            {L("— only one earns design credit —", "— 只有一件获得设计荣誉 —")}
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {TWO_PRODUCTS.map((prod) => {
            const isFocus = focusProduct === prod.id;
            const isDim   = focusProduct !== null && !isFocus;
            return (
              <button
                key={prod.id}
                onClick={() => setFocusProduct(isFocus ? null : (prod.id as "A" | "B"))}
                className={`panel ${prod.borderClass} rounded-xl p-5 text-left transition-all duration-300 flex flex-col gap-3`}
                style={{
                  borderColor: isFocus
                    ? prod.color
                    : `${prod.color}28`,
                  boxShadow: isFocus
                    ? `0 0 40px -12px ${prod.color}66`
                    : undefined,
                  opacity: isDim ? 0.45 : 1,
                  transform: isFocus ? "scale(1.01)" : "scale(1)",
                }}
              >
                {/* header row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <svg
                      viewBox="0 0 24 24" width="22" height="22"
                      fill="none" stroke={prod.color}
                      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d={prod.icon} />
                    </svg>
                    <div>
                      <p className="label-mono text-[0.58rem]" style={{ color: prod.color }}>
                        {lang === "zh" ? prod.tagZh : prod.tagEn}
                      </p>
                      <p
                        className={`display text-base leading-tight mt-0.5 ${lang === "zh" ? "zh" : ""}`}
                        style={{ color: prod.colorHi }}
                      >
                        {lang === "zh" ? prod.labelZh : prod.labelEn}
                      </p>
                    </div>
                  </div>

                  {/* design effort badge */}
                  <div className="flex flex-col items-center gap-1 flex-shrink-0">
                    <span className="font-mono text-[0.7rem]" style={{ color: prod.color }}>
                      {Math.round(prod.effort * 100)}%
                    </span>
                    <span
                      className="font-mono text-[0.52rem] tracking-wider"
                      style={{ color: C.ink500 }}
                    >
                      {L("effort", "投入")}
                    </span>
                  </div>
                </div>

                <p
                  className={`text-[0.7rem] ${lang === "zh" ? "zh" : ""}`}
                  style={{
                    color: C.ink300,
                    fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
                  }}
                >
                  {lang === "zh" ? prod.subtitleZh : prod.subtitleEn}
                </p>

                {/* effort bar */}
                <div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: `${prod.color}18` }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${prod.effort * 100}%`,
                        background: `linear-gradient(90deg, ${prod.color}77, ${prod.color})`,
                        boxShadow: `0 0 6px ${prod.color}55`,
                      }}
                    />
                  </div>
                </div>

                {/* key points */}
                <ul className="space-y-1.5">
                  {(lang === "zh" ? prod.pointsZh : prod.pointsEn).map((pt2, i) => (
                    <li key={i} className="flex gap-2 text-[0.67rem] text-ink-400 leading-relaxed">
                      <span
                        className="flex-shrink-0 mt-0.5"
                        style={{ color: prod.color }}
                      >
                        ·
                      </span>
                      <span className={lang === "zh" ? "zh" : ""}>{pt2}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        {/* insight callout */}
        <div
          className="rounded-xl px-5 py-4 flex gap-3"
          style={{
            background: "rgba(239,59,46,0.04)",
            border: "1px solid rgba(239,59,46,0.18)",
          }}
        >
          <span style={{ color: C.flux400, fontSize: "0.9rem", flexShrink: 0, lineHeight: 1.5 }}>◈</span>
          <p
            className={`text-[0.73rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
            style={{
              color: C.ink300,
              fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
            }}
          >
            {L(
              "The Model 3 ramp, the Falcon 9 reuse rate, the Starship manufacturing cadence — these are not footnotes to the product story. They are the story. A competitor can reverse-engineer a battery cell; they cannot reverse-engineer the institutional knowledge embedded in a tuned production line.",
              "Model 3的爬坡、猎鹰9号的复用率、星舰的制造节奏——这些不是产品故事的注脚，它们就是故事本身。竞争对手可以逆向工程一个电池单体，却无法逆向工程嵌入在调校好的产线中的机构知识。",
            )}
          </p>
        </div>
      </div>

      {/* ── manufacturing moat ──────────────────────────────────────────────── */}
      <div className="space-y-4">
        <p className="label-mono" style={{ color: C.gold400 }}>
          {L("Manufacturing Is the Moat", "制造即护城河")}
        </p>

        <div className="panel panel-gold rounded-xl p-5 space-y-4">
          <p
            className={`text-[0.73rem] leading-relaxed max-w-2xl ${lang === "zh" ? "zh" : ""}`}
            style={{
              color: C.ink300,
              fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
            }}
          >
            {L(
              "In software, a moat is often a network effect or a data flywheel — both fast to accumulate, fast to erode. In atoms, the moat is operational: yield rate, cycle time, supplier depth, institutional memory. These compound over years. They are not copyable from a press release.",
              "在软件领域，护城河通常是网络效应或数据飞轮——积累快，侵蚀也快。在原子领域，护城河是运营性的：良品率、节拍时间、供应商深度、机构记忆。这些优势以年为单位复利积累，无法从新闻稿中复制。",
            )}
          </p>

          <div className="space-y-3">
            {MOAT_METRICS.map((m, i) => (
              <div key={i}>
                <div className="flex justify-between mb-1">
                  <span
                    className={`text-[0.65rem] ${lang === "zh" ? "zh" : "font-mono"}`}
                    style={{ color: C.steel400 }}
                  >
                    {lang === "zh" ? m.zh : m.en}
                  </span>
                  <span
                    className="font-mono text-[0.62rem]"
                    style={{ color: m.color }}
                  >
                    {Math.round(m.value * 100)}
                  </span>
                </div>
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ background: `${m.color}14` }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${m.value * 100}%`,
                      background: `linear-gradient(90deg, ${m.color}66, ${m.color})`,
                      boxShadow: `0 0 5px ${m.color}55`,
                      transition: "width 0.9s cubic-bezier(0.2,0.7,0.2,1)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="font-mono text-[0.58rem]" style={{ color: C.ink500 }}>
            {L(
              "Illustrative index — relative advantage over nearest rival (not drawn from disclosed financials).",
              "示意性指数——相对于最近竞争对手的相对优势（非来源于公开财务数据）。",
            )}
          </p>
        </div>
      </div>

      {/* ── caveat: atoms ≠ bits ──────────────────────────────────────────────── */}
      <div className="space-y-3">
        <button
          onClick={() => setShowCaveat((v) => !v)}
          className="flex items-center gap-2 group"
        >
          <span
            className="label-mono transition-colors"
            style={{ color: showCaveat ? C.plasm400 : C.ink500 }}
          >
            {L("Scope Caveat: Atoms ≠ Bits", "范围说明：原子 ≠ 比特")}
          </span>
          <span
            className="font-mono text-[0.7rem] transition-transform duration-200"
            style={{
              color: C.ink500,
              transform: showCaveat ? "rotate(90deg)" : "rotate(0deg)",
              display: "inline-block",
            }}
          >
            ›
          </span>
        </button>

        {showCaveat && (
          <div
            key="caveat"
            className="panel rounded-xl p-5 space-y-3 rise-in"
            style={{
              borderColor: `rgba(249,115,22,0.25)`,
              background: "rgba(249,115,22,0.04)",
            }}
          >
            <div className="flex items-center gap-2">
              <span style={{ color: C.plasm500, fontSize: "0.9rem" }}>⚠</span>
              <p className="label-mono text-[0.62rem]" style={{ color: C.plasm400 }}>
                {L("This Lesson Has a Domain Boundary", "这个教训有其领域边界")}
              </p>
            </div>

            <p
              className={`text-[0.72rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{
                color: C.ink300,
                fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
              }}
            >
              {L(
                "For physical products — cars, rockets, satellites, solar panels — the factory genuinely is the second product, and the lesson is well-attested. For software, services, or any business where the marginal cost of the next unit is near zero, there may be no factory. The moat is elsewhere: in data, in distribution, in network effects.",
                "对于实体产品——汽车、火箭、卫星、太阳能板——工厂确实是第二件产品，这个教训有充分的实证支撑。对于软件、服务或任何下一单位边际成本趋近于零的业务，可能根本不存在工厂。护城河在别处：在数据中，在分发渠道中，在网络效应中。",
              )}
            </p>

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              {[
                {
                  labelEn: "Applies strongly",
                  labelZh: "强适用",
                  color: C.gold400,
                  itemsEn: [
                    "Automotive (Tesla, Toyota)",
                    "Launch vehicles (SpaceX)",
                    "Semiconductors (TSMC)",
                    "Consumer hardware (Apple)",
                  ],
                  itemsZh: [
                    "汽车（特斯拉、丰田）",
                    "运载火箭（SpaceX）",
                    "半导体（台积电）",
                    "消费硬件（苹果）",
                  ],
                },
                {
                  labelEn: "Applies weakly or not at all",
                  labelZh: "弱适用或不适用",
                  color: C.iris400,
                  itemsEn: [
                    "Pure software (SaaS, apps)",
                    "Social platforms",
                    "Financial services",
                    "AI model inference",
                  ],
                  itemsZh: [
                    "纯软件（SaaS、应用）",
                    "社交平台",
                    "金融服务",
                    "AI模型推理",
                  ],
                },
              ].map((col) => (
                <div
                  key={col.labelEn}
                  className="rounded-lg p-3 space-y-2"
                  style={{
                    background: `${col.color}0a`,
                    border: `1px solid ${col.color}22`,
                  }}
                >
                  <p className="font-mono text-[0.6rem] tracking-widest uppercase" style={{ color: col.color }}>
                    {lang === "zh" ? col.labelZh : col.labelEn}
                  </p>
                  <ul className="space-y-1">
                    {(lang === "zh" ? col.itemsZh : col.itemsEn).map((item, i) => (
                      <li
                        key={i}
                        className={`flex gap-1.5 text-[0.67rem] text-ink-400 ${lang === "zh" ? "zh" : ""}`}
                      >
                        <span style={{ color: col.color, flexShrink: 0 }}>·</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p
              className={`text-[0.68rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{
                color: C.ink500,
                fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
                borderLeft: `2px solid ${C.plasm500}55`,
                paddingLeft: "0.75rem",
              }}
            >
              {L(
                "Musk's manufacturing obsession is the right lesson for the right domain. Applying it wholesale to bits-based businesses is a category error — and attributing every successful tech company's growth to production discipline would miss the more relevant flywheels.",
                "马斯克对制造的痴迷，在正确的领域是正确的教训。将其全盘套用到以比特为基础的业务，是类别错误——将每家成功科技公司的增长都归因于生产纪律，则会错过更具相关性的飞轮效应。",
              )}
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
