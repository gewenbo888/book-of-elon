"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useLang } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   FounderJourney — Theme 07: Bet Everything Again
   Sankey-style capital-recycling visualization: Zip2 → X.com/PayPal →
   SpaceX/Tesla → near-zero 2008 → recovery. Net worth timeline + step-through.
   Teaching point: re-staking nearly everything on a bigger, less-likely mission.
   Survivorship caveat surfaced prominently.
═══════════════════════════════════════════════════════════════════════════ */

/* ── palette (raw hex for canvas) ──────────────────────────────────────── */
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
  steel500: "#9aa0b4",
  steel400: "#c2c6d4",
  ink50:    "#f6f6f8",
  ink300:   "#adadbe",
  ink500:   "#71717f",
};

/* ── deterministic seeded RNG ────────────────────────────────────────────── */
function seeded(seed: number, salt: number = 0): number {
  const x = Math.sin(seed * 9301 + salt * 49297 + 233720) * 43758.5453;
  return x - Math.floor(x);
}

/* ═══════════════════════════════════════════════════════════════════════════
   DATA — the five stages of Elon's capital recycling
═══════════════════════════════════════════════════════════════════════════ */
interface Stage {
  id: string;
  year: number;
  exitLabel: { en: string; zh: string };
  exitAmount: number;      // $M total exit
  personalShare: number;   // $M personal proceeds
  bets: Bet[];
  netWorth: number;        // $M approximate personal net worth at stage end
  crisis?: boolean;        // 2008 brink marker
  annotation: { en: string; zh: string };
  probability: number;     // subjective odds at the time (0–1) for each bet
}

interface Bet {
  company: string;
  amount: number;    // $M invested
  color: string;
  label: { en: string; zh: string };
  outcome: { en: string; zh: string };
}

const STAGES: Stage[] = [
  {
    id: "zip2",
    year: 1999,
    exitLabel: { en: "Zip2 → Compaq", zh: "Zip2 → 康柏" },
    exitAmount: 307,
    personalShare: 22,
    netWorth: 22,
    probability: 0.45,
    annotation: {
      en: "Elon and Kimbal bootstrapped Zip2 with $28K from their father. Compaq acquired for $307M — Elon's ~7.1% stake yielded ~$22M. He immediately commits $12M of it to X.com.",
      zh: "马斯克与弟弟金巴尔以父亲的2.8万美元创立Zip2。康柏以3.07亿美元收购，马斯克约7.1%的股份获得约2200万美元。他随即将其中1200万美元投入X.com。",
    },
    bets: [
      {
        company: "X.com",
        amount: 12,
        color: C.iris500,
        label: { en: "X.com (online banking)", zh: "X.com（网络银行）" },
        outcome: { en: "Merged with Confinity → PayPal", zh: "与Confinity合并→PayPal" },
      },
    ],
  },
  {
    id: "paypal",
    year: 2002,
    exitLabel: { en: "PayPal → eBay", zh: "PayPal → eBay" },
    exitAmount: 1500,
    personalShare: 170,
    netWorth: 170,
    probability: 0.35,
    annotation: {
      en: "PayPal sold to eBay for $1.5B. Elon, the largest shareholder (~11.7%), netted ~$180M pre-tax, ~$170M after. He splits the capital: $100M into SpaceX (founded 2002) and $6.5M into Tesla's Series A (2004). He keeps almost nothing back.",
      zh: "PayPal以15亿美元卖给eBay。马斯克作为最大股东（约11.7%），税前获得约1.8亿美元，税后约1.7亿美元。他分兵两路：1亿美元投入SpaceX（2002年成立），650万美元投入Tesla A轮（2004年）。几乎分文未留。",
    },
    bets: [
      {
        company: "SpaceX",
        amount: 100,
        color: C.iris500,
        label: { en: "SpaceX (reusable rockets)", zh: "SpaceX（可复用火箭）" },
        outcome: { en: "Falcon 1 reaches orbit Oct 2008", zh: "猎鹰1号2008年10月入轨" },
      },
      {
        company: "Tesla",
        amount: 6.5,
        color: C.gold500,
        label: { en: "Tesla Series A", zh: "Tesla A轮" },
        outcome: { en: "First production car 2008", zh: "2008年首辆量产车" },
      },
    ],
  },
  {
    id: "brink_2008",
    year: 2008,
    exitLabel: { en: "2008 — The Brink", zh: "2008年——破产边缘" },
    exitAmount: 0,
    personalShare: 0,
    netWorth: 0.5,
    crisis: true,
    probability: 0.12,
    annotation: {
      en: "The most dangerous year. Three Falcon 1 failures. Tesla nearly insolvent. Elon pours his last ~$15M+ into Tesla's emergency round, reportedly borrowing money for rent. Net worth approaches zero. On Christmas Eve 2008, SpaceX wins a $1.6B NASA contract; Tesla closes a $40M round days before insolvency.",
      zh: "最危险的一年。猎鹰1号三次失败。Tesla濒临倒闭。马斯克将最后约1500万美元以上注入Tesla紧急融资轮，据报道借钱交房租。净资产趋近于零。2008年平安夜，SpaceX获得NASA 16亿美元合同；Tesla在濒临破产前数天完成4000万美元融资。",
    },
    bets: [
      {
        company: "Tesla (emergency)",
        amount: 15,
        color: C.plasm500,
        label: { en: "Tesla — last capital injection", zh: "Tesla——最后注资" },
        outcome: { en: "Closes $40M round Dec 24, 2008", zh: "2008年12月24日完成4000万美元融资" },
      },
    ],
  },
  {
    id: "recovery",
    year: 2012,
    exitLabel: { en: "Model S + Dragon", zh: "Model S + 龙飞船" },
    exitAmount: 0,
    personalShare: 0,
    netWorth: 2000,
    probability: 0.6,
    annotation: {
      en: "2012: Tesla Model S ships; SpaceX Dragon docks with the ISS — first commercial spacecraft. Both companies prove themselves. Musk's net worth recovers above $2B and begins its parabolic ascent.",
      zh: "2012年：Tesla Model S量产交付；SpaceX龙飞船与国际空间站对接——首艘商业载人飞船。两家公司双双获证。马斯克净资产回升至20亿美元以上，开始抛物线式攀升。",
    },
    bets: [],
  },
  {
    id: "dominance",
    year: 2025,
    exitLabel: { en: "2025 — $500B", zh: "2025年——5000亿美元" },
    exitAmount: 0,
    personalShare: 0,
    netWorth: 500000,
    probability: 1,
    annotation: {
      en: "Reusable rockets (2015 first landing), world's richest (2021), Tesla dominates EV market, Starlink provides global internet. Net worth peaks above $500B. The re-stake strategy — compounding ambition — pays off at civilizational scale. This is the outcome we remember.",
      zh: "可复用火箭（2015年首次着陆），世界首富（2021年），Tesla主导电动车市场，Starlink提供全球互联网。净资产峰值超5000亿美元。反复押注更大赌注的策略——以野心复利——以文明级规模兑现。这是我们记住的结局。",
    },
    bets: [],
  },
];

/* ── net worth timeline points (for the chart) ──────────────────────────── */
const NW_POINTS: { year: number; worth: number; label: { en: string; zh: string }; crisis?: boolean }[] = [
  { year: 1995, worth: 0,      label: { en: "Startup", zh: "创业初始" } },
  { year: 1999, worth: 22,     label: { en: "Zip2 exit", zh: "Zip2退出" } },
  { year: 2002, worth: 170,    label: { en: "PayPal exit", zh: "PayPal退出" } },
  { year: 2004, worth: 60,     label: { en: "Deep in SpaceX/Tesla", zh: "大举押注SpaceX/Tesla" } },
  { year: 2008, worth: 0.5,    label: { en: "Near zero", zh: "趋近于零" }, crisis: true },
  { year: 2010, worth: 200,    label: { en: "Recovery begins", zh: "开始复苏" } },
  { year: 2012, worth: 2000,   label: { en: "Model S + Dragon", zh: "Model S + 龙飞船" } },
  { year: 2015, worth: 12000,  label: { en: "Reusable rockets", zh: "可复用火箭" } },
  { year: 2021, worth: 300000, label: { en: "World's richest", zh: "全球首富" } },
  { year: 2025, worth: 500000, label: { en: "$500B", zh: "5000亿美元" } },
];

/* ═══════════════════════════════════════════════════════════════════════════
   CANVAS DRAWING HELPERS
═══════════════════════════════════════════════════════════════════════════ */

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

/* Draw the Sankey-style flow for a given stage and an animation progress 0→1 */
function drawSankey(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  stageIdx: number,
  progress: number,   // 0→1 animate flows in
  tickT: number,      // global time for pulsing
  lang: "en" | "zh"
) {
  ctx.clearRect(0, 0, w, h);

  // background
  ctx.fillStyle = C.void950;
  ctx.fillRect(0, 0, w, h);

  // subtle grid
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.025)";
  ctx.lineWidth = 0.5;
  const gridStep = 40;
  for (let gx = 0; gx < w; gx += gridStep) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += gridStep) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
  }
  ctx.restore();

  const stage = STAGES[stageIdx];
  const isCrisis = !!stage.crisis;

  const mx = w * 0.5;
  const my = h * 0.5;

  /* ── layout constants ────────────────────────────────────────────────── */
  const isNarrow = w < 500;
  const sourceX   = isNarrow ? w * 0.18 : w * 0.15;
  const midX      = isNarrow ? w * 0.48 : w * 0.45;
  const sinkX     = isNarrow ? w * 0.78 : w * 0.80;
  const sourceY   = my;
  const betCount  = Math.max(stage.bets.length, 1);
  const betSpacing = Math.min(h * 0.28, 80);
  const betStartY = my - ((betCount - 1) * betSpacing) / 2;

  /* ── source node: exit capital ────────────────────────────────────────── */
  const exitNodeR = isCrisis ? 18 : Math.min(24 + (stage.personalShare / 170) * 28, 52);
  const exitColor = isCrisis ? C.plasm500 : C.gold500;
  const exitPulse = 0.8 + 0.2 * Math.sin(tickT * 1.8);

  // glow
  ctx.save();
  const glowG = ctx.createRadialGradient(sourceX, sourceY, 0, sourceX, sourceY, exitNodeR * 3.5);
  glowG.addColorStop(0, exitColor + "44");
  glowG.addColorStop(1, exitColor + "00");
  ctx.fillStyle = glowG;
  ctx.beginPath();
  ctx.arc(sourceX, sourceY, exitNodeR * 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // node fill
  ctx.save();
  const nfG = ctx.createRadialGradient(sourceX - exitNodeR * 0.3, sourceY - exitNodeR * 0.3, 0, sourceX, sourceY, exitNodeR);
  nfG.addColorStop(0, exitColor + "cc");
  nfG.addColorStop(1, exitColor + "44");
  ctx.fillStyle = nfG;
  ctx.strokeStyle = exitColor;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = exitPulse;
  ctx.beginPath();
  ctx.arc(sourceX, sourceY, exitNodeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // source label
  ctx.save();
  ctx.fillStyle = exitColor;
  ctx.font = `bold ${isNarrow ? 8 : 10}px "JetBrains Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  const exitAmtTxt = stage.personalShare > 0 ? `$${stage.personalShare}M` : (lang === "zh" ? "最后赌注" : "last bet");
  ctx.fillText(exitAmtTxt, sourceX, sourceY - exitNodeR - 6);
  ctx.font = `${isNarrow ? 7 : 8.5}px "JetBrains Mono", monospace`;
  ctx.fillStyle = C.ink300;
  ctx.textBaseline = "top";
  const srcLbl = lang === "zh" ? stage.exitLabel.zh : stage.exitLabel.en;
  // clip long text
  const maxChars = isNarrow ? 14 : 22;
  const truncLbl = srcLbl.length > maxChars ? srcLbl.slice(0, maxChars - 1) + "…" : srcLbl;
  ctx.fillText(truncLbl, sourceX, sourceY + exitNodeR + 5);
  ctx.restore();

  /* ── bet nodes + flows ────────────────────────────────────────────────── */
  stage.bets.forEach((bet, bi) => {
    const betY = betStartY + bi * betSpacing;

    // flow line (Bezier)
    const p = Math.min(progress, 1);
    const cpX = lerp(sourceX, midX, 0.5);

    // flow ribbon width proportional to amount
    const maxAmt = Math.max(...stage.bets.map(b => b.amount), 1);
    const ribbonW = Math.max(2, (bet.amount / maxAmt) * 14);

    // flow particles along the bezier
    ctx.save();
    ctx.globalAlpha = p;

    // draw ribbon with gradient
    const ribbonG = ctx.createLinearGradient(sourceX, 0, sinkX, 0);
    ribbonG.addColorStop(0, exitColor + "66");
    ribbonG.addColorStop(0.4, bet.color + "88");
    ribbonG.addColorStop(1, bet.color + "55");

    ctx.strokeStyle = ribbonG;
    ctx.lineWidth = ribbonW;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = bet.color;
    ctx.shadowBlur = 8;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(sourceX, sourceY);
    ctx.bezierCurveTo(cpX, sourceY, cpX, betY, midX, betY);
    ctx.bezierCurveTo(lerp(midX, sinkX, 0.5), betY, lerp(midX, sinkX, 0.5), betY, sinkX * p + midX * (1 - p), betY);
    ctx.stroke();
    ctx.restore();

    // flowing particles
    const particleCount = 4;
    for (let pi = 0; pi < particleCount; pi++) {
      const baseT = seeded(bi * 10 + pi, 3);
      let pt = ((tickT * 0.28 + baseT + pi * 0.25) % 1) * p;
      if (pt < 0) pt = 0;
      if (pt > 1) pt = 1;
      // point on the bezier path (approximated as lerp through control pts)
      const bx1 = lerp(sourceX, cpX, pt);
      const bx2 = lerp(cpX, sinkX, pt);
      const px2 = lerp(bx1, bx2, pt);
      const by1 = lerp(sourceY, betY, pt * pt);
      const particleY = by1;
      ctx.save();
      ctx.beginPath();
      ctx.arc(px2, particleY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = bet.color;
      ctx.shadowColor = bet.color;
      ctx.shadowBlur = 10;
      ctx.globalAlpha = 0.7 * p;
      ctx.fill();
      ctx.restore();
    }

    if (p < 0.05) return;

    /* ── bet node (sink) ───────────────────────────────────────────────── */
    const betR = Math.max(12, Math.min(18 + (bet.amount / maxAmt) * 18, 34));
    const betPulse = 0.75 + 0.25 * Math.sin(tickT * 1.4 + bi * 1.2);

    ctx.save();
    const bGlow = ctx.createRadialGradient(sinkX, betY, 0, sinkX, betY, betR * 3);
    bGlow.addColorStop(0, bet.color + "44");
    bGlow.addColorStop(1, bet.color + "00");
    ctx.fillStyle = bGlow;
    ctx.globalAlpha = betPulse * p;
    ctx.beginPath();
    ctx.arc(sinkX, betY, betR * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p;
    const bfG = ctx.createRadialGradient(sinkX - betR * 0.3, betY - betR * 0.3, 0, sinkX, betY, betR);
    bfG.addColorStop(0, bet.color + "cc");
    bfG.addColorStop(1, bet.color + "33");
    ctx.fillStyle = bfG;
    ctx.strokeStyle = bet.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(sinkX, betY, betR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // bet amount label inside node
    ctx.fillStyle = C.ink50;
    ctx.font = `bold ${betR > 22 ? 10 : 8}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`$${bet.amount}M`, sinkX, betY);

    // company name
    ctx.font = `${isNarrow ? 8 : 9.5}px "JetBrains Mono", monospace`;
    ctx.fillStyle = bet.color;
    ctx.textBaseline = "bottom";
    ctx.fillText(bet.company, sinkX, betY - betR - 5);

    // outcome label
    const outcomeText = lang === "zh" ? bet.outcome.zh : bet.outcome.en;
    const maxOChars = isNarrow ? 16 : 28;
    const truncOutcome = outcomeText.length > maxOChars ? outcomeText.slice(0, maxOChars - 1) + "…" : outcomeText;
    ctx.font = `${isNarrow ? 7 : 8}px "JetBrains Mono", monospace`;
    ctx.fillStyle = C.ink300 + "cc";
    ctx.textBaseline = "top";
    ctx.fillText(truncOutcome, sinkX, betY + betR + 5);
    ctx.restore();
  });

  /* ── crisis overlay ───────────────────────────────────────────────────── */
  if (isCrisis && progress > 0.4) {
    const crisisAlpha = Math.min((progress - 0.4) / 0.4, 1);
    ctx.save();
    ctx.globalAlpha = crisisAlpha * (0.12 + 0.08 * Math.sin(tickT * 3));
    const crisisG = ctx.createRadialGradient(mx, my, 0, mx, my, Math.max(w, h) * 0.6);
    crisisG.addColorStop(0, C.plasm500 + "80");
    crisisG.addColorStop(1, C.plasm500 + "00");
    ctx.fillStyle = crisisG;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // ZERO annotation
    ctx.save();
    ctx.globalAlpha = crisisAlpha;
    ctx.fillStyle = C.plasm400;
    ctx.font = `bold ${isNarrow ? 20 : 26}px "Fraunces", Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const zeroTxt = lang === "zh" ? "净资产 → $0" : "Net Worth → $0";
    ctx.shadowColor = C.plasm500;
    ctx.shadowBlur = 20;
    ctx.fillText(zeroTxt, mx, h * 0.15);
    ctx.restore();
  }

  /* ── year label ────────────────────────────────────────────────────────── */
  ctx.save();
  ctx.fillStyle = isCrisis ? C.plasm400 : C.steel400;
  ctx.font = `bold ${isNarrow ? 22 : 30}px "Fraunces", Georgia, serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.globalAlpha = 0.18;
  ctx.fillText(String(stage.year), 12, 8);
  ctx.restore();
}

/* ═══════════════════════════════════════════════════════════════════════════
   NET WORTH CHART CANVAS
═══════════════════════════════════════════════════════════════════════════ */
function drawNWChart(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  activeStageIdx: number,
  progress: number,
  tickT: number,
  lang: "en" | "zh"
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = C.void900;
  ctx.fillRect(0, 0, w, h);

  const PAD_L = 12, PAD_R = 20, PAD_T = 14, PAD_B = 28;
  const cw = w - PAD_L - PAD_R;
  const ch = h - PAD_T - PAD_B;

  const years  = NW_POINTS.map(p => p.year);
  const minYear = years[0];
  const maxYear = years[years.length - 1];
  const maxWorth = 500000; // $500B (in $M)

  // log scale transform (log10)
  const toLogY = (val: number) => {
    const safeVal = Math.max(val, 0.01);
    const logMax = Math.log10(maxWorth);
    const logMin = Math.log10(0.01);
    const frac = (Math.log10(safeVal) - logMin) / (logMax - logMin);
    return PAD_T + ch * (1 - frac);
  };

  const toX = (year: number) => PAD_L + ((year - minYear) / (maxYear - minYear)) * cw;

  // axis lines
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 0.5;
  // y gridlines (log scale)
  for (const decade of [0.01, 0.1, 1, 10, 100, 1000, 10000, 100000, 500000]) {
    const gy = toLogY(decade);
    ctx.beginPath(); ctx.moveTo(PAD_L, gy); ctx.lineTo(w - PAD_R, gy); ctx.stroke();
    ctx.fillStyle = C.ink500 + "77";
    ctx.font = "6px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const lbl = decade >= 1000 ? `$${(decade / 1000).toFixed(0)}B` : decade >= 1 ? `$${decade}M` : "";
    if (lbl) ctx.fillText(lbl, 0, gy);
  }
  ctx.restore();

  // determine how many points to render based on active stage
  // Map stage index to approximate NW_POINTS index
  const stageToNWIdx: number[] = [2, 3, 4, 7, 9]; // zip2→1999, paypal→2002, brink→2008, recovery→2012, dominance→2025
  const maxPtIdx = Math.min(stageToNWIdx[activeStageIdx] + 1, NW_POINTS.length);
  // last point transitions with progress
  const renderCount = stageToNWIdx[activeStageIdx];

  // draw the line path up to current reveal
  ctx.save();
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // gradient along the line
  const lineG = ctx.createLinearGradient(PAD_L, 0, w - PAD_R, 0);
  lineG.addColorStop(0,    C.gold500 + "aa");
  lineG.addColorStop(0.55, C.gold400);
  lineG.addColorStop(0.72, C.plasm500);  // the crash
  lineG.addColorStop(0.80, C.iris500);
  lineG.addColorStop(1.0,  C.iris400);
  ctx.strokeStyle = lineG;
  ctx.shadowColor = C.gold400;
  ctx.shadowBlur = 8;

  ctx.beginPath();
  for (let i = 0; i < maxPtIdx && i < NW_POINTS.length; i++) {
    const pt = NW_POINTS[i];
    const x = toX(pt.year);
    const y = toLogY(pt.worth);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  // interpolate partial last segment
  if (maxPtIdx < NW_POINTS.length && progress > 0) {
    const a = NW_POINTS[maxPtIdx - 1];
    const b = NW_POINTS[maxPtIdx];
    const ix = lerp(toX(a.year), toX(b.year), progress);
    const iw = lerp(a.worth, b.worth, progress);
    const iy = toLogY(iw);
    ctx.lineTo(ix, iy);
  }
  ctx.stroke();
  ctx.restore();

  // dots for passed points
  for (let i = 0; i < maxPtIdx && i < NW_POINTS.length; i++) {
    const pt = NW_POINTS[i];
    const x = toX(pt.year);
    const y = toLogY(pt.worth);
    const isCrisis = !!pt.crisis;
    const dotColor = isCrisis ? C.plasm500 : C.gold400;
    const dotR = isCrisis ? 5 : 3.5;
    const pulse = isCrisis ? 0.7 + 0.3 * Math.sin(tickT * 3) : 1;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, dotR * pulse, 0, Math.PI * 2);
    ctx.fillStyle = dotColor;
    ctx.shadowColor = dotColor;
    ctx.shadowBlur = isCrisis ? 14 : 6;
    ctx.fill();
    ctx.restore();
  }

  // x-axis year labels
  ctx.save();
  ctx.fillStyle = C.ink500;
  ctx.font = "6.5px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (const yr of [1995, 1999, 2002, 2008, 2012, 2025]) {
    const x = toX(yr);
    ctx.fillText(String(yr), x, h - PAD_B + 4);
  }
  ctx.restore();

  // crisis annotation
  const crisisX = toX(2008);
  const crisisY = toLogY(0.5);
  ctx.save();
  ctx.fillStyle = C.plasm500;
  ctx.font = `bold 7px "JetBrains Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  if (activeStageIdx >= 2) {
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(tickT * 2.5);
    ctx.fillText("▼ 2008", crisisX, crisisY - 3);
  }
  ctx.restore();

  // chart title
  ctx.save();
  ctx.fillStyle = C.steel400 + "88";
  ctx.font = `7px "JetBrains Mono", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillText(lang === "zh" ? "净资产（对数刻度，百万美元）" : "Net Worth (log scale, $M)", w - PAD_R, 2);
  ctx.restore();
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════════════ */
export default function FounderJourney() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => (lang === "zh" ? zh : en);

  /* ── state ─────────────────────────────────────────────────────────────── */
  const [activeStage, setActiveStage] = useState(0);
  const [showCaveat, setShowCaveat]   = useState(false);

  /* ── refs ─────────────────────────────────────────────────────────────── */
  const sankeyRef   = useRef<HTMLCanvasElement>(null);
  const chartRef    = useRef<HTMLCanvasElement>(null);
  const rafRef      = useRef<number>(0);
  const tickRef     = useRef<number>(0);
  const progressRef = useRef<number>(0);
  const stageRef    = useRef<number>(activeStage);
  const langRef     = useRef<"en" | "zh">(lang);

  useEffect(() => { stageRef.current = activeStage; progressRef.current = 0; }, [activeStage]);
  useEffect(() => { langRef.current = lang; }, [lang]);

  /* ── animation loop ─────────────────────────────────────────────────────── */
  useEffect(() => {
    const sankey  = sankeyRef.current;
    const chart   = chartRef.current;
    if (!sankey || !chart) return;
    const sCtx = sankey.getContext("2d");
    const cCtx = chart.getContext("2d");
    if (!sCtx || !cCtx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!sankey || !chart) return;
      const sr = sankey.getBoundingClientRect();
      sankey.width  = Math.floor(sr.width  * dpr);
      sankey.height = Math.floor(sr.height * dpr);
      sCtx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cr = chart.getBoundingClientRect();
      chart.width  = Math.floor(cr.width  * dpr);
      chart.height = Math.floor(cr.height * dpr);
      cCtx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    let last = 0;
    function tick(ts: number) {
      const dt = Math.min((ts - last) / 1000, 0.05);
      last = ts;
      tickRef.current  += dt;
      progressRef.current = Math.min(progressRef.current + dt * 1.1, 1);

      const sr = sankey!.getBoundingClientRect();
      const cr = chart!.getBoundingClientRect();
      drawSankey(sCtx!, sr.width, sr.height, stageRef.current, progressRef.current, tickRef.current, langRef.current);
      drawNWChart(cCtx!, cr.width, cr.height, stageRef.current, progressRef.current, tickRef.current, langRef.current);

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const stage = STAGES[activeStage];
  const isCrisis = !!stage.crisis;

  const goNext = useCallback(() => {
    setActiveStage(i => Math.min(i + 1, STAGES.length - 1));
  }, []);
  const goPrev = useCallback(() => {
    setActiveStage(i => Math.max(i - 1, 0));
  }, []);

  /* ── stage-level probability tag ────────────────────────────────────────── */
  const probPct = Math.round(stage.probability * 100);
  const probColor = stage.probability < 0.2 ? C.plasm500 : stage.probability < 0.5 ? C.gold500 : C.iris500;

  return (
    <div className="w-full space-y-6">
      {/* ── header ──────────────────────────────────────────────────────────── */}
      <div>
        <p className="label-mono mb-1" style={{ color: C.flux500 }}>
          {L("Theme 07 · Bet Everything Again", "主题 07 · 再次押注一切")}
        </p>
        <h3 className={`display text-2xl md:text-3xl leading-tight mb-2 spark-text ${lang === "zh" ? "zh" : ""}`}>
          {L("The Capital Recycling Machine", "资本再投入机器")}
        </h3>
        <p
          className={`text-sm max-w-2xl leading-relaxed mb-3 ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
        >
          {L(
            "Every exit became the seed capital for a larger, lower-probability bet. The move is structural: not diversification, but re-concentration — staking nearly everything on the next order-of-magnitude mission. Step through the stages to watch capital flow and net worth nearly annihilate in 2008.",
            "每一次退出都成为规模更大、概率更低的下一次赌注的种子资本。这是一种结构性做法：不是分散风险，而是重新集中——将几乎所有筹码押注在下一个数量级的使命上。逐步推进各阶段，观察资本流动与净资产如何在2008年几近归零。"
          )}
        </p>
        <div className="rule-flux h-px rounded" />
      </div>

      {/* ── stage navigator ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        {STAGES.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setActiveStage(i)}
            className="px-3 py-1.5 rounded-lg font-mono text-[0.6rem] tracking-wide border transition-all duration-200"
            style={{
              borderColor: activeStage === i
                ? (s.crisis ? C.plasm500 : C.flux400)
                : "rgba(194,198,212,0.12)",
              background: activeStage === i
                ? (s.crisis ? "rgba(249,115,22,0.14)" : "rgba(239,59,46,0.12)")
                : "transparent",
              color: activeStage === i
                ? (s.crisis ? C.plasm400 : C.flux400)
                : C.ink500,
              boxShadow: activeStage === i
                ? `0 0 16px -4px ${s.crisis ? C.plasm500 : C.flux500}77`
                : undefined,
            }}
          >
            <span className={lang === "zh" ? "zh" : ""}>{s.year}</span>
          </button>
        ))}
      </div>

      {/* ── two-column layout: sankey + chart ──────────────────────────────── */}
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4 items-start">

        {/* ── Sankey canvas ─────────────────────────────────────────────────── */}
        <div
          className="relative rounded-xl overflow-hidden border"
          style={{
            borderColor: isCrisis ? `rgba(249,115,22,0.3)` : `rgba(239,59,46,0.18)`,
            boxShadow: isCrisis
              ? `0 0 60px -16px rgba(249,115,22,0.4)`
              : `0 0 48px -18px rgba(239,59,46,0.3)`,
            background: C.void950,
          }}
        >
          <canvas
            ref={sankeyRef}
            className="block w-full"
            style={{ aspectRatio: "16/9", minHeight: 200 }}
            aria-label={L("Capital flow diagram for stage " + stage.year, stage.year + "年资本流动图")}
          />
          {/* year badge */}
          <div
            className="absolute top-3 right-3 px-2.5 py-1 rounded-md font-mono text-[0.7rem] font-bold"
            style={{
              background: isCrisis ? "rgba(249,115,22,0.18)" : "rgba(239,59,46,0.14)",
              color: isCrisis ? C.plasm400 : C.flux400,
              border: `1px solid ${isCrisis ? C.plasm500 : C.flux500}44`,
            }}
          >
            {stage.year}
          </div>
          {/* probability badge */}
          {stage.bets.length > 0 && (
            <div
              className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[0.65rem]"
              style={{
                background: `${probColor}14`,
                color: probColor,
                border: `1px solid ${probColor}33`,
              }}
            >
              <span className={`w-1.5 h-1.5 rounded-full pulse`} style={{ backgroundColor: probColor }} />
              <span className={lang === "zh" ? "zh" : ""}>{L("~", "~")}{probPct}% {L("success odds", "成功概率")}</span>
            </div>
          )}
        </div>

        {/* ── right: NW chart + annotation ──────────────────────────────────── */}
        <div className="flex flex-col gap-4">
          {/* net worth chart */}
          <div
            className="panel rounded-xl overflow-hidden"
            style={{ borderColor: "rgba(209,164,65,0.15)" }}
          >
            <div className="px-4 pt-3 pb-1">
              <p className="label-mono" style={{ color: C.gold500 }}>
                {L("Personal Net Worth", "个人净资产")}
              </p>
              <p className={`text-[0.62rem] font-mono mt-0.5 ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink500 }}>
                {L("log scale · $M · approx.", "对数刻度 · 百万美元 · 近似值")}
              </p>
            </div>
            <canvas
              ref={chartRef}
              className="block w-full"
              style={{ height: 140 }}
              aria-label={L("Net worth timeline", "净资产时间线")}
            />
          </div>

          {/* current stage net worth */}
          <div
            className={`panel rounded-xl p-4 space-y-2 ${isCrisis ? "panel-plasm" : ""}`}
            style={{
              borderColor: isCrisis ? `rgba(249,115,22,0.35)` : "rgba(209,164,65,0.18)",
              boxShadow: isCrisis ? `0 0 32px -10px rgba(249,115,22,0.5)` : undefined,
            }}
          >
            <div className="flex items-center justify-between">
              <p className="label-mono" style={{ color: isCrisis ? C.plasm500 : C.gold500 }}>
                {L("Net Worth " + stage.year, stage.year + "年净资产")}
              </p>
              {isCrisis && (
                <span className="font-mono text-[0.62rem] px-2 py-0.5 rounded" style={{ background: "rgba(249,115,22,0.18)", color: C.plasm400 }}>
                  {L("⚠ BRINK", "⚠ 危机")}
                </span>
              )}
            </div>
            <p
              className={`display ${isCrisis ? "text-3xl" : "text-2xl"} leading-tight ${lang === "zh" ? "zh" : ""}`}
              style={{ color: isCrisis ? C.plasm400 : C.gold400 }}
            >
              {stage.netWorth >= 1000
                ? `$${(stage.netWorth / 1000).toFixed(0)}B`
                : stage.netWorth >= 1
                ? `$${stage.netWorth}M`
                : `~$${stage.netWorth.toFixed(1)}M`}
            </p>
            {stage.bets.length > 0 && (
              <div className="space-y-1 pt-1">
                <p className="font-mono text-[0.58rem] tracking-widest uppercase" style={{ color: C.ink500 }}>
                  {L("Capital deployed", "资本投入")}
                </p>
                {stage.bets.map(b => (
                  <div key={b.company} className="flex items-center justify-between">
                    <span className={`text-[0.7rem] font-mono ${lang === "zh" ? "zh" : ""}`} style={{ color: b.color }}>
                      {b.company}
                    </span>
                    <span className="font-mono text-[0.7rem]" style={{ color: b.color }}>
                      ${b.amount}M
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── stage annotation ────────────────────────────────────────────────── */}
      <div
        key={stage.id + lang}
        className="panel rounded-xl p-5 space-y-2 rise-in"
        style={{
          borderColor: isCrisis ? `rgba(249,115,22,0.25)` : "rgba(239,59,46,0.15)",
        }}
      >
        <div className="flex items-start gap-3">
          <span
            className="flex-shrink-0 font-mono text-[0.62rem] px-2 py-1 rounded border"
            style={{ borderColor: isCrisis ? C.plasm500 : C.flux500, color: isCrisis ? C.plasm400 : C.flux400, background: isCrisis ? "rgba(249,115,22,0.1)" : "rgba(239,59,46,0.1)" }}
          >
            {stage.year}
          </span>
          <p className={`text-[0.73rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
             style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}>
            {lang === "zh" ? stage.annotation.zh : stage.annotation.en}
          </p>
        </div>
        {stage.bets.map(b => (
          <div key={b.company} className="ml-12 rounded-lg px-3 py-2 flex items-start gap-2"
               style={{ background: `${b.color}0d`, border: `1px solid ${b.color}22` }}>
            <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: b.color }} />
            <div>
              <span className={`font-mono text-[0.65rem] font-bold ${lang === "zh" ? "zh" : ""}`} style={{ color: b.color }}>
                {lang === "zh" ? b.label.zh : b.label.en}
              </span>
              <span className={`font-mono text-[0.63rem] ml-2 ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink500 }}>
                → {lang === "zh" ? b.outcome.zh : b.outcome.en}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ── step controls ───────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={goPrev}
          disabled={activeStage === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-[0.68rem] border transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ borderColor: "rgba(239,59,46,0.3)", color: C.flux400, background: "rgba(239,59,46,0.07)" }}
        >
          ← {L("Previous", "上一步")}
        </button>
        <div className="flex items-center gap-2">
          {STAGES.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setActiveStage(i)}
              className="w-2 h-2 rounded-full transition-all"
              style={{
                background: i === activeStage
                  ? (s.crisis ? C.plasm500 : C.flux400)
                  : "rgba(194,198,212,0.2)",
                transform: i === activeStage ? "scale(1.5)" : "scale(1)",
                boxShadow: i === activeStage ? `0 0 8px ${s.crisis ? C.plasm500 : C.flux400}` : undefined,
              }}
              aria-label={`Stage ${s.year}`}
            />
          ))}
        </div>
        <button
          onClick={goNext}
          disabled={activeStage === STAGES.length - 1}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-[0.68rem] border transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ borderColor: "rgba(239,59,46,0.3)", color: C.flux400, background: "rgba(239,59,46,0.07)" }}
        >
          {L("Next", "下一步")} →
        </button>
      </div>

      {/* ── framing: the pattern ──────────────────────────────────────────────── */}
      <div className="space-y-3">
        <p className="label-mono" style={{ color: C.iris500 }}>
          {L("The Pattern — Re-staking Ambition", "模式——以野心再押注")}
        </p>
        <div className="grid md:grid-cols-3 gap-3">
          {[
            {
              icon: "⟳",
              color: C.gold500,
              title: { en: "Exit → Seed", zh: "退出 → 种子" },
              body: { en: "Every liquidity event was immediately recycled. No diversified portfolio; no conservative wealth preservation. Each exit became the opening stake for the next, larger mission.", zh: "每一次流动性事件都被立即再投入。没有分散化投资组合，没有保守的财富保值。每次退出都成为下一个更大使命的开局筹码。" },
            },
            {
              icon: "↑",
              color: C.plasm500,
              title: { en: "Escalating Ambition", zh: "不断升级的野心" },
              body: { en: "Zip2 was a local-business directory. PayPal changed money. SpaceX and Tesla aimed at civilization-scale problems. Each bet was roughly an order of magnitude more audacious than the last.", zh: "Zip2是本地商业目录。PayPal改变了金融。SpaceX和Tesla瞄准文明级问题。每次押注的野心程度大约比上一次高出一个数量级。" },
            },
            {
              icon: "◈",
              color: C.iris500,
              title: { en: "Lower Probability", zh: "更低的概率" },
              body: { en: "Musk himself said SpaceX had a 10% chance of success and Tesla had maybe a 5% chance. The strategy requires accepting — not ignoring — the probability of total loss.", zh: "马斯克本人表示SpaceX有10%的成功概率，Tesla可能只有5%。这种策略要求接受——而非忽视——全盘失败的可能性。" },
            },
          ].map((card) => (
            <div
              key={card.title.en}
              className="panel rounded-xl p-4 space-y-2"
              style={{ borderColor: `${card.color}20` }}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg" style={{ color: card.color }}>{card.icon}</span>
                <p className={`display text-[0.82rem] ${lang === "zh" ? "zh" : ""}`} style={{ color: card.color }}>
                  {lang === "zh" ? card.title.zh : card.title.en}
                </p>
              </div>
              <p
                className={`text-[0.68rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
              >
                {lang === "zh" ? card.body.zh : card.body.en}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── survivorship caveat — the most important panel ───────────────────── */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: "rgba(249,115,22,0.3)", background: "rgba(249,115,22,0.04)" }}
      >
        <button
          onClick={() => setShowCaveat(v => !v)}
          className="w-full flex items-center justify-between px-5 py-4 text-left transition-colors hover:bg-orange-500/5"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg" style={{ color: C.plasm500 }}>⚠</span>
            <div>
              <p className="label-mono" style={{ color: C.plasm500 }}>
                {L("Survivorship Bias — The Essential Caveat", "幸存者偏差——关键警示")}
              </p>
              <p className={`text-[0.65rem] font-mono mt-0.5 ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink500 }}>
                {L("The strategy you see is the one that worked. Tap to read.", "你看到的策略是成功的那一个。点击阅读。")}
              </p>
            </div>
          </div>
          <span className="font-mono text-sm" style={{ color: C.plasm400 }}>
            {showCaveat ? "↑" : "↓"}
          </span>
        </button>
        {showCaveat && (
          <div className="px-5 pb-5 space-y-3 rise-in">
            <div className="h-px" style={{ background: "rgba(249,115,22,0.2)" }} />
            <p
              className={`text-[0.73rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
            >
              {L(
                "The pattern described here — exit, re-stake everything, bigger mission, near-zero net worth, then recovery — is only legible as a strategy because it produced the world's largest fortune. The exact same sequence of decisions, applied by someone whose companies failed in 2008 (or earlier), would be read as reckless hubris. We have no data on how many founders tried the same approach and went bankrupt quietly.",
                "这里描述的模式——退出、重新押注一切、更大使命、净资产趋近于零、然后复苏——之所以能被读作一种策略，仅仅是因为它造就了世界上最大的财富。完全相同的决策序列，施加于2008年（或更早）公司失败的人，会被解读为鲁莽的傲慢。我们没有关于多少创始人尝试了相同方法却悄然破产的数据。"
              )}
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              {[
                {
                  title: { en: "What Survivorship Bias Hides", zh: "幸存者偏差隐藏了什么" },
                  color: C.plasm500,
                  points: [
                    { en: "Most founders who \"bet everything\" lose everything.", zh: "大多数\"押注一切\"的创始人会失去一切。" },
                    { en: "SpaceX had three Falcon 1 failures; the fourth succeeded. A fifth failure would have been fatal.", zh: "SpaceX猎鹰1号三次失败；第四次成功。第五次失败将是致命的。" },
                    { en: "2008 Tesla's survival was partly circumstantial: a NASA contract; Elon's liquidity from eBay/PayPal was not universal.", zh: "2008年Tesla的生存部分是偶然的：一份NASA合同；马斯克来自eBay/PayPal的流动性并非普遍可得。" },
                  ],
                },
                {
                  title: { en: "What the Strategy Genuinely Shows", zh: "这一策略真正揭示了什么" },
                  color: C.iris400,
                  points: [
                    { en: "Capital recycling into adjacently harder problems is a real pattern — but the base rate of success is extremely low.", zh: "将资本再投入难度递增的问题是一种真实模式——但成功的基础概率极低。" },
                    { en: "The 2008 brink was not heroic narrative: Musk described it as the most painful period of his life.", zh: "2008年的危机并非英雄叙事：马斯克称之为他生命中最痛苦的时期。" },
                    { en: "Prior capital (PayPal fortune) was a prerequisite. The strategy requires having something large enough to re-stake.", zh: "先前的资本（PayPal财富）是前提条件。这种策略需要有足够大的筹码来重新押注。" },
                  ],
                },
              ].map((panel) => (
                <div
                  key={panel.title.en}
                  className="rounded-lg p-3 space-y-2"
                  style={{ background: `${panel.color}0d`, border: `1px solid ${panel.color}22` }}
                >
                  <p className={`font-mono text-[0.65rem] font-bold ${lang === "zh" ? "zh" : ""}`} style={{ color: panel.color }}>
                    {lang === "zh" ? panel.title.zh : panel.title.en}
                  </p>
                  {panel.points.map((pt, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: panel.color }} />
                      <p className={`text-[0.67rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink300 }}>
                        {lang === "zh" ? pt.zh : pt.en}
                      </p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p
              className={`text-[0.68rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink500, fontFamily: lang === "zh" ? undefined : '"Newsreader", serif' }}
            >
              {L(
                "Source: Book of Elon chronology; Ashlee Vance, Elon Musk (2015); SEC filings; Musk interviews 2008–2024. Net-worth figures are approximate. Probability estimates are retrospective reconstructions.",
                "来源：《马斯克之书》年表；Ashlee Vance《硅谷钢铁侠》（2015年）；SEC文件；马斯克2008-2024年采访。净资产数据为近似值。概率估算为事后重建。"
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
