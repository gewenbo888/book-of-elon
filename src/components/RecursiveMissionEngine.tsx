"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useLang, T } from "./lang";
import type { Bi } from "./lang";

/* ══════════════════════════════════════════════════════════════════
   RecursiveMissionEngine — The Recursive Capital-to-Mission Arc
   System closer: steps through 7 stages of Elon Musk's escalating
   re-stake cycle — each win converted into a larger, less-probable
   mission. Stage 7 is speculative and rendered in ember/plasm.
   Teaching point: the move is always "take the proceeds, re-risk
   nearly all on something bigger and less likely." Survivorship
   caveat surfaced throughout.
══════════════════════════════════════════════════════════════════ */

/* ── palette (raw hex for canvas / SVG) ── */
const HEX = {
  flux:   "#ef3b2e",
  flux4:  "#ff6f5e",
  iris:   "#5b8def",
  iris4:  "#93b4ff",
  gold:   "#d9a441",
  gold4:  "#f0c46a",
  gold3:  "#f6dca0",
  plasm:  "#f97316",
  plasm4: "#fdaa5e",
  steel:  "#9aa0b4",
  steel4: "#c2c6d4",
  void9:  "#08080a",
  void8:  "#14141a",
  void7:  "#1d1d26",
  void6:  "#2a2a37",
  ink3:   "#adadbe",
  ink5:   "#71717f",
} as const;

/* ── stage definitions ── */
interface Stage {
  id: string;
  num: number;
  era: Bi;
  name: Bi;
  stake: Bi;       // what was staked
  unlock: Bi;      // capital/outcome unlocked
  nextMission: Bi; // what the proceeds were re-risked on
  improbability: number; // 0–1 scale — rising across stages
  speculative?: true;
  brink?: true;    // the 2008 near-termination
}

const STAGES: Stage[] = [
  {
    id: "zip2",
    num: 1,
    era: { en: "1995 – 1999", zh: "1995—1999 年" },
    name: { en: "Zip2", zh: "Zip2" },
    stake: {
      en: "First company — city-guide software for newspapers. Staked: Elon's time, $28K savings, a rented office.",
      zh: "第一家公司——为报纸提供城市指南软件。押注：时间、2.8 万美元积蓄、一间租来的办公室。",
    },
    unlock: {
      en: "Compaq acquired Zip2 for $307M. Personal take: ~$22M.",
      zh: "康柏以 3.07 亿美元收购 Zip2。个人所得：约 2200 万美元。",
    },
    nextMission: {
      en: "Internet banking — the entire $22M re-staked on X.com, at a time when online finance was widely considered dangerous and fringe.",
      zh: "互联网银行——全部 2200 万美元再次押注于 X.com。彼时，在线金融普遍被视为危险且边缘。",
    },
    improbability: 0.22,
  },
  {
    id: "paypal",
    num: 2,
    era: { en: "1999 – 2002", zh: "1999—2002 年" },
    name: { en: "X.com → PayPal", zh: "X.com → PayPal" },
    stake: {
      en: "Staked the Zip2 proceeds on internet banking. X.com merged into PayPal; eBay acquired PayPal for $1.5B.",
      zh: "将 Zip2 所得押注于互联网银行。X.com 合并为 PayPal，随后 eBay 以 15 亿美元收购 PayPal。",
    },
    unlock: {
      en: "Personal take: ~$170M after tax.",
      zh: "个人税后所得：约 1.7 亿美元。",
    },
    nextMission: {
      en: "Rockets AND electric cars — simultaneously. Both were widely judged near-impossible. Near the entirety of the $170M divided between SpaceX and Tesla.",
      zh: "火箭与电动汽车——同时押注。两者均被普遍认为几乎不可能。1.7 亿美元的绝大部分被分拨给 SpaceX 和特斯拉。",
    },
    improbability: 0.44,
  },
  {
    id: "spacex-tesla",
    num: 3,
    era: { en: "2002 – 2008", zh: "2002—2008 年" },
    name: { en: "SpaceX + Tesla", zh: "SpaceX + 特斯拉" },
    stake: {
      en: "Nearly all of the PayPal fortune split between a private rocket company and an electric car start-up — two industries where no new entrant had ever survived.",
      zh: "PayPal 所得几乎全部拆分给一家私人火箭公司和一家电动汽车初创公司——在这两个行业，从未有新进入者存活过。",
    },
    unlock: {
      en: "First Falcon 1 orbital success (Sep 2008). Tesla Series A & B closed. The arc survived — barely.",
      zh: "猎鹰 1 号首次入轨成功（2008 年 9 月）。特斯拉 A 轮与 B 轮融资完成。这条弧线勉强存活。",
    },
    nextMission: {
      en: "Scale both companies through the brink — and pour in the last reserves to do it.",
      zh: "在悬崖边缘推动两家公司规模化——为此倾尽最后储备。",
    },
    improbability: 0.63,
  },
  {
    id: "brink-2008",
    num: 4,
    era: { en: "2008", zh: "2008 年" },
    name: { en: "The 2008 Brink", zh: "2008 年的悬崖边缘" },
    stake: {
      en: "The last of the fortune. Both companies simultaneously on the edge of bankruptcy. Falcon 1 had failed three times. Tesla could not make payroll.",
      zh: "所有财富的最后一分。两家公司同时濒临破产。猎鹰 1 号已三次失败。特斯拉发不出工资。",
    },
    unlock: {
      en: "Falcon 1 reached orbit on the fourth attempt (Sep 2008). Tesla closed a $40M funding round on Christmas Eve 2008. The recursion did not terminate.",
      zh: "猎鹰 1 号在第四次尝试中入轨（2008 年 9 月）。特斯拉在 2008 年平安夜完成 4000 万美元融资。这场递归没有终止。",
    },
    nextMission: {
      en: "Scale SpaceX on a NASA COTS contract. Launch Model S. Prove both can become dominant.",
      zh: "凭借 NASA COTS 合同扩大 SpaceX 规模。发布 Model S。证明两者都能成为主导者。",
    },
    improbability: 0.78,
    brink: true,
  },
  {
    id: "scale-up",
    num: 5,
    era: { en: "2012 – 2021", zh: "2012—2021 年" },
    name: { en: "The Scale-Up", zh: "规模化" },
    stake: {
      en: "The companies themselves — compounding equity in SpaceX and Tesla as both scaled. Model S launched 2012. Falcon 9 first stage landed 2015. Model 3 became world's best-selling EV.",
      zh: "公司本身——在 SpaceX 和特斯拉均实现规模化之际持续叠加股权。Model S 于 2012 年发布。猎鹰 9 号一级于 2015 年着陆回收。Model 3 成为全球最畅销电动车。",
    },
    unlock: {
      en: "By 2021 Musk became world's richest person. Tesla market cap > $1T. SpaceX valued > $100B. The bets compounded.",
      zh: "到 2021 年，马斯克成为全球首富。特斯拉市值超过 1 万亿美元。SpaceX 估值超过 1000 亿美元。押注叠加兑现。",
    },
    nextMission: {
      en: "Leverage the compounded capital to fund a portfolio of civilisational-scale missions — each larger and less probable than the last.",
      zh: "以叠加的资本支撑一组文明规模的使命组合——每一项都比上一项更宏大、也更不可能实现。",
    },
    improbability: 0.55,
  },
  {
    id: "portfolio",
    num: 6,
    era: { en: "2016 – present", zh: "2016 年至今" },
    name: { en: "Portfolio of Missions", zh: "使命组合" },
    stake: {
      en: "Time, reputation, and capital distributed across Neuralink (brain-computer interface), Starlink (global satellite internet), xAI (AGI), and Tesla Energy — each a decade-scale bet.",
      zh: "时间、声誉与资本分布于 Neuralink（脑机接口）、Starlink（全球卫星互联网）、xAI（通用人工智能）和特斯拉能源——每一项都是十年尺度的押注。",
    },
    unlock: {
      en: "Starlink: >6,000 satellites, operational revenue. Neuralink: first human implant 2024. xAI: Grok launched. Tesla Energy: fastest-growing segment.",
      zh: "Starlink：超 6000 颗卫星，产生运营收入。Neuralink：2024 年首例人体植入。xAI：Grok 发布。特斯拉能源：增速最快的业务板块。",
    },
    nextMission: {
      en: "All roads lead to Mars — and sustainable abundance on Earth. The terminal recursion.",
      zh: "所有道路通向火星——以及地球上的可持续丰盛。这是这场递归的终点。",
    },
    improbability: 0.82,
  },
  {
    id: "terminal",
    num: 7,
    era: { en: "ongoing → open horizon", zh: "进行中 → 开放的地平线" },
    name: { en: "The Terminal Mission", zh: "终极使命" },
    stake: {
      en: "Everything — the remaining fortune, the companies, the attention of the world's richest person — on making humanity multiplanetary and abundance sustainable.",
      zh: "一切——剩余财富、所有公司、全球最富有者的全部注意力——押注于让人类成为多行星物种，让丰盛得以持续。",
    },
    unlock: {
      en: "Starship: target crewed Mars landing 2030s. Outcome genuinely open. This stage has no 'unlock' yet — it is the unfinished arc.",
      zh: "星舰：目标于 2030 年代实现载人登陆火星。结果真正开放。这一阶段尚无『收益』——它是未完成的弧线。",
    },
    nextMission: {
      en: "Unknown. If Mars is colonised, the recursion presumably continues on a civilisational rather than personal scale. ⚠ Speculative.",
      zh: "未知。若火星成功殖民，这场递归大概将在文明而非个人的尺度上延续。⚠ 推测性。",
    },
    improbability: 0.94,
    speculative: true,
  },
];

/* ── engine narrative states keyed on arc progress ── */
interface EngineState { min: number; title: Bi; body: Bi; }
const ENGINE_STATES: EngineState[] = [
  {
    min: 0,
    title: { en: "The first stake", zh: "第一次押注" },
    body: {
      en: "The pattern starts small: a first company, a first exit, a first re-stake. At Zip2 the capital at risk was modest — $22M — but the move was already canonical: liquidate the win entirely and re-deploy it on something bigger.",
      zh: "这个模式从小处开始：第一家公司，第一次退出，第一次再押注。在 Zip2 阶段，风险资本规模尚小——2200 万美元——但这个动作已然典型：将收益全部变现，再全部押注于更宏大的事业。",
    },
  },
  {
    min: 0.14,
    title: { en: "Compounding the re-stake", zh: "叠加再押注" },
    body: {
      en: "PayPal transformed $22M into $170M — nearly an 8× multiple. A rational actor diversifies at this point. Instead, the $170M went to rockets and electric cars simultaneously: two industries that had destroyed every challenger for decades.",
      zh: "PayPal 将 2200 万美元变成了 1.7 亿美元——接近 8 倍的回报。一个理性的行为者在此刻会选择分散投资。然而，1.7 亿美元同时押注了火箭和电动汽车：两个几十年来摧毁了每一位挑战者的行业。",
    },
  },
  {
    min: 0.29,
    title: { en: "Near-termination", zh: "近乎终止" },
    body: {
      en: "In 2008 the recursion almost terminated. Both companies were simultaneously on the edge of bankruptcy. The lesson survivorship bias hides: this exact strategy, run by thousands of founders with the same conviction, mostly ends here — in a bankruptcy we never hear about.",
      zh: "2008 年，这场递归几乎终止。两家公司同时濒临破产。幸存者偏差掩盖了这样一个教训：同样的策略，由成千上万抱有同等信念的创始人执行，大多数都终结于此——以一场我们从未听说过的破产告终。",
    },
  },
  {
    min: 0.44,
    title: { en: "The compounding machine", zh: "复利机器" },
    body: {
      en: "After 2008 the bets compound rather than terminate. Reusable rockets arrive. The Model 3 reaches mass market. By 2021 the capital base is so large that the individual re-stake logic gives way to a portfolio: multiple civilisational-scale bets running in parallel.",
      zh: "2008 年之后，押注开始叠加而非终止。可回收火箭到来。Model 3 进入大众市场。到 2021 年，资本基础已大到足以让个人再押注的逻辑让位于一个组合：多项文明规模的押注同时运行。",
    },
  },
  {
    min: 0.65,
    title: { en: "The portfolio phase", zh: "组合阶段" },
    body: {
      en: "Neuralink, Starlink, xAI, Tesla Energy — each is a decade-scale bet, each individually improbable. The move is now diversified re-staking: the proceeds of SpaceX and Tesla fund a second generation of missions, each harder than the last.",
      zh: "Neuralink、Starlink、xAI、特斯拉能源——每一项都是十年尺度的押注，每一项单独看都不太可能成功。这个动作现在是分散化的再押注：SpaceX 和特斯拉的收益资助了第二代使命，每一项都比上一项更难。",
    },
  },
  {
    min: 0.85,
    title: { en: "The open arc", zh: "开放的弧线" },
    body: {
      en: "The terminal mission is genuinely unfinished — and genuinely speculative. Mars colonisation may or may not happen on any human timeline. What the arc reveals is a coherent logic: each win was not taken; it was converted into a larger bet at higher improbability. Whether this is genius or survivorship — or both — is the question the book leaves open.",
      zh: "终极使命是真正未完成的——也是真正推测性的。火星殖民可能在任何人类时间线上发生，也可能不会。这条弧线揭示的是一种连贯的逻辑：每一次胜利都没有被兑现，而是被转化为更大的、更不可能成功的押注。这究竟是天才还是幸存者偏差——抑或两者兼而有之——是这本书留下的悬而未决的问题。",
    },
  },
];

/* ── canvas dimensions ── */
const W = 440;
const H = 340;

/* deterministic seeded value (no Math.random in render) */
function seededVal(x: number, seed: number): number {
  const s = Math.sin(x * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/* colour for stage index */
function stageColor(i: number): string {
  if (i >= 6) return HEX.plasm;    // terminal / speculative
  if (i === 3) return HEX.flux;    // 2008 brink — danger red
  if (i >= 4) return HEX.iris;     // scale-up / portfolio
  return HEX.gold;                  // early capital stages
}

/* draw the mission-arc visualisation */
function drawArc(
  ctx: CanvasRenderingContext2D,
  stageIdx: number,
  progress: number,
  tick: number,
): void {
  const n = STAGES.length; // 7
  const specStart = 6;     // stage 6 (0-indexed) is speculative

  ctx.clearRect(0, 0, W, H);

  /* ── background micro-grid ── */
  ctx.strokeStyle = "rgba(239,59,46,0.035)";
  ctx.lineWidth = 0.5;
  for (let x = 0; x < W; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  /* ── layout ── */
  const leftPad = 48;
  const rightPad = 16;
  const topPad = 18;
  const botPad = 46;
  const bw = W - leftPad - rightPad;
  const bh = H - topPad - botPad;

  /* ── improbability curve overlay (dotted arc rising left→right) ── */
  ctx.save();
  ctx.setLineDash([2, 6]);
  ctx.strokeStyle = HEX.steel + "22";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let px = 0; px <= bw; px += 2) {
    const t = px / bw;
    const probY = topPad + bh - bh * (0.18 + 0.76 * (t * t));
    if (px === 0) ctx.moveTo(leftPad + px, probY);
    else ctx.lineTo(leftPad + px, probY);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  /* ── stage bands ── */
  for (let i = 0; i < n; i++) {
    const isSpec = i >= specStart;
    const isBrink = STAGES[i].brink;
    const bandH = bh / n;
    const by = topPad + (n - 1 - i) * bandH;

    let fill = 0;
    if (i < stageIdx) fill = 1;
    else if (i === stageIdx) fill = progress;

    if (fill <= 0) continue;

    const col = stageColor(i);

    /* gradient fill */
    const grad = ctx.createLinearGradient(leftPad, 0, leftPad + bw * fill, 0);
    grad.addColorStop(0, col + "33");
    grad.addColorStop(0.5, col + "99");
    grad.addColorStop(1, col + "ee");
    ctx.fillStyle = grad;
    ctx.fillRect(leftPad, by + 2, bw * fill, bandH - 4);

    /* brink stage — pulsing danger overlay */
    if (isBrink && fill > 0) {
      const pulse = 0.18 + 0.12 * Math.sin(tick * 0.08);
      ctx.fillStyle = `rgba(239,59,46,${pulse})`;
      ctx.fillRect(leftPad, by + 2, bw * fill, bandH - 4);
    }

    /* speculative dashed overlay */
    if (isSpec && fill > 0) {
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = col + "55";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(leftPad + 1, by + 3, bw * fill - 2, bandH - 6);
      ctx.setLineDash([]);
    }

    /* leading-edge glow on active stage */
    if (i === stageIdx && fill > 0.02) {
      const ex = leftPad + bw * fill;
      const eglow = ctx.createLinearGradient(ex - 20, 0, ex + 8, 0);
      eglow.addColorStop(0, col + "00");
      eglow.addColorStop(1, col + "ff");
      ctx.fillStyle = eglow;
      ctx.fillRect(ex - 20, by + 2, 28, bandH - 4);
    }

    /* flowing dashes for active stage */
    if (i === stageIdx && fill > 0.05) {
      const phase = (tick * 0.45) % 26;
      ctx.setLineDash([5, 8]);
      ctx.lineDashOffset = -phase;
      ctx.strokeStyle = col + "88";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(leftPad, by + bandH / 2);
      ctx.lineTo(leftPad + bw * fill, by + bandH / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  /* ── y-axis stage numbers ── */
  ctx.font = "10px 'JetBrains Mono', monospace";
  ctx.textAlign = "right";
  for (let i = 0; i < n; i++) {
    const bandH = bh / n;
    const cy = topPad + (n - 1 - i) * bandH + bandH / 2 + 3.5;
    const active = i <= stageIdx;
    const col = stageColor(i);
    ctx.fillStyle = active ? col + "ff" : HEX.ink5;
    ctx.fillText(`${i + 1}`, leftPad - 6, cy);
  }

  /* ── animated sparks on active stage band ── */
  if (stageIdx < n) {
    const col = stageColor(stageIdx);
    const bandH = bh / n;
    const by = topPad + (n - 1 - stageIdx) * bandH;
    const maxX = leftPad + bw * Math.max(0.05, progress);
    for (let s = 0; s < 6; s++) {
      const t = (tick + s * 7) % 60;
      const sx = leftPad + (t / 60) * (maxX - leftPad);
      const sy = by + bandH / 2 + (seededVal(s, tick * 0.01) - 0.5) * (bandH * 0.55);
      const r = 1.2 + seededVal(s + 3, tick * 0.02) * 2;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = col + "cc";
      ctx.fill();
    }
  }

  /* ── improbability scale markers ── */
  const improbX = leftPad + bw;
  ctx.textAlign = "right";
  ctx.font = "8px 'JetBrains Mono', monospace";
  for (let i = 0; i < n; i++) {
    const bandH = bh / n;
    const cy = topPad + (n - 1 - i) * bandH + bandH / 2 + 3;
    const imp = STAGES[i].improbability;
    const col = stageColor(i);
    const active = i <= stageIdx;
    ctx.fillStyle = active ? col + "bb" : HEX.ink5 + "55";
    ctx.fillText(`${Math.round(imp * 100)}%`, improbX, cy);
  }

  /* ── bottom zone labels ── */
  const phaseY = H - botPad + 14;
  ctx.textAlign = "left";
  ctx.font = "8px 'JetBrains Mono', monospace";
  ctx.fillStyle = HEX.gold + "aa";
  ctx.fillText("CAPITAL", leftPad, phaseY);
  const midX = leftPad + bw * (3 / n);
  ctx.fillStyle = HEX.flux + "aa";
  ctx.fillText("BRINK", midX, phaseY);
  const scaleX = leftPad + bw * (4.4 / n);
  ctx.fillStyle = HEX.iris + "aa";
  ctx.fillText("SCALE →", scaleX, phaseY);

  /* secondary label line — improbability axis */
  const phaseY2 = H - botPad + 26;
  ctx.textAlign = "right";
  ctx.fillStyle = HEX.steel + "66";
  ctx.font = "7px 'JetBrains Mono', monospace";
  ctx.fillText("improbability →", leftPad + bw, phaseY2);

  /* ── speculative zone marker ── */
  const specBandTop = topPad + (n - 1 - (specStart - 1)) * (bh / n);
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = HEX.plasm + "44";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftPad, specBandTop);
  ctx.lineTo(leftPad + bw, specBandTop);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "right";
  ctx.fillStyle = HEX.plasm + "99";
  ctx.font = "8px 'JetBrains Mono', monospace";
  ctx.fillText("▲ SPECULATIVE", leftPad + bw - 56, specBandTop - 3);

  /* ── top label ── */
  ctx.textAlign = "center";
  ctx.fillStyle = HEX.flux4 + "99";
  ctx.font = "9px 'JetBrains Mono', monospace";
  ctx.fillText("CAPITAL → MISSION RE-STAKE ARC", W / 2, 11);
}

/* ─────────────────────────────────────────────────────────────────
   Component
───────────────────────────────────────────────────────────────── */
export default function RecursiveMissionEngine() {
  const { lang } = useLang();

  const [stageIdx, setStageIdx] = useState(0);
  const [sweepProg, setSweepProg] = useState(0);
  const [running, setRunning] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const tickRef = useRef(0);
  const runRef = useRef(false);
  const stageRef = useRef(stageIdx);
  const sweepRef = useRef(sweepProg);

  stageRef.current = stageIdx;
  sweepRef.current = sweepProg;

  const totalStages = STAGES.length;
  const mastery = (stageIdx + sweepProg) / totalStages;

  let engineState = ENGINE_STATES[0];
  for (const s of ENGINE_STATES) if (mastery >= s.min) engineState = s;

  /* canvas draw loop */
  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    tickRef.current += 1;
    drawArc(ctx, stageRef.current, sweepRef.current, tickRef.current);
    rafRef.current = requestAnimationFrame(renderFrame);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(renderFrame);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [renderFrame]);

  /* auto-advance */
  const startRun = useCallback(() => {
    if (runRef.current) return;
    runRef.current = true;
    setRunning(true);

    let startStage = stageRef.current;
    let startSweep = sweepRef.current;
    if (startStage >= totalStages - 1 && startSweep >= 0.99) {
      startStage = 0;
      startSweep = 0;
      setStageIdx(0);
      setSweepProg(0);
    }

    const stageDurMs = 420;
    const totalMs = stageDurMs * (totalStages - startStage - startSweep);
    const startT = performance.now();

    const step = (now: number) => {
      if (!runRef.current) return;
      const elapsed = now - startT;
      const totalProgress = startSweep + elapsed / stageDurMs;
      const clampedTotal = Math.min(totalProgress, totalStages - startStage);
      const newStage = Math.min(totalStages - 1, startStage + Math.floor(clampedTotal));
      const newSweep =
        newStage < totalStages - 1
          ? clampedTotal - Math.floor(clampedTotal)
          : 1;

      setStageIdx(newStage);
      setSweepProg(newSweep);

      if (elapsed < totalMs - stageDurMs * startSweep) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setStageIdx(totalStages - 1);
        setSweepProg(1);
        runRef.current = false;
        setRunning(false);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [totalStages]);

  /* step forward / backward */
  const stepStage = useCallback(
    (dir: 1 | -1) => {
      if (runRef.current) { runRef.current = false; setRunning(false); }
      setStageIdx((prev) => {
        const next = Math.max(0, Math.min(totalStages - 1, prev + dir));
        setSweepProg(dir > 0 ? 1 : 0);
        return next;
      });
    },
    [totalStages],
  );

  const resetAll = useCallback(() => {
    runRef.current = false;
    setRunning(false);
    setStageIdx(0);
    setSweepProg(0);
  }, []);

  const currentStage = STAGES[stageIdx];
  const isSpeculative = !!currentStage.speculative;
  const isBrink = !!currentStage.brink;

  /* colour classification */
  const stageColorKey =
    isSpeculative
      ? "plasm"
      : isBrink
      ? "flux"
      : stageIdx >= 4
      ? "iris"
      : "gold";

  const stageBorderCls =
    stageColorKey === "plasm"
      ? "border-plasm-500/40 bg-plasm-500/[0.07]"
      : stageColorKey === "flux"
      ? "border-flux-500/40 bg-flux-500/[0.08]"
      : stageColorKey === "iris"
      ? "border-iris-500/30 bg-iris-500/[0.07]"
      : "border-gold-500/30 bg-gold-500/[0.07]";

  const stageTextCls =
    stageColorKey === "plasm"
      ? "plasm-text"
      : stageColorKey === "flux"
      ? "flux-glow"
      : stageColorKey === "iris"
      ? "iris-text"
      : "gold-text";

  const stageDotCls =
    stageColorKey === "plasm"
      ? "bg-plasm-500"
      : stageColorKey === "flux"
      ? "bg-flux-500"
      : stageColorKey === "iris"
      ? "bg-iris-500"
      : "bg-gold-500";

  /* improbability bar colour */
  const improbPct = Math.round(currentStage.improbability * 100);
  const improbColor =
    currentStage.improbability > 0.8
      ? HEX.plasm
      : currentStage.improbability > 0.6
      ? HEX.flux
      : currentStage.improbability > 0.4
      ? HEX.iris
      : HEX.gold;

  return (
    <div className="panel rounded-2xl p-5 md:p-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-center">

        {/* ── canvas ── */}
        <div className="relative mx-auto w-full max-w-[440px]">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="w-full rounded-lg"
            style={{ background: HEX.void9 }}
            aria-label={
              lang === "zh"
                ? "资本转化为使命的递归弧线图"
                : "capital to mission re-stake arc"
            }
          />

          {/* stage pill overlay */}
          <div className="pointer-events-none absolute left-2 top-2">
            <div
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.58rem] uppercase tracking-[0.13em] backdrop-blur-sm ${stageBorderCls} ${stageTextCls}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${stageDotCls} pulse`} />
              <span
                key={`st-${stageIdx}-${lang}`}
                className={`lang-fade ${lang === "zh" ? "zh" : ""}`}
              >
                {lang === "zh"
                  ? `第 ${currentStage.num} 阶段`
                  : `Stage ${currentStage.num} / ${totalStages}`}
              </span>
            </div>
          </div>

          {/* improbability badge */}
          <div className="pointer-events-none absolute right-2 top-2">
            <div className="flex items-center gap-1 rounded-full border border-void-600/80 bg-void-900/80 px-2 py-1 font-mono text-[0.58rem] backdrop-blur-sm">
              <span className="text-ink-500">{lang === "zh" ? "不可能性" : "improbability"}</span>
              <span
                key={`imp-${stageIdx}`}
                className="font-bold lang-fade"
                style={{ color: improbColor }}
              >
                {improbPct}%
              </span>
            </div>
          </div>
        </div>

        {/* ── right panel ── */}
        <div>

          {/* progress bar */}
          <div className="flex items-center justify-between">
            <div className="label-mono">
              {lang === "zh" ? "使命递归进程" : "mission recursion"}
            </div>
            <div className="display text-3xl flux-glow">
              {Math.round(mastery * 100)}%
            </div>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-void-700">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${mastery * 100}%`,
                background:
                  "linear-gradient(90deg,#d9a441,#ef3b2e,#ff6f5e,#5b8def,#f97316)",
              }}
            />
          </div>

          {/* current stage card */}
          <div
            key={`sc-${stageIdx}-${lang}`}
            className={`mt-5 rounded-xl border p-5 lang-fade ${stageBorderCls}`}
          >
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <div className={`display text-xl ${stageTextCls}`}>
                <span
                  key={`sn-${stageIdx}-${lang}`}
                  className={`lang-fade ${lang === "zh" ? "zh" : ""}`}
                >
                  <T v={currentStage.name} />
                </span>
              </div>
              <div className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink-500 shrink-0">
                <T v={currentStage.era} />
              </div>
            </div>

            {/* status badges */}
            <div className="mt-2 flex flex-wrap gap-2">
              {isSpeculative && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-plasm-500/40 bg-plasm-500/10 px-2 py-0.5">
                  <span className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-plasm-400">
                    {lang === "zh" ? "⚠ 推测性" : "⚠ speculative"}
                  </span>
                </div>
              )}
              {isBrink && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-flux-500/50 bg-flux-500/10 px-2 py-0.5">
                  <span className={`h-1.5 w-1.5 rounded-full bg-flux-500 pulse`} />
                  <span className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-flux-400">
                    {lang === "zh" ? "⚡ 悬崖边缘" : "⚡ near-bankruptcy"}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-3 space-y-2.5">
              <div className="flex gap-2 text-sm leading-snug">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink-500 shrink-0 mt-0.5 w-12">
                  {lang === "zh" ? "押注" : "stake"}
                </span>
                <span className={`text-ink-300 ${lang === "zh" ? "zh" : ""}`}>
                  <T v={currentStage.stake} />
                </span>
              </div>
              <div className="flex gap-2 text-sm leading-snug">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink-500 shrink-0 mt-0.5 w-12">
                  {lang === "zh" ? "收益" : "unlock"}
                </span>
                <span className={`${stageTextCls} text-sm leading-snug ${lang === "zh" ? "zh" : ""}`}>
                  <T v={currentStage.unlock} />
                </span>
              </div>
              <div className="flex gap-2 text-sm leading-snug">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink-500 shrink-0 mt-0.5 w-12">
                  {lang === "zh" ? "下注" : "re-stake"}
                </span>
                <span className={`text-ink-300 ${lang === "zh" ? "zh" : ""}`}>
                  <T v={currentStage.nextMission} />
                </span>
              </div>
            </div>

            {/* improbability meter */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink-500">
                  {lang === "zh" ? "成功不可能性" : "improbability at stake"}
                </span>
                <span
                  className="font-mono text-[0.62rem] font-bold"
                  style={{ color: improbColor }}
                >
                  {improbPct}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-void-700">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${currentStage.improbability * 100}%`,
                    background: `linear-gradient(90deg, ${HEX.gold}, ${improbColor})`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* engine narrative */}
          <div
            key={`es-${engineState.title.en}-${lang}`}
            className="mt-4 rounded-xl border border-void-600 bg-void-800/50 p-4 lang-fade"
          >
            <div className="display text-base text-ink-300">
              <T v={engineState.title} />
            </div>
            <p className={`mt-1.5 text-sm leading-relaxed text-ink-500 ${lang === "zh" ? "zh" : ""}`}>
              <T v={engineState.body} />
            </p>
          </div>

          {/* stage stepper dots */}
          <div className="mt-5">
            <div className="flex items-center justify-between font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ink-500 mb-2">
              <span>{lang === "zh" ? "选择阶段" : "stage"}</span>
              <span className={stageTextCls}>{stageIdx + 1} / {totalStages}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STAGES.map((st, i) => {
                const isS = !!st.speculative;
                const isB = !!st.brink;
                const isCur = i === stageIdx;
                const colKey =
                  isS ? "plasm" : isB ? "flux" : i >= 4 ? "iris" : "gold";
                return (
                  <button
                    key={st.id}
                    onClick={() => {
                      if (runRef.current) { runRef.current = false; setRunning(false); }
                      setStageIdx(i);
                      setSweepProg(1);
                    }}
                    className={`h-7 w-7 rounded font-mono text-[0.62rem] transition
                      ${isCur
                        ? colKey === "plasm"
                          ? "bg-plasm-500/25 border border-plasm-500/60 text-plasm-400"
                          : colKey === "flux"
                          ? "bg-flux-500/25 border border-flux-500/60 text-flux-400"
                          : colKey === "iris"
                          ? "bg-iris-500/25 border border-iris-500/60 text-iris-400"
                          : "bg-gold-500/25 border border-gold-500/60 text-gold-400"
                        : isS
                          ? "border border-dashed border-plasm-500/30 text-ink-500 hover:border-plasm-500/60 hover:text-plasm-400"
                          : isB
                          ? "border border-dashed border-flux-500/30 text-ink-500 hover:border-flux-500/60 hover:text-flux-400"
                          : "border border-void-600 text-ink-500 hover:border-gold-500/40 hover:text-gold-400"
                      }`}
                    aria-label={`Stage ${i + 1}`}
                    aria-pressed={isCur}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* controls */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={startRun}
              disabled={running}
              className="rounded-full border border-flux-500/50 bg-flux-500/10 px-5 py-2 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-flux-400 transition hover:bg-flux-500/20 disabled:opacity-40"
            >
              {running
                ? lang === "zh" ? "运行中…" : "running…"
                : lang === "zh" ? "▶ 运行引擎" : "▶ run engine"}
            </button>
            <button
              onClick={() => stepStage(-1)}
              disabled={stageIdx === 0}
              className="rounded-full border border-ink-100/15 px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-400 transition hover:text-flux-400 disabled:opacity-30"
            >
              ‹ {lang === "zh" ? "上一阶段" : "prev"}
            </button>
            <button
              onClick={() => stepStage(1)}
              disabled={stageIdx === totalStages - 1}
              className="rounded-full border border-ink-100/15 px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-400 transition hover:text-flux-400 disabled:opacity-30"
            >
              {lang === "zh" ? "下一阶段" : "next"} ›
            </button>
            <button
              onClick={resetAll}
              className="rounded-full border border-ink-100/15 px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-400 transition hover:text-flux-400"
            >
              {lang === "zh" ? "重置" : "reset"}
            </button>
          </div>

          {/* survivorship caveat */}
          <div className="mt-5 border-t border-void-700 pt-4">
            <p className={`text-xs leading-relaxed text-ink-500 italic ${lang === "zh" ? "zh" : ""}`}>
              {lang === "zh"
                ? "幸存者偏差警示：这个策略的逻辑是清晰的，但我们只看到了它成功的版本。成千上万抱有同等信念的创始人执行了相同的动作——并以我们从未听说过的破产告终。本书呈现的是弧线；读者应自行保持对结构性运气的意识。"
                : "Survivorship caveat: the logic of this strategy is clear, but we only see the version that worked. Thousands of founders with equal conviction executed the same move — and ended in bankruptcies we never hear about. This book presents the arc; the structural role of luck is left to the reader to weigh."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
