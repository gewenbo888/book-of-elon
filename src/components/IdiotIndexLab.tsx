"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLang } from "./lang";

/* ═══════════════════════════════════════════════════════════════════════════
   IdiotIndexLab
   Theme 03 — Engineering Is the Magic

   The "idiot index": ratio of finished-part cost to raw-material cost.
   A high ratio signals complexity you're paying for beyond the physics floor.
   Interactive: sort by index, "attack" a part with redesign, watch cost drop.
   Includes the honest caveat: not every high index is waste.
═══════════════════════════════════════════════════════════════════════════ */

/* ── colour palette (raw hex for canvas / SVG) ─────────────────────────── */
const C = {
  void950: "#08080a",
  void900: "#0d0d11",
  void800: "#14141a",
  void700: "#1d1d26",
  flux500: "#ef3b2e",   // mars-red  — high index / target
  flux400: "#ff6f5e",
  iris500: "#5b8def",   // steel-blue
  iris400: "#93b4ff",
  gold500: "#d9a441",   // amber     — materials floor
  gold400: "#f0c46a",
  plasm500: "#f97316",  // ember     — caveats
  plasm400: "#fdaa5e",
  steel500: "#9aa0b4",  // silver    — parts
  steel400: "#c2c6d4",
  ink50:   "#f6f6f8",
  ink300:  "#adadbe",
  ink500:  "#71717f",
};

/* ═══════════════════════════════════════════════════════════════════════════
   PART DATA — illustrative figures, clearly labeled approximate
═══════════════════════════════════════════════════════════════════════════ */
interface Part {
  id: string;
  icon: string;                          // SVG path data
  label: { en: string; zh: string };
  material: { en: string; zh: string };  // what the raw material is
  rawCost: number;                       // $ raw materials, illustrative
  finishedCost: number;                  // $ finished part, illustrative
  // Legitimate cost drivers that inflate the index — shown in the caveat
  drivers: { en: string; zh: string };
  // Is this a "fair" high index (legit complexity) or a redesign target?
  legitimate: boolean;
  // Engineering insight on how to attack it
  attack: { en: string; zh: string };
}

const PARTS: Part[] = [
  {
    id: "rocket_valve",
    icon: "M12 2 L10 8 H6 L9 12 L7 20 L12 16 L17 20 L15 12 L18 8 H14 Z",
    label: { en: "Rocket Fuel Valve", zh: "火箭燃料阀" },
    material: { en: "Stainless steel billet (~$8)", zh: "不锈钢棒料（约$8）" },
    rawCost: 8,
    finishedCost: 5000,
    drivers: {
      en: "Aerospace certification (AS9100), 100% inspection, tight pressure tolerances at cryogenic temperatures, single-source machining, tiny-volume production run.",
      zh: "航空航天认证（AS9100）、100%检验、低温下的严格压力公差、单一来源加工、极小批量生产。",
    },
    legitimate: true,
    attack: {
      en: "SpaceX approached this by redesigning for additive manufacturing (3D printing), collapsing 80-part assemblies to single printed pieces, and driving volume with re-usability. Certification cost per part falls as flights accumulate.",
      zh: "SpaceX通过为增材制造（3D打印）重新设计来解决这一问题，将80个零件的组件合并为单个打印件，并通过可重复使用性提升产量。随着飞行次数积累，每个零件的认证成本下降。",
    },
  },
  {
    id: "ev_battery_bracket",
    icon: "M4 6 H20 V18 H4 Z M7 6 V4 H10 V6 M14 6 V4 H17 V6 M4 12 H20",
    label: { en: "EV Battery Bracket", zh: "电动车电池支架" },
    material: { en: "Aluminum sheet (~$3)", zh: "铝板（约$3）" },
    rawCost: 3,
    finishedCost: 420,
    drivers: {
      en: "Multi-step stamping dies, welded sub-assemblies, corrosion coating, EMI shielding inserts, and tight tolerance to protect cells from vibration fatigue.",
      zh: "多步冲压模具、焊接子组件、防腐涂层、EMI屏蔽嵌件，以及防止电芯振动疲劳的严格公差。",
    },
    legitimate: false,
    attack: {
      en: "Tesla's Giga Press mega-casting collapses ~70 individual rear-underbody parts into one die-cast piece. The raw aluminum cost barely changes; the fabrication and assembly steps disappear entirely.",
      zh: "特斯拉一体压铸技术将约70个独立的后车体零件合并为一个压铸件。铝原料成本几乎不变，但制造和组装步骤完全消除。",
    },
  },
  {
    id: "copper_wire",
    icon: "M3 12 C3 12 6 6 12 6 C18 6 21 12 21 12 C21 12 18 18 12 18 C6 18 3 12 3 12 Z M10 10 A2 2 0 0 1 14 10 A2 2 0 0 1 10 14 A2 2 0 0 1 10 10",
    label: { en: "Wiring Harness (car)", zh: "汽车线束" },
    material: { en: "Copper wire + insulation (~$40)", zh: "铜线+绝缘材料（约$40）" },
    rawCost: 40,
    finishedCost: 900,
    drivers: {
      en: "Labor-intensive hand-assembly in low-wage factories, unique routing for each model variant, connector sourcing from dozens of suppliers, validation testing.",
      zh: "低工资国家的劳动密集型手工组装、每个车型变体的独特走线、来自数十家供应商的连接器采购、验证测试。",
    },
    legitimate: false,
    attack: {
      en: "Delete the harness. Tesla's drive to software-defined zonal architecture (a few fat Ethernet trunks) and SpaceX's move to a flat wire harness reduced the Model S harness from ~3 km of wire to under 100 m in later models. The best wire is no wire.",
      zh: "删掉线束。特斯拉推动软件定义的区域架构（几根粗以太网干线），以及SpaceX采用扁平线束，将Model S的线束从约3公里铜线减少到后期车型的不足100米。最好的导线是不需要导线。",
    },
  },
  {
    id: "titanium_fastener",
    icon: "M12 3 L12 21 M9 6 L15 6 M8 18 L16 18 M10 12 L14 12",
    label: { en: "Titanium Structural Fastener", zh: "钛合金结构紧固件" },
    material: { en: "Titanium rod (~$2)", zh: "钛合金棒料（约$2）" },
    rawCost: 2,
    finishedCost: 130,
    drivers: {
      en: "High-precision thread-cutting in a notoriously gummy material, specific torque-spec traceability required for flight heritage, lot testing, and extremely low production volumes.",
      zh: "在极难加工的材料中高精度切削螺纹，飞行记录需要特定的扭矩规范可追溯性，批次测试，极低产量。",
    },
    legitimate: true,
    attack: {
      en: "For non-flight-critical applications, rethink whether titanium is even needed — often it was specified for theoretical weight savings that disappear in a high-index part. Consolidate fasteners into the structure itself (SpaceX's 'no fastener if the design allows').",
      zh: "对于非飞行关键应用，重新考虑是否真的需要钛合金——通常是为了理论上的减重而指定的，但在高指数零件中这些节省已消失。将紧固件整合到结构本身中（SpaceX的「如果设计允许就不用紧固件」原则）。",
    },
  },
  {
    id: "pcb_assembly",
    icon: "M3 3 H21 V21 H3 Z M7 7 H10 V10 H7 Z M14 7 H17 V10 H14 Z M7 14 H10 V17 H7 Z M13 14 H18 V17 H13 Z M10 5 V3 M14 5 V3 M5 10 H3",
    label: { en: "PCB Sub-Assembly (avionics)", zh: "PCB子组件（航电）" },
    material: { en: "FR4, copper, passives (~$15)", zh: "FR4、铜、无源器件（约$15）" },
    rawCost: 15,
    finishedCost: 2800,
    drivers: {
      en: "Space-grade qualification (MIL-PRF-31032), radiation-hard component sourcing, 100% electrical testing, conformal coating, low-quantity runs, traceability documentation.",
      zh: "空间级认证（MIL-PRF-31032）、抗辐射元件采购、100%电气测试、共形涂层、低批量生产、可追溯性文件。",
    },
    legitimate: true,
    attack: {
      en: "SpaceX controversially used commercial-off-the-shelf (COTS) components at scale — industrial/automotive grade rather than space grade — with redundancy and real-world flight screening instead of paperwork certification. The index dropped dramatically; the flight record validated the approach.",
      zh: "SpaceX颇具争议地大规模使用商业现货（COTS）元件——工业/汽车级而非航天级——通过冗余和真实飞行筛选代替文件认证。指数大幅下降；飞行记录验证了这一方法。",
    },
  },
  {
    id: "cast_housing",
    icon: "M5 4 H19 C20 4 21 5 21 6 V18 C21 19 20 20 19 20 H5 C4 20 3 19 3 18 V6 C3 5 4 4 5 4 Z M7 8 H17 M7 12 H17 M7 16 H12",
    label: { en: "Machined Aluminum Housing", zh: "铝合金机加工壳体" },
    material: { en: "Aluminum billet (~$5)", zh: "铝合金毛坯（约$5）" },
    rawCost: 5,
    finishedCost: 680,
    drivers: {
      en: "Multi-axis CNC time, 90%+ material removal (billet to part), tight-tolerance bores, surface finish spec, setup/fixturing amortized over small runs.",
      zh: "多轴CNC加工时间、90%以上的材料去除量（从毛坯到零件）、精密孔公差、表面粗糙度要求、小批量摊销的装夹费用。",
    },
    legitimate: false,
    attack: {
      en: "Near-net-shape: start with a casting or forging that's already 80% of the final geometry, reducing CNC time by 5×. Or design the housing out entirely — packaging the internals into an existing structural component ('the best part is no part').",
      zh: "近净成形：从已经是最终几何形状80%的铸件或锻件开始，将CNC时间减少5倍。或者完全取消壳体设计——将内部组件整合到现有结构部件中（「最好的零件是不需要零件」）。",
    },
  },
  {
    id: "seat_mechanism",
    icon: "M4 20 L4 8 C4 7 5 6 6 6 H14 C15 6 16 7 16 8 V12 H19 V20 M4 20 H20 M8 20 V14 H16 V20",
    label: { en: "Adjustable Seat Mechanism", zh: "可调节座椅机构" },
    material: { en: "Steel + plastic (~$18)", zh: "钢材+塑料（约$18）" },
    rawCost: 18,
    finishedCost: 380,
    drivers: {
      en: "Assembly of 50+ stamped and injection-molded parts, noise/vibration/harshness (NVH) tuning, side-impact safety testing, memory/heating/massage module integration.",
      zh: "50多个冲压和注塑零件的组装、噪声/振动/声振粗糙度（NVH）调校、侧面碰撞安全测试、记忆/加热/按摩模块集成。",
    },
    legitimate: false,
    attack: {
      en: "Ask why the seat needs 50 parts. Elon's literal answer on the Cybertruck: fold flat stainless extrusions. The geometry does the job. Mechanism eliminated, not improved.",
      zh: "问为什么座椅需要50个零件。埃隆在赛博卡车上给出了字面答案：折叠平整的不锈钢挤压件。几何形状完成了工作。机构被消除，而非改进。",
    },
  },
];

/* ── derived idiot index ────────────────────────────────────────────────── */
function idiotIndex(p: Part): number {
  return p.finishedCost / p.rawCost;
}

/* ── colour for a given index value ─────────────────────────────────────── */
function indexColor(idx: number): string {
  if (idx >= 100) return C.flux500;
  if (idx >= 40)  return C.plasm500;
  if (idx >= 15)  return C.gold500;
  return C.iris500;
}

/* ── deterministic pseudo-random ────────────────────────────────────────── */
function seeded(seed: number, salt: number = 0): number {
  const x = Math.sin(seed * 9301 + salt * 49297 + 233720) * 43758.5453;
  return x - Math.floor(x);
}

/* ═══════════════════════════════════════════════════════════════════════════
   CANVAS: INDEX BAR CHART
   Horizontal bars; each bar fills from raw cost (gold floor) to finished.
═══════════════════════════════════════════════════════════════════════════ */
interface BarCanvasProps {
  parts: Part[];
  selectedId: string | null;
  attackedId: string | null;
  attackProgress: number;  // 0–1 how far the redesign has progressed
  lang: "en" | "zh";
  onSelect: (id: string) => void;
}

function BarCanvas({ parts, selectedId, attackedId, attackProgress, lang, onSelect }: BarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef  = useRef(0);
  const rafRef    = useRef(0);
  const lastRef   = useRef(0);

  // Store mouse hit areas for click detection
  const hitAreasRef = useRef<{ id: string; y: number; h: number }[]>([]);

  const draw = useCallback((ctx: CanvasRenderingContext2D, W: number, H: number, phase: number) => {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.void950;
    ctx.fillRect(0, 0, W, H);

    const PAD_L = 14;
    const PAD_R = 14;
    const PAD_T = 28;
    const BAR_H = 22;
    const GAP   = 12;
    const rowH  = BAR_H + GAP;
    const chartW = W - PAD_L - PAD_R;

    const maxFinished = Math.max(...parts.map((p) => p.finishedCost));

    const newHits: { id: string; y: number; h: number }[] = [];

    parts.forEach((p, i) => {
      const idx         = idiotIndex(p);
      const isSelected  = p.id === selectedId;
      const isAttacked  = p.id === attackedId;

      // Compute the "current" finished cost: if being attacked, animate down
      const attackedFinished = isAttacked
        ? p.finishedCost - (p.finishedCost - p.rawCost * 1.15) * attackProgress
        : p.finishedCost;

      const rawFrac      = p.rawCost      / maxFinished;
      const finishedFrac = attackedFinished / maxFinished;

      const y = PAD_T + i * rowH;
      newHits.push({ id: p.id, y, h: BAR_H });

      const rawX      = PAD_L + rawFrac      * chartW;
      const finishedX = PAD_L + finishedFrac * chartW;
      const baseX     = PAD_L;

      const color     = isAttacked
        ? C.iris500
        : isSelected
        ? C.flux400
        : indexColor(idx);
      const dimColor  = `${color}30`;

      // Background track
      ctx.fillStyle   = C.void800;
      ctx.beginPath();
      ctx.roundRect?.(baseX, y, chartW, BAR_H, 4);
      ctx.fill();

      // Cost-above-raw fill (the "idiot premium")
      const premiumGrad = ctx.createLinearGradient(rawX, 0, finishedX, 0);
      premiumGrad.addColorStop(0,   `${color}55`);
      premiumGrad.addColorStop(0.5, `${color}99`);
      premiumGrad.addColorStop(1,   `${color}cc`);
      ctx.fillStyle = premiumGrad;
      ctx.beginPath();
      ctx.roundRect?.(rawX, y + 2, Math.max(finishedX - rawX, 0), BAR_H - 4, 3);
      ctx.fill();

      // Raw-material floor fill (gold)
      const goldGrad = ctx.createLinearGradient(baseX, 0, rawX, 0);
      goldGrad.addColorStop(0, `${C.gold500}44`);
      goldGrad.addColorStop(1, `${C.gold500}88`);
      ctx.fillStyle = goldGrad;
      ctx.beginPath();
      ctx.roundRect?.(baseX, y + 2, rawX - baseX, BAR_H - 4, 3);
      ctx.fill();

      // Selection / hover glow
      if (isSelected || isAttacked) {
        const pulse = 0.55 + 0.45 * Math.sin(phase * 2.4 + i);
        ctx.save();
        ctx.strokeStyle = isAttacked ? C.iris400 : C.flux400;
        ctx.lineWidth   = 1.5;
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.roundRect?.(baseX, y, chartW, BAR_H, 4);
        ctx.stroke();
        ctx.restore();
      }

      // Idle subtle border
      if (!isSelected && !isAttacked) {
        ctx.strokeStyle = `${color}22`;
        ctx.lineWidth   = 0.7;
        ctx.beginPath();
        ctx.roundRect?.(baseX, y, chartW, BAR_H, 4);
        ctx.stroke();
      }

      // Raw cost tick + label
      ctx.save();
      ctx.strokeStyle = C.gold400 + "88";
      ctx.lineWidth   = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(rawX, y);
      ctx.lineTo(rawX, y + BAR_H);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Part label
      const partLabel = lang === "zh" ? p.label.zh : p.label.en;
      ctx.save();
      ctx.font      = `${lang === "zh" ? "bold " : ""}9px ${lang === "zh" ? "'Noto Serif SC', serif" : "'JetBrains Mono', monospace"}`;
      ctx.fillStyle = isSelected || isAttacked ? C.ink50 : C.ink300;
      ctx.textAlign = "left";
      ctx.fillText(partLabel, baseX + 6, y + BAR_H / 2 + 3.5);
      ctx.restore();

      // Index label (right edge)
      const currentIdx = attackedFinished / p.rawCost;
      const idxLabel   = isAttacked
        ? `${currentIdx.toFixed(0)}×`
        : `${idx.toFixed(0)}×`;
      ctx.save();
      ctx.font      = "bold 9px 'JetBrains Mono', monospace";
      ctx.fillStyle = isAttacked ? C.iris400 : color;
      ctx.textAlign = "right";
      ctx.fillText(idxLabel, W - PAD_R + 2, y + BAR_H / 2 + 3.5);
      ctx.restore();

      // "Attack" particle spray when redesign is active
      if (isAttacked && attackProgress > 0.05) {
        for (let pi = 0; pi < 6; pi++) {
          const px = finishedX + seeded(i * 13 + pi, 0) * 30 - 15;
          const py = y + seeded(i * 13 + pi, 1) * BAR_H;
          const pr = 1.2 + seeded(i * 13 + pi, 2) * 2;
          const pa = 0.4 + seeded(i * 13 + pi, 3) * 0.5;
          const flicker = Math.sin(phase * 4.8 + pi * 0.9) * 0.4 + 0.6;
          ctx.save();
          ctx.globalAlpha = pa * flicker * attackProgress;
          ctx.fillStyle   = C.iris400;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    });

    // Header labels
    ctx.save();
    ctx.font      = "7px 'JetBrains Mono', monospace";
    ctx.fillStyle = C.gold400 + "88";
    ctx.textAlign = "left";
    ctx.fillText(lang === "zh" ? "▌ 原材料" : "▌ RAW", PAD_L, 16);
    ctx.fillStyle = C.steel500 + "88";
    ctx.textAlign = "right";
    ctx.fillText(lang === "zh" ? "指数 →" : "INDEX →", W - PAD_R, 16);
    ctx.restore();

    hitAreasRef.current = newHits;
  }, [parts, selectedId, attackedId, attackProgress, lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width  = Math.floor(rect.width  * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    function tick(ts: number) {
      if (!lastRef.current) lastRef.current = ts;
      const dt = Math.min((ts - lastRef.current) / 1000, 0.05);
      lastRef.current = ts;
      phaseRef.current += dt;

      const ctx = canvas!.getContext("2d");
      if (ctx) {
        const rect = canvas!.getBoundingClientRect();
        draw(ctx, rect.width, rect.height, phaseRef.current);
      }
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [draw]);

  function handleClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickY = e.clientY - rect.top;
    for (const hit of hitAreasRef.current) {
      if (clickY >= hit.y && clickY <= hit.y + hit.h) {
        onSelect(hit.id);
        return;
      }
    }
  }

  const totalH = 28 + PARTS.length * (22 + 12) + 8;

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="block w-full rounded-xl cursor-pointer"
      style={{ height: totalH, minHeight: totalH }}
      aria-label={lang === "zh" ? "白痴指数柱状图，点击选择零件" : "Idiot index bar chart — click a bar to select a part"}
    />
  );
}

/* ── a constant used in the canvas height calculation ── */
const PARTS_ROW_H = 22 + 12;
void PARTS_ROW_H; // referenced indirectly by totalH above

/* ═══════════════════════════════════════════════════════════════════════════
   SMALL SPARKLINE: cost journey (materials floor → redesign target)
═══════════════════════════════════════════════════════════════════════════ */
function CostSparkline({ part, progress }: { part: Part; progress: number }) {
  const W = 200, H = 60;
  const steps = 20;
  // Start at finishedCost, end at rawCost * 1.15 (near-floor)
  const floor = part.rawCost * 1.15;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t   = i / steps;
    const val = progress > 0
      ? part.finishedCost - (part.finishedCost - floor) * Math.min(t / (progress + 0.01), 1)
      : part.finishedCost;
    const x = (i / steps) * W;
    const y = H - 8 - ((val - floor * 0.9) / (part.finishedCost - floor * 0.9 + 1)) * (H - 16);
    return [x, y] as [number, number];
  });

  const pathD = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

  const activeIdx  = Math.min(Math.floor(progress * steps), steps);
  const [ax, ay]   = points[activeIdx];
  const curVal     = part.finishedCost - (part.finishedCost - floor) * progress;
  const floorY     = H - 8;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: H }} aria-hidden="true">
      {/* floor fill */}
      <rect x={0} y={floorY - 3} width={W} height={6} fill={C.gold500 + "22"} rx={2} />
      <line x1={0} y1={floorY} x2={W} y2={floorY} stroke={C.gold500} strokeWidth={0.8} strokeOpacity={0.5} strokeDasharray="3 4" />
      <text x={W - 2} y={floorY - 4} fill={C.gold400} fontSize={6} textAnchor="end" fontFamily="JetBrains Mono, monospace">
        raw floor
      </text>

      {/* line */}
      <path d={pathD} fill="none" stroke={C.iris400} strokeWidth={1.6}
        style={{ filter: `drop-shadow(0 0 3px ${C.iris500})` }} />

      {/* start dot */}
      <circle cx={0} cy={points[0][1]} r={3} fill={C.flux500} />

      {/* active cursor */}
      {progress > 0 && (
        <>
          <line x1={ax} y1={0} x2={ax} y2={H} stroke={C.iris400 + "44"} strokeWidth={0.8} />
          <circle cx={ax} cy={ay} r={4} fill={C.iris400}
            style={{ filter: `drop-shadow(0 0 5px ${C.iris500})` }} />
          <text x={ax + 4} y={ay - 4} fill={C.iris400} fontSize={7} fontFamily="JetBrains Mono, monospace">
            ${curVal.toFixed(0)}
          </text>
        </>
      )}

      {/* Y labels */}
      <text x={2} y={points[0][1] - 3} fill={C.flux400} fontSize={6.5} fontFamily="JetBrains Mono, monospace">
        ${part.finishedCost.toLocaleString()}
      </text>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════════════ */
export default function IdiotIndexLab() {
  const { lang } = useLang();
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;

  /* ── sort: highest-index first by default ─────────────────────────────── */
  const [sortMode, setSortMode] = useState<"index" | "cost" | "material">("index");
  const [selectedId, setSelectedId] = useState<string | null>("ev_battery_bracket");
  const [attackedId, setAttackedId] = useState<string | null>(null);
  const [attackProgress, setAttackProgress] = useState(0);
  const [isAttacking, setIsAttacking] = useState(false);
  const attackRafRef = useRef<number>(0);
  const attackStartRef = useRef<number>(0);
  const [caveatsOpen, setCaveatsOpen] = useState(false);

  const sortedParts = [...PARTS].sort((a, b) => {
    if (sortMode === "index")    return idiotIndex(b) - idiotIndex(a);
    if (sortMode === "cost")     return b.finishedCost - a.finishedCost;
    return b.rawCost - a.rawCost;
  });

  const selectedPart = PARTS.find((p) => p.id === selectedId) ?? null;

  /* ── attack animation ────────────────────────────────────────────────── */
  function startAttack() {
    if (!selectedId) return;
    setAttackedId(selectedId);
    setAttackProgress(0);
    setIsAttacking(true);
    attackStartRef.current = 0;
  }

  useEffect(() => {
    if (!isAttacking) return;
    const DURATION = 2400; // ms

    function tick(ts: number) {
      if (!attackStartRef.current) attackStartRef.current = ts;
      const elapsed  = ts - attackStartRef.current;
      const progress = Math.min(elapsed / DURATION, 1);
      // ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setAttackProgress(eased);
      if (progress < 1) {
        attackRafRef.current = requestAnimationFrame(tick);
      } else {
        setIsAttacking(false);
      }
    }
    attackRafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(attackRafRef.current);
  }, [isAttacking]);

  function resetAttack() {
    setAttackedId(null);
    setAttackProgress(0);
    setIsAttacking(false);
  }

  function handleSelect(id: string) {
    setSelectedId((prev) => prev === id ? null : id);
    resetAttack();
  }

  /* ── part that's actually showing detail (attacked > selected) ─────── */
  const detailPart = PARTS.find((p) => p.id === (attackedId ?? selectedId)) ?? selectedPart;
  const detailIdx  = detailPart ? idiotIndex(detailPart) : null;
  const detailColor = detailIdx ? indexColor(detailIdx) : C.steel500;

  /* ── companion ideas ─────────────────────────────────────────────────── */
  const ideas = [
    {
      icon: "M12 2 C6 2 2 6.5 2 12 S6 22 12 22 S22 17.5 22 12 S18 2 12 2 Z M12 7 V13 M12 16 V17",
      color: C.flux500,
      headline: { en: "Great Engineers Are the Constraint", zh: "顶级工程师才是瓶颈" },
      body: {
        en: "Capital doesn't build rockets — engineers do. Musk's recurring observation: at every frontier company, the real bottleneck is the density of exceptional engineers, not the capital. This is why he invests more time recruiting individual engineers than negotiating financing.",
        zh: "资本不造火箭——工程师造。马斯克反复指出：在每一家前沿公司，真正的瓶颈是顶级工程师的密度，而非资本。这就是为什么他花在招募个别工程师上的时间多于谈判融资。",
      },
    },
    {
      icon: "M12 2 L2 19 H22 Z M12 9 V14 M12 16 V17",
      color: C.gold500,
      headline: { en: "The Best Part Is No Part", zh: "最好的零件是不需要零件" },
      body: {
        en: "A part that doesn't exist has zero idiot index, zero mass, zero failure modes, zero inventory, zero assembly time. Every part in existence is a failure to eliminate a part. This is first-principles cost engineering applied recursively.",
        zh: "不存在的零件的白痴指数为零，质量为零，故障模式为零，库存为零，装配时间为零。每一个存在的零件都是未能消除该零件的失败。这是递归应用的第一性原理成本工程。",
      },
    },
    {
      icon: "M3 12 L9 18 L21 6",
      color: C.iris500,
      headline: { en: "Taste Is Learnable", zh: "品味是可以习得的" },
      body: {
        en: "Engineering taste — knowing which parts have high idiot indexes, which tolerances are over-specified, which requirements are legacy folklore — is not innate. It's built by reading the first-principles literature, studying tear-downs, and building things cheaply enough that failure is fast and instructive.",
        zh: "工程品味——了解哪些零件具有高白痴指数，哪些公差被过度规定，哪些要求只是遗留传统——并非天生。它是通过阅读第一性原理文献、研究拆解分析，以及以足够低的成本制造产品（使失败快速且具有启发性）来培养的。",
      },
    },
  ];

  return (
    <div className="w-full space-y-10">

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <div>
        <p className="label-mono mb-1" style={{ color: C.flux500 }}>
          {L("Theme 03 · Engineering Is the Magic", "主题 03 · 工程即魔法")}
        </p>
        <h3 className={`display text-2xl md:text-3xl leading-tight mb-2 spark-text ${lang === "zh" ? "zh" : ""}`}>
          {L("The Idiot Index", "白痴指数")}
        </h3>
        <p
          className={`text-sm max-w-2xl leading-relaxed mb-3 ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "Take the finished price of a part. Divide by the cost of the raw materials it contains. That ratio is the idiot index. A high number means you're paying mostly for manufacturing complexity — for decisions that physics didn't require. The gap between the finished cost and the materials floor is the engineering opportunity.",
            "取一个零件的成品价格，除以其所含原材料的成本，所得比率即为「白痴指数」。数值越高，意味着你为制造复杂性付出的代价越大——那些物理学并不要求的决策。成品成本与材料底线之间的差距，就是工程机遇所在。"
          )}
        </p>
        <div className="rule-flux h-px rounded" />
      </div>

      {/* ── SORT CONTROLS + CHART ─────────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="label-mono" style={{ color: C.steel400 }}>
            {L("Sort by", "排序方式")}
          </span>
          {(["index", "cost", "material"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setSortMode(mode)}
              className="px-3 py-1 rounded-lg font-mono text-[0.62rem] tracking-wide border transition-all duration-200"
              style={{
                borderColor: sortMode === mode ? C.flux500 : `${C.steel500}30`,
                background:  sortMode === mode ? `${C.flux500}15` : "transparent",
                color:       sortMode === mode ? C.flux400 : C.ink500,
                boxShadow:   sortMode === mode ? `0 0 12px -4px ${C.flux500}55` : undefined,
              }}
            >
              {mode === "index"
                ? L("Idiot Index ↓", "白痴指数 ↓")
                : mode === "cost"
                ? L("Finished Cost ↓", "成品成本 ↓")
                : L("Raw Material ↓", "原材料 ↓")}
            </button>
          ))}
          <span
            className={`ml-auto text-[0.62rem] font-mono ${lang === "zh" ? "zh" : ""}`}
            style={{ color: C.ink500 }}
          >
            {L("↑ click a bar to select", "↑ 点击条形选择零件")}
          </span>
        </div>

        {/* legend row */}
        <div className="flex flex-wrap gap-4 items-center">
          {[
            { color: C.gold500, en: "Raw material floor", zh: "原材料底线" },
            { color: C.plasm500, en: "Index 40–99×", zh: "指数40–99×" },
            { color: C.flux500, en: "Index ≥100× — redesign target", zh: "指数≥100× — 重设计目标" },
            { color: C.iris500, en: "After redesign attack", zh: "重设计后" },
          ].map((l, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: l.color }} />
              <span className={`font-mono text-[0.58rem] ${lang === "zh" ? "zh" : ""}`} style={{ color: l.color + "cc" }}>
                {l[lang === "zh" ? "zh" : "en"]}
              </span>
            </div>
          ))}
        </div>

        {/* chart */}
        <div
          className="rounded-xl overflow-hidden border"
          style={{
            background: C.void950,
            borderColor: `${C.steel500}18`,
            boxShadow: `0 4px 48px -16px rgba(0,0,0,0.6)`,
          }}
        >
          <BarCanvas
            parts={sortedParts}
            selectedId={selectedId}
            attackedId={attackedId}
            attackProgress={attackProgress}
            lang={lang}
            onSelect={handleSelect}
          />
        </div>

        {/* index scale legend */}
        <div className="flex items-center gap-1 overflow-hidden rounded-lg" style={{ height: 8 }}>
          {[C.iris500, C.gold500, C.plasm500, C.flux400, C.flux500].map((c, i) => (
            <div key={i} className="flex-1 h-full" style={{ backgroundColor: c, opacity: 0.7 }} />
          ))}
        </div>
        <div className="flex justify-between font-mono text-[0.56rem]" style={{ color: C.ink500 }}>
          <span style={{ color: C.iris500 }}>{L("Low index (<15×)", "低指数（<15×）")}</span>
          <span style={{ color: C.gold500 }}>15×</span>
          <span style={{ color: C.plasm500 }}>40×</span>
          <span style={{ color: C.flux500 }}>100×</span>
          <span style={{ color: C.flux500 }}>{L("Redesign target ≥100×", "重设计目标 ≥100×")}</span>
        </div>
      </div>

      {/* ── DETAIL PANEL ─────────────────────────────────────────────────── */}
      {detailPart && (
        <div
          key={detailPart.id + lang}
          className="panel rounded-2xl p-5 space-y-5 rise-in"
          style={{
            borderColor: `${detailColor}30`,
            boxShadow: `0 0 60px -24px ${detailColor}44`,
          }}
        >
          {/* header row */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="label-mono" style={{ color: detailColor, fontSize: "0.58rem" }}>
                {L("Selected Part", "已选零件")}
              </p>
              <h4 className={`display text-xl leading-tight ${lang === "zh" ? "zh" : ""}`}
                  style={{ color: detailColor }}>
                {detailPart.label[lang === "zh" ? "zh" : "en"]}
              </h4>
              <p className={`text-[0.7rem] font-mono ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink500 }}>
                {detailPart.material[lang === "zh" ? "zh" : "en"]}
              </p>
            </div>

            {/* index badge */}
            <div className="flex flex-col items-end gap-1">
              <span className="label-mono" style={{ color: C.ink500, fontSize: "0.56rem" }}>
                {L("Idiot Index", "白痴指数")}
              </span>
              <span
                className="font-mono font-bold"
                style={{
                  fontSize: "2.2rem",
                  lineHeight: 1,
                  color: attackedId === detailPart.id
                    ? C.iris400
                    : detailColor,
                  textShadow: `0 0 32px ${detailColor}55`,
                }}
              >
                {attackedId === detailPart.id
                  ? `${(detailPart.finishedCost / detailPart.rawCost * (1 - attackProgress * 0.88)).toFixed(0)}×`
                  : `${detailIdx?.toFixed(0)}×`}
              </span>
              <span className={`text-[0.62rem] font-mono ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink500 }}>
                {L("finished ÷ raw", "成品 ÷ 原材料")}
              </span>
            </div>
          </div>

          {/* cost breakdown */}
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              {
                label: { en: "Raw Materials", zh: "原材料" },
                value: `$${detailPart.rawCost.toLocaleString()}`,
                color: C.gold500,
                note:  { en: "Physics floor", zh: "物理底线" },
              },
              {
                label: { en: "Finished Cost", zh: "成品成本" },
                value: attackedId === detailPart.id
                  ? `$${(detailPart.finishedCost - (detailPart.finishedCost - detailPart.rawCost * 1.15) * attackProgress).toFixed(0)}`
                  : `$${detailPart.finishedCost.toLocaleString()}`,
                color: attackedId === detailPart.id ? C.iris400 : detailColor,
                note: { en: "Illustrative, approx.", zh: "示意，约数" },
              },
              {
                label: { en: "Engineering Gap", zh: "工程差距" },
                value: attackedId === detailPart.id
                  ? `$${(detailPart.finishedCost - detailPart.rawCost * 1.15 - (detailPart.finishedCost - detailPart.rawCost * 1.15) * attackProgress).toFixed(0)}`
                  : `$${(detailPart.finishedCost - detailPart.rawCost).toLocaleString()}`,
                color: attackedId === detailPart.id ? C.iris500 : C.plasm500,
                note: { en: "Opportunity to compress", zh: "可压缩的空间" },
              },
            ].map((m) => (
              <div
                key={m.label.en}
                className="rounded-xl p-3 space-y-1"
                style={{ background: `${m.color}0c`, border: `1px solid ${m.color}22` }}
              >
                <p className="font-mono text-[0.56rem] tracking-widest uppercase" style={{ color: `${m.color}80` }}>
                  {m.label[lang === "zh" ? "zh" : "en"]}
                </p>
                <p className="font-mono font-bold text-xl" style={{ color: m.color }}>
                  {m.value}
                </p>
                <p className={`text-[0.6rem] ${lang === "zh" ? "zh" : ""}`} style={{ color: C.ink500 }}>
                  {m.note[lang === "zh" ? "zh" : "en"]}
                </p>
              </div>
            ))}
          </div>

          {/* two-column: cost drivers + attack */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* cost drivers */}
            <div
              className="rounded-xl p-4 space-y-2"
              style={{
                background: detailPart.legitimate ? `${C.plasm500}07` : `${C.flux500}07`,
                border: `1px solid ${detailPart.legitimate ? C.plasm500 : C.flux500}20`,
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="text-[0.7rem]"
                  style={{ color: detailPart.legitimate ? C.plasm400 : C.flux400 }}
                >
                  {detailPart.legitimate ? "◈" : "◉"}
                </span>
                <p className="label-mono" style={{
                  color: detailPart.legitimate ? C.plasm400 : C.flux400,
                  fontSize: "0.56rem",
                }}>
                  {detailPart.legitimate
                    ? L("Legitimate cost drivers", "合理成本驱动因素")
                    : L("Cost drivers — redesign targets", "成本驱动因素 — 重设计目标")}
                </p>
              </div>
              <p
                className={`text-[0.72rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                style={{
                  color: C.ink300,
                  fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
                }}
              >
                {detailPart.drivers[lang === "zh" ? "zh" : "en"]}
              </p>
              {detailPart.legitimate && (
                <div
                  className="rounded-lg px-3 py-2"
                  style={{ background: `${C.plasm500}12`, border: `1px solid ${C.plasm500}30` }}
                >
                  <p className={`text-[0.67rem] ${lang === "zh" ? "zh" : ""}`} style={{ color: C.plasm400 }}>
                    {L(
                      "⚑ High index here reflects real engineering constraints — certification, safety margins, low-volume production. Not every high index is waste.",
                      "⚑ 此处高指数反映了真实的工程约束——认证、安全余量、低批量生产。并非每个高指数都意味着浪费。"
                    )}
                  </p>
                </div>
              )}
            </div>

            {/* attack panel */}
            <div
              className="rounded-xl p-4 space-y-3"
              style={{
                background: `${C.iris500}07`,
                border: `1px solid ${C.iris500}20`,
              }}
            >
              <p className="label-mono" style={{ color: C.iris400, fontSize: "0.56rem" }}>
                {L("Engineering Attack", "工程进攻")}
              </p>
              <p
                className={`text-[0.72rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                style={{
                  color: C.ink300,
                  fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
                }}
              >
                {detailPart.attack[lang === "zh" ? "zh" : "en"]}
              </p>

              {/* sparkline */}
              {(attackedId === detailPart.id || attackProgress > 0) && (
                <div className="rounded-lg overflow-hidden" style={{ background: C.void900 }}>
                  <CostSparkline part={detailPart} progress={attackProgress} />
                </div>
              )}

              {/* buttons */}
              <div className="flex flex-wrap gap-2 pt-1">
                {attackedId !== detailPart.id || attackProgress < 1 ? (
                  <button
                    onClick={startAttack}
                    disabled={isAttacking}
                    className="px-4 py-1.5 rounded-lg font-mono text-[0.65rem] tracking-wide border transition-all duration-200 disabled:opacity-50"
                    style={{
                      borderColor: C.iris500 + "88",
                      background: `${C.iris500}18`,
                      color: C.iris400,
                      boxShadow: `0 0 14px -4px ${C.iris500}44`,
                    }}
                  >
                    {isAttacking
                      ? L("Redesigning…", "重新设计中…")
                      : L("▶ Attack the Index", "▶ 进攻指数")}
                  </button>
                ) : (
                  <button
                    onClick={resetAttack}
                    className="px-4 py-1.5 rounded-lg font-mono text-[0.65rem] tracking-wide border transition-all"
                    style={{
                      borderColor: C.steel500 + "44",
                      background: "transparent",
                      color: C.steel400,
                    }}
                  >
                    {L("↺ Reset", "↺ 重置")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── COMPANION IDEAS ───────────────────────────────────────────────── */}
      <div className="space-y-4">
        <p className="label-mono" style={{ color: C.steel400 }}>
          {L("Companion Ideas", "配套理念")}
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          {ideas.map((idea) => (
            <div
              key={idea.headline.en}
              className="panel rounded-xl p-5 space-y-3 flex flex-col"
              style={{
                borderColor: `${idea.color}22`,
                boxShadow: `0 0 36px -16px ${idea.color}33`,
              }}
            >
              <div className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  width={20}
                  height={20}
                  fill="none"
                  stroke={idea.color}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={idea.icon} />
                </svg>
                <h5
                  className={`display text-[0.92rem] leading-snug ${lang === "zh" ? "zh" : ""}`}
                  style={{ color: idea.color }}
                >
                  {idea.headline[lang === "zh" ? "zh" : "en"]}
                </h5>
              </div>
              <p
                className={`text-[0.71rem] leading-relaxed flex-1 ${lang === "zh" ? "zh" : ""}`}
                style={{
                  color: C.ink300,
                  fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
                }}
              >
                {idea.body[lang === "zh" ? "zh" : "en"]}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── CAVEATS PANEL ─────────────────────────────────────────────────── */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{
          borderColor: `${C.plasm500}28`,
          background: `${C.plasm500}05`,
        }}
      >
        <button
          onClick={() => setCaveatsOpen((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-4 transition-all"
          style={{ color: C.plasm400 }}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-[1rem]" aria-hidden="true">⚑</span>
            <span className={`label-mono ${lang === "zh" ? "zh" : ""}`} style={{ color: C.plasm400, letterSpacing: "0.2em" }}>
              {L("The Index Is a Lens, Not a Law", "指数是视角，不是定律")}
            </span>
          </div>
          <span className="font-mono text-[0.8rem] transition-transform duration-300"
                style={{ transform: caveatsOpen ? "rotate(180deg)" : "rotate(0deg)", display: "inline-block" }}>
            ▼
          </span>
        </button>

        {caveatsOpen && (
          <div className="px-5 pb-5 space-y-4 rise-in">
            <p
              className={`text-[0.78rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
            >
              {L(
                "The idiot index is a brilliant cost intuition pump, not a universal engineering verdict. Several legitimate factors can drive a high index without waste:",
                "白痴指数是一个出色的成本直觉工具，而非普适的工程裁决。若干合理因素可在没有浪费的情况下推高指数："
              )}
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  title: { en: "Certification & liability", zh: "认证与责任" },
                  body: {
                    en: "Aerospace, medical, and nuclear parts carry regulatory qualification costs that are real, necessary, and amortized over tiny production volumes. A valve that costs $8 in steel but $5,000 finished may reflect $3,000 in paperwork the FAA actually requires.",
                    zh: "航空航天、医疗和核工业零件承担的监管资质成本是真实、必要的，且摊销在极小的产量上。一个钢材成本8美元但成品5000美元的阀门，可能反映了美国联邦航空局实际要求的3000美元文件成本。",
                  },
                  color: C.plasm500,
                },
                {
                  title: { en: "Safety margins & testing", zh: "安全余量与测试" },
                  body: {
                    en: "A human-rated component often needs 4× or 10× safety factors, 100% inspection, and destructive testing of sample units. These aren't complexity for complexity's sake — they're the engineering cost of a failure mode whose consequence is a human life.",
                    zh: "载人级零件通常需要4倍或10倍的安全系数、100%检验以及样品破坏性测试。这些不是为复杂而复杂——它们是失效模式后果为人命时的工程代价。",
                  },
                  color: C.plasm500,
                },
                {
                  title: { en: "Prototype vs. production volumes", zh: "原型与量产体量" },
                  body: {
                    en: "A part made in quantities of 10 per year will have a high index almost regardless of design quality — setup, tooling, and overhead amortize poorly. The index collapses at scale. Musk's businesses are partly a bet on reaching scale faster than legacy players.",
                    zh: "每年生产10件的零件，几乎无论设计质量如何都会有高指数——调机、模具和管理费用摊销效果极差。指数在规模化时会大幅下降。马斯克的业务在一定程度上是押注比传统企业更快地实现规模化。",
                  },
                  color: C.gold500,
                },
                {
                  title: { en: "Intellectual property in process", zh: "工艺中的知识产权" },
                  body: {
                    en: "Some parts are expensive because they encode decades of process know-how — a pharmaceutical API synthesized at $50/kg raw materials but $50,000/kg finished price isn't purely an idiot index story. Some of that gap is solved chemistry.",
                    zh: "有些零件昂贵是因为它们编码了数十年的工艺知识——一种原材料每公斤50美元但成品每公斤5万美元的制药原料药，并非纯粹的白痴指数故事。其中一部分差距是已解决的化学问题。",
                  },
                  color: C.gold500,
                },
              ].map((item) => (
                <div
                  key={item.title.en}
                  className="rounded-lg p-3.5 space-y-1.5"
                  style={{ background: `${item.color}0c`, border: `1px solid ${item.color}20` }}
                >
                  <p className="font-mono text-[0.62rem] tracking-wide font-bold" style={{ color: item.color }}>
                    {item.title[lang === "zh" ? "zh" : "en"]}
                  </p>
                  <p
                    className={`text-[0.7rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
                  >
                    {item.body[lang === "zh" ? "zh" : "en"]}
                  </p>
                </div>
              ))}
            </div>
            <p
              className={`text-[0.73rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
              style={{
                color: C.plasm400,
                fontFamily: lang === "zh" ? undefined : '"Spectral", serif',
                borderLeft: `2px solid ${C.plasm500}44`,
                paddingLeft: "0.8rem",
              }}
            >
              {L(
                "The index is most useful as a forcing function for the right question: 'why is this expensive?' If the honest answer is physics, certification, or safety, the index has told you something true and you should not be alarmed. If the honest answer is 'that's how we've always done it', the index has found your opportunity.",
                "指数最有用的地方在于它能引出正确问题的强制机制：「为什么这个东西这么贵？」如果诚实的答案是物理规律、认证要求或安全需求，那么指数揭示了某个真实的事实，无需担忧。如果诚实的答案是「我们一直是这样做的」，那么指数就找到了你的机遇。"
              )}
            </p>
          </div>
        )}
      </div>

      {/* ── CLOSING OBSERVATION ─────────────────────────────────────────── */}
      <div
        className="rounded-xl px-5 py-4 flex gap-3"
        style={{
          background: `${C.flux500}05`,
          border: `1px solid ${C.flux500}14`,
        }}
      >
        <span style={{ color: C.flux400, fontSize: "0.9rem", flexShrink: 0, lineHeight: 1.5 }}>◇</span>
        <p
          className={`text-[0.73rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{ color: C.ink300, fontFamily: lang === "zh" ? undefined : '"Spectral", serif' }}
        >
          {L(
            "The idiot index is a first-principles cost audit made visible. It doesn't tell you what to build; it tells you where the physics budget hasn't been reached yet. In Musk's companies, it runs as a continuous pressure: every part in every product is a candidate for elimination or simplification, and the engineers who notice this fastest are the ones who advance. The index is one half of the equation. The other half is the will to redesign — which is rarer than it looks.",
            "白痴指数是一种可视化的第一性原理成本审计。它不告诉你该造什么；它告诉你物理学预算尚未被达到的地方。在马斯克的公司里，这作为持续的压力运行：每个产品中的每个零件都是消除或简化的候选，而最快注意到这一点的工程师，就是晋升最快的人。指数是等式的一半，另一半是重新设计的意愿——而那比看起来更罕见。"
          )}
        </p>
      </div>

    </div>
  );
}
