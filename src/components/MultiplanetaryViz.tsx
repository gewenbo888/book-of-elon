"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useLang } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   MultiplanetaryViz
   Theme 08 — On Behalf of Humanity: Abundance + Multiplanetary

   Part 1: Heliocentric transfer orbit canvas — Earth → Mars, slow orbital
           animation, glowing Hohmann-ish transfer arc.
   Part 2: Abundance Ladder — 4 clickable civilisational thesis pillars.
   Part 3: Critical panel — timeline slippage, promissory framing, founder
           alignment question.
═══════════════════════════════════════════════════════════════════════════ */

/* ─── palette — matches globals.css contract ─── */
const C = {
  void950:  "#08080a",
  void900:  "#0d0d11",
  void800:  "#14141a",
  void700:  "#1d1d26",
  // flux — Mars / transfer arc
  flux500:  "#ef3b2e",
  flux400:  "#ff6f5e",
  // iris — Earth / orbits / steel-blue
  iris500:  "#5b8def",
  iris400:  "#93b4ff",
  // gold — sun / abundance
  gold500:  "#d9a441",
  gold400:  "#f0c46a",
  // plasm — critical / ember
  plasm500: "#f97316",
  plasm400: "#fdaa5e",
  // steel
  steel500: "#9aa0b4",
  steel400: "#c2c6d4",
  // ink
  ink50:    "#f6f6f8",
  ink300:   "#adadbe",
  ink500:   "#71717f",
} as const;

/* ─── deterministic pseudo-noise (no Math.random in render) ─── */
function dNoise(seed: number, t: number): number {
  const x = Math.sin(seed * 127.1 + t * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/* ═══════════════════════════════════════════════════════════════════
   STAR FIELD — deterministic background stars
═══════════════════════════════════════════════════════════════════ */
interface Star {
  x: number; // 0..1 fraction
  y: number;
  r: number;
  brightness: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

const STARS: Star[] = Array.from({ length: 90 }, (_, i) => ({
  x:            dNoise(i * 3 + 0, 0),
  y:            dNoise(i * 3 + 1, 0),
  r:            0.6 + dNoise(i * 3 + 2, 0) * 1.2,
  brightness:   0.2 + dNoise(i * 7 + 3, 0) * 0.65,
  twinkleSpeed: 0.4 + dNoise(i * 5 + 4, 0) * 1.4,
  twinklePhase: dNoise(i * 11 + 5, 0) * Math.PI * 2,
}));

/* ─── orbital parameters (visual / editorial, not physics-accurate) ─── */
const EARTH_PERIOD  = 360;  // frames for Earth full orbit
const MARS_PERIOD   = 570;  // ~1.88× Earth — Mars is slower
const TRANSFER_PERIOD = 280; // frames for one transfer arc particle transit

/* ═══════════════════════════════════════════════════════════════════
   ORBIT CANVAS DRAW FUNCTION
═══════════════════════════════════════════════════════════════════ */

function drawOrbits(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  frame: number,
) {
  ctx.clearRect(0, 0, w, h);

  // Fill void
  ctx.fillStyle = C.void950;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.48;
  const cy = h * 0.5;
  const scale = Math.min(w, h) * 0.42;

  const t = frame * 0.008; // slow time

  // ── stars ──
  STARS.forEach((s) => {
    const alpha = s.brightness * (0.55 + 0.45 * Math.sin(t * s.twinkleSpeed + s.twinklePhase));
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(194,198,212,${alpha})`;
    ctx.fill();
  });

  // ── orbit radii ──
  const earthR  = scale * 0.44;
  const marsR   = scale * 0.73;

  // ── Earth orbit ring ──
  ctx.beginPath();
  ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(91,141,239,0.22)`;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 7]);
  ctx.stroke();
  ctx.setLineDash([]);

  // ── Mars orbit ring ──
  ctx.beginPath();
  ctx.arc(cx, cy, marsR, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(239,59,46,0.18)`;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 8]);
  ctx.stroke();
  ctx.setLineDash([]);

  // ── Sun ──
  const sunGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 0.14);
  sunGlow.addColorStop(0,   `rgba(240,196,106,0.95)`);
  sunGlow.addColorStop(0.3, `rgba(217,164,65,0.55)`);
  sunGlow.addColorStop(0.7, `rgba(217,164,65,0.15)`);
  sunGlow.addColorStop(1,   `rgba(217,164,65,0)`);
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, scale * 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Sun hard disc
  ctx.beginPath();
  ctx.arc(cx, cy, scale * 0.038, 0, Math.PI * 2);
  ctx.fillStyle = C.gold400;
  ctx.fill();

  // ── Transfer arc (Hohmann-ish ellipse from Earth side to Mars side) ──
  // The arc goes from perihelion (Earth side) to aphelion (Mars side)
  // We draw a semi-elliptical arc + animated particles along it
  const transferStartAngle = -Math.PI * 0.72; // Earth launch position
  const transferEndAngle   = transferStartAngle + Math.PI; // Mars arrival (opposite side)

  // Ellipse: semi-major = (earthR + marsR)/2, focal center offset
  const semiMajor = (earthR + marsR) / 2;
  const focalDist = (marsR - earthR) / 2;
  const ellipseCx = cx + focalDist * Math.cos(transferStartAngle + Math.PI * 0.5);
  const ellipseCy = cy + focalDist * Math.sin(transferStartAngle + Math.PI * 0.5);

  // We parametrise the arc from angle 0 to π in ellipse space
  // Launch point on Earth orbit, arrival on Mars orbit
  const arcPoints: [number, number][] = [];
  const ARC_STEPS = 64;
  for (let i = 0; i <= ARC_STEPS; i++) {
    const u = i / ARC_STEPS; // 0..1
    const theta = transferStartAngle + u * Math.PI;
    // Radial distance from Sun for Hohmann ellipse: r = a(1-e²)/(1+e·cos(ν))
    // Simplified: linearly interpolate radius from earthR to marsR via perihelion/aphelion
    // For a Keplerian arc, r varies as a(1-e·cos(eccentric anomaly))
    // We use a simpler "ellipse drawn in polar coords from Sun":
    const rEllipse = earthR + (marsR - earthR) * Math.sin(u * Math.PI / 2) ** 2;
    const px = cx + rEllipse * Math.cos(theta);
    const py = cy + rEllipse * Math.sin(theta);
    arcPoints.push([px, py]);
  }

  // Arc glow
  if (arcPoints.length > 1) {
    const arcGlow = ctx.createLinearGradient(
      arcPoints[0][0], arcPoints[0][1],
      arcPoints[arcPoints.length - 1][0], arcPoints[arcPoints.length - 1][1]
    );
    arcGlow.addColorStop(0,   `rgba(91,141,239,0.0)`);
    arcGlow.addColorStop(0.1, `rgba(91,141,239,0.55)`);
    arcGlow.addColorStop(0.5, `rgba(240,196,106,0.45)`);
    arcGlow.addColorStop(0.9, `rgba(239,59,46,0.55)`);
    arcGlow.addColorStop(1,   `rgba(239,59,46,0.0)`);

    ctx.beginPath();
    ctx.moveTo(arcPoints[0][0], arcPoints[0][1]);
    for (let i = 1; i < arcPoints.length; i++) {
      ctx.lineTo(arcPoints[i][0], arcPoints[i][1]);
    }
    ctx.strokeStyle = arcGlow;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Animated dashed overlay
    ctx.save();
    ctx.setLineDash([6, 9]);
    const dashOffset = -(frame * 0.35 % 48);
    ctx.lineDashOffset = dashOffset;
    ctx.beginPath();
    ctx.moveTo(arcPoints[0][0], arcPoints[0][1]);
    for (let i = 1; i < arcPoints.length; i++) {
      ctx.lineTo(arcPoints[i][0], arcPoints[i][1]);
    }
    ctx.strokeStyle = `rgba(240,196,106,0.5)`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Transfer particle — capsule travelling the arc
    const travelFrac = ((frame % TRANSFER_PERIOD) / TRANSFER_PERIOD);
    // ease in-out for elegance
    const easedFrac = travelFrac < 0.5
      ? 2 * travelFrac * travelFrac
      : -1 + (4 - 2 * travelFrac) * travelFrac;
    const tIdx = Math.min(Math.floor(easedFrac * ARC_STEPS), ARC_STEPS - 1);
    const tPoint = arcPoints[tIdx];
    if (tPoint) {
      const particleGlow = ctx.createRadialGradient(tPoint[0], tPoint[1], 0, tPoint[0], tPoint[1], 14);
      particleGlow.addColorStop(0,   `rgba(240,196,106,0.9)`);
      particleGlow.addColorStop(0.4, `rgba(249,115,22,0.4)`);
      particleGlow.addColorStop(1,   `rgba(249,115,22,0)`);
      ctx.fillStyle = particleGlow;
      ctx.beginPath();
      ctx.arc(tPoint[0], tPoint[1], 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(tPoint[0], tPoint[1], 3.2, 0, Math.PI * 2);
      ctx.fillStyle = C.gold400;
      ctx.fill();

      // Trail
      const trailLen = 10;
      for (let tr = 1; tr <= trailLen; tr++) {
        const trIdx = Math.max(0, tIdx - tr * 2);
        const trPoint = arcPoints[trIdx];
        if (!trPoint) continue;
        const trAlpha = (1 - tr / trailLen) * 0.4;
        ctx.beginPath();
        ctx.arc(trPoint[0], trPoint[1], 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249,115,22,${trAlpha})`;
        ctx.fill();
      }
    }
  }

  // ── Planet positions (orbital angles) ──
  const earthAngle = (frame / EARTH_PERIOD) * Math.PI * 2 - Math.PI * 0.5;
  const marsAngle  = (frame / MARS_PERIOD)  * Math.PI * 2 - Math.PI * 1.1;

  const earthX = cx + earthR * Math.cos(earthAngle);
  const earthY = cy + earthR * Math.sin(earthAngle);
  const marsX  = cx + marsR  * Math.cos(marsAngle);
  const marsY  = cy + marsR  * Math.sin(marsAngle);

  // ── Earth ──
  const earthGlow = ctx.createRadialGradient(earthX, earthY, 0, earthX, earthY, 20);
  earthGlow.addColorStop(0,   `rgba(91,141,239,0.8)`);
  earthGlow.addColorStop(0.4, `rgba(91,141,239,0.28)`);
  earthGlow.addColorStop(1,   `rgba(91,141,239,0)`);
  ctx.fillStyle = earthGlow;
  ctx.beginPath();
  ctx.arc(earthX, earthY, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(earthX, earthY, 7, 0, Math.PI * 2);
  const earthDisc = ctx.createRadialGradient(earthX - 2, earthY - 2, 1, earthX, earthY, 7);
  earthDisc.addColorStop(0, C.iris400);
  earthDisc.addColorStop(1, C.iris500);
  ctx.fillStyle = earthDisc;
  ctx.fill();

  // Thin atmosphere ring
  ctx.beginPath();
  ctx.arc(earthX, earthY, 9.5, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(147,180,255,0.3)`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // ── Mars ──
  const marsGlow = ctx.createRadialGradient(marsX, marsY, 0, marsX, marsY, 18);
  marsGlow.addColorStop(0,   `rgba(239,59,46,0.75)`);
  marsGlow.addColorStop(0.4, `rgba(239,59,46,0.22)`);
  marsGlow.addColorStop(1,   `rgba(239,59,46,0)`);
  ctx.fillStyle = marsGlow;
  ctx.beginPath();
  ctx.arc(marsX, marsY, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(marsX, marsY, 5.2, 0, Math.PI * 2);
  const marsDisc = ctx.createRadialGradient(marsX - 1.5, marsY - 1.5, 0.5, marsX, marsY, 5.2);
  marsDisc.addColorStop(0, C.flux400);
  marsDisc.addColorStop(1, C.flux500);
  ctx.fillStyle = marsDisc;
  ctx.fill();

  // ── Labels (small, crisp) ──
  ctx.font = "8.5px JetBrains Mono, monospace";
  ctx.textAlign = "center";
  ctx.letterSpacing = "0.06em";

  ctx.fillStyle = C.iris400;
  ctx.fillText("EARTH", earthX, earthY + 19);

  ctx.fillStyle = C.flux400;
  ctx.fillText("MARS", marsX, marsY + 17);

  ctx.fillStyle = `rgba(240,196,106,0.7)`;
  ctx.fillText("SOL", cx, cy + 26);

  // ── Asteroid belt (subtle dots between Mars and outer) ──
  const beltR0 = marsR * 1.06;
  const beltR1 = marsR * 1.18;
  for (let i = 0; i < 38; i++) {
    const bAngle = (i / 38) * Math.PI * 2 + dNoise(i * 17, 0) * 0.4;
    const bR = beltR0 + dNoise(i * 7, 0) * (beltR1 - beltR0);
    const bx = cx + bR * Math.cos(bAngle);
    const by = cy + bR * Math.sin(bAngle);
    const bAlpha = 0.08 + dNoise(i * 3, t * 0.1) * 0.12;
    ctx.beginPath();
    ctx.arc(bx, by, 0.8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(154,160,180,${bAlpha})`;
    ctx.fill();
  }

  void ellipseCx; void ellipseCy; // referenced only for construction
}

/* ═══════════════════════════════════════════════════════════════════
   ORBIT CANVAS COMPONENT
═══════════════════════════════════════════════════════════════════ */

function OrbitCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const frameRef  = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0;

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width  = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = () => {
      frameRef.current += 1;
      if (w > 0 && h > 0) {
        drawOrbits(ctx!, w, h, frameRef.current);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => { cancelAnimationFrame(rafRef.current); ro.disconnect(); };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full rounded-2xl"
      style={{ height: "320px", display: "block" }}
      aria-label="Heliocentric orbit diagram — Earth, Mars, and transfer trajectory"
    />
  );
}

/* ═══════════════════════════════════════════════════════════════════
   ABUNDANCE LADDER — 4 thesis pillars
═══════════════════════════════════════════════════════════════════ */

interface Pillar {
  id: string;
  icon: string;
  color: string;
  panelVariant: string;
  title:   { en: string; zh: string };
  thesis:  { en: string; zh: string };
  detail:  { en: string; zh: string };
  status:  { en: string; zh: string };
  statusColor: string;
}

const PILLARS: Pillar[] = [
  {
    id: "energy",
    icon: "◈",
    color: C.gold500,
    panelVariant: "panel-gold",
    title:  { en: "Sustainable Energy", zh: "可持续能源" },
    thesis: {
      en: "Solar, wind, and battery storage are on exponential learning curves. The cost of photovoltaic electricity has fallen ~90% per decade since 1980. A civilisation running on renewable energy decouples prosperity from fossil-carbon depletion.",
      zh: "太阳能、风能与储能正沿指数学习曲线下降。1980年以来，光伏电价每十年下降约90%。以可再生能源运行的文明，使繁荣与化石碳耗竭脱钩。",
    },
    detail: {
      en: "Tesla's energy products — batteries, solar, grid storage — represent this thesis in commercial form. The argument: abundant clean energy is a prerequisite for every other form of abundance, from desalinating water to manufacturing synthetic food.",
      zh: "特斯拉的能源产品——电池、太阳能、电网储能——将这一命题以商业形式呈现。其论点：充裕的清洁能源是一切其他形式丰裕的前提，从海水淡化到合成食品生产。",
    },
    status: { en: "Underway — trajectory is real, full transition ~decades", zh: "进行中——轨迹真实，完全转型需数十年" },
    statusColor: C.gold400,
  },
  {
    id: "intelligence",
    icon: "◇",
    color: C.iris500,
    panelVariant: "panel-iris",
    title:  { en: "Automation & Intelligence", zh: "自动化与智能" },
    thesis: {
      en: "General-purpose robotics and AI can collapse the labour cost of producing physical goods toward zero. Material scarcity is fundamentally a problem of insufficient production, distribution, and design intelligence — not of the universe's resources.",
      zh: "通用机器人与人工智能可将实体商品的劳动力成本趋近于零。物质匮乏从根本上是生产、分配与设计智能不足的问题——而非宇宙资源本身的局限。",
    },
    detail: {
      en: "Tesla Optimus and Dojo compute represent this thesis. Autonomous manufacturing — machines designing and building machines — is Musk's stated path to a 'post-scarcity' inflection. The counterargument is that distribution and institutions, not production capacity, are often the binding constraint on human welfare.",
      zh: "特斯拉擎天柱机器人与Dojo算力代表这一命题。自主制造——机器设计并建造机器——是马斯克通往「后稀缺」拐点的明确路径。反驳意见在于：限制人类福祉的往往是分配与制度，而非生产能力。",
    },
    status: { en: "Early stage — narrow AI deployed; AGI timeline contested", zh: "早期阶段——窄域AI已部署；AGI时间线仍有争议" },
    statusColor: C.iris400,
  },
  {
    id: "multiplanetary",
    icon: "○",
    color: C.flux500,
    panelVariant: "panel",
    title:  { en: "Multiplanetary Life", zh: "多星球文明" },
    thesis: {
      en: "Earth is a single point of failure for the entire project of conscious life. A species that expands to multiple planets is not betting everything on one rock. Mars — closest, reachable with near-term propulsion — is the proposed first node. Life expanding when it can is the same principle as every organism that ever reproduced.",
      zh: "地球是整个意识生命工程的单点故障。扩展至多个星球的物种不会把一切押注在一块岩石上。火星——最近、以近期推进技术可达——是提议中的第一个节点。生命能扩张时就扩张，这与每一个曾经繁殖的生物体遵循的是同一原则。",
    },
    detail: {
      en: "SpaceX Starship is the enabling technology. A fully reusable launch system collapses the cost per kilogram to orbit — the rate-limiting step for any space civilisation. The argument is explicitly civilisational, not economic: Mars is insurance, not investment.",
      zh: "SpaceX星舰是使能技术。完全可复用发射系统将每公斤入轨成本大幅压缩——这是任何太空文明的速率限制步骤。这一论点明确是文明层面的，而非经济层面的：火星是保险，而非投资。",
    },
    status: { en: "Speculative — Starship in test phase; human Mars ~2030s at earliest", zh: "推测性——星舰尚在测试阶段；人类登陆火星最早约2030年代" },
    statusColor: C.flux400,
  },
  {
    id: "coordination",
    icon: "◉",
    color: C.steel400,
    panelVariant: "panel-steel",
    title:  { en: "Civilisational Coordination", zh: "文明协调" },
    thesis: {
      en: "Each prior step — cheap energy, intelligent automation, off-world redundancy — reduces the stakes of any single catastrophe and multiplies the options available to future humanity. The argument is systemic: these are not separate bets but compounding leverage applied to the civilisational risk stack.",
      zh: "每一个前序步骤——廉价能源、智能自动化、地外冗余——都降低了任何单一灾难的代价，并倍增了未来人类的可用选项。这一论点是系统性的：这些不是独立的赌注，而是施加于文明风险叠加结构之上的复利杠杆。",
    },
    detail: {
      en: "The book frames this as Musk's operating theory: companies as instruments for civilisational change, wealth as leverage for high-variance bets on humanity's long-run survival and flourishing. Whether the compounding actually occurs — and who benefits from each layer — is the crux of the critical view.",
      zh: "本书将此概括为马斯克的运营理论：公司是文明变革的工具，财富是押注人类长期生存与繁荣的高方差赌注的杠杆。复利是否真的发生——以及每一层谁受益——是批判性视角的核心所在。",
    },
    status: { en: "Thesis — causal chain from companies to civilisation is assumed, not proven", zh: "命题——从公司到文明的因果链是假设，而非已被证明" },
    statusColor: C.steel400,
  },
];

/* ═══════════════════════════════════════════════════════════════════
   CRITICAL PANEL entries
═══════════════════════════════════════════════════════════════════ */
interface CritEntry {
  id: string;
  icon: string;
  title:  { en: string; zh: string };
  body:   { en: string; zh: string };
}

const CRITIQUES: CritEntry[] = [
  {
    id: "timelines",
    icon: "⟳",
    title: { en: "Timeline Slippage", zh: "时间表反复推迟" },
    body: {
      en: "Musk predicted a human Mars mission by 2018, then 2024, then 2026. SpaceX's Starship — the enabling vehicle — is still in test flights as of this writing. Optimistic timelines are a consistent pattern: Tesla Full Self-Driving, Cybertruck, Optimus, the Boring Company, and Hyperloop all launched years late or in significantly reduced form. This is not a disqualifying observation — ambitious projects slip — but it is a calibration the reader should carry.",
      zh: "马斯克曾预测2018年实现人类火星任务，后调整为2024年，再到2026年。作为使能飞行器的SpaceX星舰，本书撰写之时仍处于试飞阶段。乐观时间表是一贯模式：特斯拉FSD、Cybertruck、Optimus、无聊公司及超级高铁均延误数年或以大幅缩水的形式问世。这不是否定性观察——宏大项目都会延期——但读者应当保持这种校准。",
    },
  },
  {
    id: "promissory",
    icon: "◈",
    title: { en: "Promissory Abundance", zh: "承诺中的丰裕" },
    body: {
      en: "Abundance from automation is a credible long-run outcome, but the transition period — who owns the machines, how gains are distributed, what happens to displaced labour — is not resolved by the technology itself. The book, and Musk's framing generally, focuses on the destination (abundance) without fully engaging the distribution question. History suggests that new productive capacities do not automatically translate into broad welfare gains.",
      zh: "自动化带来丰裕，作为长期结果是可信的，但过渡期——谁拥有机器、收益如何分配、被替代劳动者的命运——并非技术本身能解决的问题。本书及马斯克的一般框架聚焦于目的地（丰裕），而未充分面对分配问题。历史表明，新的生产能力并不会自动转化为广泛的福利增长。",
    },
  },
  {
    id: "alignment",
    icon: "△",
    title: { en: "Founder Interests ≠ Everyone's Interests", zh: "创始人利益≠所有人的利益" },
    body: {
      en: "The argument that Musk's companies advance civilisational goods rests on the claim that his interests and humanity's interests are sufficiently aligned. That alignment is not guaranteed. A Mars colony built on SpaceX infrastructure, governed by SpaceX rules, may represent a specific vision of civilisation — not a neutral backup copy of Earth's diversity. 'On behalf of humanity' is a claim that requires democratic legitimacy to be credible, not just technical capability.",
      zh: "马斯克的公司推动文明利益的论点，建立在其利益与人类利益足够一致的前提之上。这种一致性并非必然。建立在SpaceX基础设施之上、由SpaceX规则治理的火星殖民地，可能代表一种特定的文明愿景——而非地球多样性的中立备份。「代表人类」是一项需要民主合法性才可信的主张，仅凭技术能力并不足够。",
    },
  },
];

/* ═══════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════ */

export default function MultiplanetaryViz() {
  const { lang } = useLang();
  const L = useCallback((en: string, zh: string) => lang === "zh" ? zh : en, [lang]);

  const [activePillar, setActivePillar] = useState<string | null>(null);
  const [openCrit, setOpenCrit] = useState<string | null>(null);

  return (
    <div className="w-full flex flex-col gap-10">

      {/* ── Section header ── */}
      <div className="flex flex-col gap-3">
        <div className="label-mono" style={{ color: C.flux400 }}>
          {L("Theme 08 · On Behalf of Humanity", "主题08 · 代表人类")}
        </div>
        <h2 className={`display text-3xl md:text-4xl leading-tight spark-text ${lang === "zh" ? "zh" : ""}`}>
          {L("Abundance & the Multiplanetary Imperative", "丰裕与多星球文明的使命")}
        </h2>
        <p
          className={`text-sm max-w-2xl leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "Musk's civilisational thesis rests on a chain: cheap energy breaks the carbon trap; intelligent automation collapses scarcity; a second planet eliminates single-point-of-failure risk for conscious life. Each step is a compounding bet. Each is also, to varying degrees, unfinished.",
            "马斯克的文明命题建立于一条链条之上：廉价能源打破碳锁定；智能自动化消解稀缺；第二颗星球消除意识生命的单点故障风险。每一步都是复利式的押注，每一步也都——程度不同地——尚未完成。",
          )}
        </p>
      </div>

      <div className="h-px rule-flux opacity-40 rounded-full" />

      {/* ── Part 1: Orbit visualization ── */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="label-mono" style={{ color: C.gold400 }}>
            {L("Earth → Mars Transfer Orbit", "地球→火星转移轨道")}
          </div>
          <span
            className="text-[0.58rem] font-mono px-2 py-0.5 rounded-full border"
            style={{ color: C.iris400, borderColor: `${C.iris400}35`, background: `${C.iris400}10` }}
          >
            {L("Editorial · not to scale", "编辑示意图 · 非按比例")}
          </span>
        </div>

        <div
          className="panel rounded-2xl overflow-hidden"
          style={{ borderColor: `${C.iris500}20`, boxShadow: `0 0 60px -28px rgba(91,141,239,0.35)` }}
        >
          <OrbitCanvas />
          {/* Legend bar */}
          <div className="px-5 py-3 flex flex-wrap gap-5 items-center border-t border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: C.iris500 }} />
              <span className="font-mono text-[0.62rem] tracking-widest" style={{ color: C.iris400 }}>
                {L("Earth orbit", "地球轨道")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: C.flux500 }} />
              <span className="font-mono text-[0.62rem] tracking-widest" style={{ color: C.flux400 }}>
                {L("Mars orbit", "火星轨道")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: C.gold400 }} />
              <span className="font-mono text-[0.62rem] tracking-widest" style={{ color: C.gold400 }}>
                {L("Transfer trajectory", "转移轨道")}
              </span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="font-mono text-[0.6rem]" style={{ color: C.ink500 }}>
                {L("Travel time: ~7 months", "飞行时间：约7个月")}
              </span>
            </div>
          </div>
        </div>

        <p
          className={`text-[0.78rem] leading-relaxed max-w-2xl ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink500, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "A Hohmann transfer orbit from Earth to Mars — the minimum-energy path — takes roughly seven months and is only possible during narrow launch windows every ~26 months. At current propulsion, Mars is not a quick escape. Starship's ambition is to compress this to a regular cadence at dramatically lower cost per kilogram.",
            "从地球到火星的霍曼转移轨道——最省能量的路径——耗时约七个月，且每约26个月才有一次狭窄的发射窗口。以目前的推进技术，火星并非快速逃离之所。星舰的野心是以大幅降低的每公斤成本，将其压缩为常规节奏。",
          )}
        </p>
      </div>

      <div className="h-px" style={{ background: `rgba(194,198,212,0.08)` }} />

      {/* ── Part 2: Abundance Ladder ── */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <div className="label-mono" style={{ color: C.gold400 }}>
            {L("Abundance Ladder", "丰裕阶梯")}
          </div>
          <h3 className={`display text-xl ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink50 }}>
            {L("The Civilisational Thesis — Four Pillars", "文明命题——四大支柱")}
          </h3>
          <p
            className={`text-[0.8rem] leading-relaxed max-w-xl ${lang === "zh" ? "zh" : ""}`}
            style={{ color: C.ink500, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
          >
            {L(
              "Click any pillar to expand the book's argument and its grounding.",
              "点击任意支柱，展开本书的论证及其依据。",
            )}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {PILLARS.map((p, idx) => {
            const isOpen = activePillar === p.id;
            return (
              <div
                key={p.id}
                className={`panel ${p.panelVariant} rounded-xl cursor-pointer transition-all duration-300 overflow-hidden ${isOpen ? "" : "hover:scale-[1.01]"}`}
                style={{
                  borderColor: isOpen ? `${p.color}55` : undefined,
                  boxShadow: isOpen ? `0 0 36px -14px ${p.color}55` : undefined,
                }}
                onClick={() => setActivePillar(isOpen ? null : p.id)}
                role="button"
                tabIndex={0}
                aria-expanded={isOpen}
                onKeyDown={(e) => e.key === "Enter" && setActivePillar(isOpen ? null : p.id)}
              >
                {/* Step number + bar */}
                <div
                  className="h-0.5 w-full"
                  style={{ background: `linear-gradient(90deg, ${p.color}55, transparent)` }}
                />
                <div className="p-4 flex flex-col gap-2.5">
                  <div className="flex items-start gap-3">
                    <span
                      className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-mono text-sm"
                      style={{ background: `${p.color}15`, color: p.color, border: `1px solid ${p.color}30` }}
                      aria-hidden="true"
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4
                        className={`display text-[0.9rem] font-bold leading-snug ${lang === "zh" ? "zh" : ""}`}
                        style={{ color: p.color }}
                      >
                        {p.title[lang]}
                      </h4>
                      <p
                        className={`text-[0.74rem] leading-relaxed mt-1 ${lang === "zh" ? "zh" : ""}`}
                        style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
                      >
                        {p.thesis[lang]}
                      </p>
                    </div>
                    <span
                      className="label-mono text-[0.55rem] shrink-0 mt-0.5 transition-transform duration-300"
                      style={{ color: p.color, transform: isOpen ? "rotate(180deg)" : undefined }}
                    >
                      ▾
                    </span>
                  </div>

                  {/* Expanded detail */}
                  {isOpen && (
                    <div className="rise-in flex flex-col gap-3 pt-1">
                      <div className="h-px" style={{ background: `${p.color}22` }} />
                      <p
                        className={`text-[0.78rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                        style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
                      >
                        {p.detail[lang]}
                      </p>
                      {/* Status badge */}
                      <div
                        className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full text-[0.6rem] font-mono uppercase tracking-widest"
                        style={{ color: p.statusColor, background: `${p.statusColor}12`, border: `1px solid ${p.statusColor}30` }}
                      >
                        <span>◆</span>
                        <span className={lang === "zh" ? "zh" : ""}>{p.status[lang]}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Compounding chain visual */}
        <div
          className="rounded-xl border px-5 py-4 flex flex-col gap-2"
          style={{ borderColor: `${C.gold500}18`, background: `linear-gradient(135deg, rgba(20,20,26,0.7), rgba(13,13,17,0.9))` }}
        >
          <div className="label-mono text-[0.58rem]" style={{ color: C.gold400 }}>
            {L("The compounding argument", "复利论点")}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[0.68rem]">
            {[
              { en: "Energy", zh: "能源", c: C.gold500 },
              { en: "→",     zh: "→",    c: C.ink500  },
              { en: "Automation", zh: "自动化", c: C.iris500 },
              { en: "→",     zh: "→",    c: C.ink500  },
              { en: "Abundance", zh: "丰裕", c: C.plasm400 },
              { en: "→",     zh: "→",    c: C.ink500  },
              { en: "Multiplanetary", zh: "多星球", c: C.flux500 },
              { en: "→",     zh: "→",    c: C.ink500  },
              { en: "Civilisational resilience", zh: "文明韧性", c: C.steel400 },
            ].map((seg, i) => (
              <span key={i} style={{ color: seg.c }} className={lang === "zh" ? "zh" : ""}>
                {seg[lang === "zh" ? "zh" : "en"]}
              </span>
            ))}
          </div>
          <p
            className={`text-[0.74rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
            style={{ color: C.ink500, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
          >
            {L(
              "Each step is both instrumentally valuable and enabling for the next. This is the internal logic. Whether the actual companies deliver each step, on what timeline, and to whose benefit, is the external question.",
              "每一步既具内在价值，又为下一步创造条件。这是其内在逻辑。而实际的公司能否实现每一步、在何种时间线上、以及惠及何方，则是外部问题。",
            )}
          </p>
        </div>
      </div>

      <div className="h-px rule-flux opacity-25 rounded-full" />

      {/* ── Part 3: Critical panel ── */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <div className="label-mono" style={{ color: C.plasm500 }}>
            {L("Critical Dimension", "批判性维度")}
          </div>
          <h3 className={`display text-xl ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink50 }}>
            {L("What the Thesis Assumes", "这一命题的前提假设")}
          </h3>
          <p
            className={`text-sm max-w-2xl leading-relaxed ${lang === "zh" ? "zh" : ""}`}
            style={{ color: C.ink500, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
          >
            {L(
              "Abundance and multiplanetary life are genuinely important civilisational goals. They are also promissory: the timelines have slipped, the distribution question is unresolved, and the claim to act 'on behalf of humanity' requires scrutiny. These critiques do not negate the vision — they are the calibration it deserves.",
              "丰裕与多星球文明是真正重要的文明目标，同时也是承诺性的：时间表已多次推迟，分配问题悬而未决，「代表人类」的主张需要审视。这些批评并不否定这一愿景——它们是愿景应得的校准。",
            )}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {CRITIQUES.map((item) => {
            const isOpen = openCrit === item.id;
            return (
              <div
                key={item.id}
                className="panel panel-plasm rounded-xl overflow-hidden cursor-pointer transition-all duration-300"
                style={{
                  borderColor: isOpen ? `${C.plasm500}50` : `${C.plasm500}20`,
                  boxShadow: isOpen ? `0 0 32px -14px ${C.plasm500}50` : undefined,
                }}
                onClick={() => setOpenCrit(isOpen ? null : item.id)}
                role="button"
                tabIndex={0}
                aria-expanded={isOpen}
                onKeyDown={(e) => e.key === "Enter" && setOpenCrit(isOpen ? null : item.id)}
              >
                <div className="flex items-start gap-4 p-4">
                  <span
                    className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center font-mono text-base"
                    style={{ background: `${C.plasm500}15`, color: C.plasm400, border: `1px solid ${C.plasm500}30` }}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h4
                      className={`display text-[0.88rem] font-bold leading-snug ${lang === "zh" ? "zh" : ""}`}
                      style={{ color: C.plasm400 }}
                    >
                      {item.title[lang]}
                    </h4>
                  </div>
                  <span
                    className="label-mono text-[0.55rem] shrink-0 mt-1 transition-transform duration-300"
                    style={{ color: C.plasm400, transform: isOpen ? "rotate(180deg)" : undefined }}
                  >
                    ▾
                  </span>
                </div>
                {isOpen && (
                  <div className="px-5 pb-5 rise-in">
                    <div className="h-px mb-3" style={{ background: `${C.plasm500}25` }} />
                    <p
                      className={`text-[0.8rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                      style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
                    >
                      {item.body[lang]}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Closing synthesis ── */}
      <div
        className="rounded-2xl border px-6 py-5 flex flex-col gap-3"
        style={{
          borderColor: `${C.flux500}20`,
          background: `linear-gradient(135deg, rgba(20,20,26,0.65), rgba(13,13,17,0.92))`,
        }}
      >
        <div className="label-mono" style={{ color: C.flux400 }}>
          {L("The honest framing", "诚实的表述")}
        </div>
        <p
          className={`text-sm leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "The case for becoming multiplanetary is real: single-planet civilisations are fragile, and the argument that life should expand when it can has a deep biological logic. The case for abundance through energy transition and automation is also credible as a long-run trajectory. What the book asks readers to hold alongside those cases is this: credible long-run trajectories require institutions, distribution systems, and democratic accountability that no single founder — however technically capable — can supply alone. The vision is larger than the companies. The companies are not the vision.",
            "成为多星球文明的论据是真实的：单星球文明脆弱，而「生命能扩张时就应扩张」具有深刻的生物学逻辑。通过能源转型与自动化实现丰裕的论据，作为长期轨迹也是可信的。本书请读者与这些论据并置的是：可信的长期轨迹需要制度、分配体系与民主问责——无论多么有技术能力的单一创始人都无法独自提供。愿景大于公司。公司不是愿景本身。",
          )}
        </p>
        {/* Flux rule accent */}
        <div className="h-px rule-flux opacity-30 rounded-full" />
        <p
          className={`text-[0.76rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink500, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "The transfer arc between Earth and Mars is real physics. The seven-month crossing is a real constraint. What humanity actually sends across that arc — and who decides — remains the open question this theme leaves on the table.",
            "地球与火星之间的转移弧是真实的物理。七个月的旅程是真实的约束。人类最终通过那条弧线发送什么——以及由谁决定——仍是本主题留在桌上的开放问题。",
          )}
        </p>
      </div>
    </div>
  );
}
