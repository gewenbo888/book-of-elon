"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLang } from "./lang";

/* ─────────────────────────────────────────────────────────────────────────────
   COLOUR PALETTE
───────────────────────────────────────────────────────────────────────────── */
const C = {
  void950: "#08080a",
  void900: "#0d0d11",
  void800: "#14141a",
  void700: "#1d1d26",
  flux500: "#ef3b2e",  // bottleneck red
  flux400: "#ff6f5e",
  iris500: "#5b8def",  // flowing units
  iris400: "#93b4ff",
  gold500: "#d9a441",  // throughput
  gold400: "#f0c46a",
  plasm500: "#f97316",
  plasm400: "#fdaa5e",
  steel500: "#9aa0b4",
  steel400: "#c2c6d4",
  ink50:    "#f6f6f8",
  ink300:   "#adadbe",
  ink500:   "#71717f",
};

/* ─────────────────────────────────────────────────────────────────────────────
   SIMULATION CONSTANTS & TYPES
───────────────────────────────────────────────────────────────────────────── */

const NUM_STATIONS = 5;
// Process time per unit (seconds) — lower = faster station
// Used as the initial default rates
const DEFAULT_RATES = [1.0, 1.8, 4.0, 1.2, 1.4]; // station 3 (index 2) is the initial bottleneck
const STATION_MIN = 0.4;   // seconds per unit (fastest)
const STATION_MAX = 6.0;   // seconds per unit (slowest)

// A unit flowing through the pipeline
interface FlowUnit {
  id: number;
  // position: 0 = at station entrance, 1 = leaving station
  stationIdx: number;   // which station it's at / waiting for
  progress: number;     // 0–1 within that station's processing
  queuePos: number;     // 0 = at station, >0 = in queue (visual offset)
  state: "processing" | "queued" | "transit" | "done";
  transitProgress: number; // 0–1 between stations
}

/* ─────────────────────────────────────────────────────────────────────────────
   DRAW HELPERS
───────────────────────────────────────────────────────────────────────────── */

interface SimState {
  units: FlowUnit[];
  throughputPerSec: number;
  completedLast2s: number;
  bottleneckIdx: number;
}

function drawSim(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  state: SimState,
  rates: number[],
  parallelMode: boolean,
  lang: "en" | "zh",
  pulse: number,
) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = C.void950;
  ctx.fillRect(0, 0, W, H);

  const n = parallelMode ? NUM_STATIONS * 2 : NUM_STATIONS;
  const margin = W < 420 ? 14 : 22;
  const totalW = W - margin * 2;
  const stationW = Math.min(totalW / NUM_STATIONS, 90);
  const gap = (totalW - stationW * NUM_STATIONS) / (NUM_STATIONS - 1);
  const stationH = H < 220 ? 38 : 46;
  const stationY = H / 2 - stationH / 2 - (H < 220 ? 12 : 18);
  const labelY = stationY + stationH + (H < 220 ? 14 : 20);
  const connectorY = stationY + stationH / 2;

  // Station x centres
  const stX = (i: number) => margin + i * (stationW + gap) + stationW / 2;

  // Draw connector lines
  for (let i = 0; i < NUM_STATIONS - 1; i++) {
    const x1 = stX(i) + stationW / 2;
    const x2 = stX(i + 1) - stationW / 2;
    ctx.save();
    ctx.strokeStyle = `${C.steel500}40`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(x1, connectorY);
    ctx.lineTo(x2, connectorY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Arrow head
    const ax = x2 - 3;
    ctx.save();
    ctx.strokeStyle = `${C.steel400}50`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(ax, connectorY - 4);
    ctx.lineTo(ax + 6, connectorY);
    ctx.lineTo(ax, connectorY + 4);
    ctx.stroke();
    ctx.restore();
  }

  // Draw stations
  for (let i = 0; i < NUM_STATIONS; i++) {
    const isBottleneck = i === state.bottleneckIdx;
    const cx = stX(i);
    const rx = cx - stationW / 2;
    const ry = stationY;
    const rw = stationW - 1;

    // Station body
    const fillAlpha = isBottleneck ? "22" : "0f";
    const borderColor = isBottleneck ? C.flux400 : C.steel400;
    const borderAlpha = isBottleneck ? "cc" : "38";
    const glowBlur = isBottleneck ? 12 + 8 * Math.sin(pulse) : 0;

    ctx.save();
    if (isBottleneck && glowBlur > 0) {
      ctx.shadowColor = C.flux500;
      ctx.shadowBlur = glowBlur;
    }
    ctx.fillStyle = isBottleneck ? `${C.flux500}${fillAlpha}` : `${C.steel400}${fillAlpha}`;
    ctx.strokeStyle = `${borderColor}${borderAlpha}`;
    ctx.lineWidth = isBottleneck ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, stationH, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Parallel second lane indicator
    if (parallelMode) {
      const offsetY = stationH + 6;
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = `${C.iris500}0f`;
      ctx.strokeStyle = `${C.iris400}45`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.roundRect(rx, ry + offsetY, rw, stationH - 4, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Connector between lane indicator and main station
      ctx.save();
      ctx.strokeStyle = `${C.iris400}25`;
      ctx.lineWidth = 0.8;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(rx + rw / 2, ry + stationH);
      ctx.lineTo(rx + rw / 2, ry + stationH + 6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Station label — rate in units/sec
    const rateLabel = (1 / rates[i]).toFixed(2);
    ctx.save();
    ctx.font = `${W < 420 ? 7.5 : 8.5}px 'JetBrains Mono', monospace`;
    ctx.textAlign = "center";
    ctx.fillStyle = isBottleneck ? C.flux400 : C.steel400;
    ctx.fillText(`S${i + 1}`, cx, labelY);
    ctx.fillStyle = isBottleneck ? `${C.flux400}99` : `${C.steel400}80`;
    ctx.font = `${W < 420 ? 6.5 : 7.5}px 'JetBrains Mono', monospace`;
    ctx.fillText(`${rateLabel}/s`, cx, labelY + (W < 420 ? 10 : 12));
    ctx.restore();

    // BOTTLENECK badge
    if (isBottleneck) {
      const badgeLabel = lang === "zh" ? "瓶颈" : "NECK";
      const badgeY = stationY - 14;
      ctx.save();
      ctx.fillStyle = `${C.flux500}cc`;
      ctx.strokeStyle = `${C.flux400}88`;
      ctx.lineWidth = 0.8;
      const bw = 34;
      const bh = 11;
      ctx.beginPath();
      ctx.roundRect(cx - bw / 2, badgeY, bw, bh, 3);
      ctx.fill();
      ctx.stroke();
      ctx.shadowColor = C.flux500;
      ctx.shadowBlur = 6;
      ctx.font = `bold ${W < 420 ? 6 : 7}px 'JetBrains Mono', monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.fillText(badgeLabel, cx, badgeY + bh - 2.5);
      ctx.restore();
    }

    // Internal progress bar
    const unitsHere = state.units.filter(
      (u) => u.stationIdx === i && u.state === "processing",
    );
    if (unitsHere.length > 0) {
      const avgProg = unitsHere[0].progress;
      const barY = ry + stationH - 6;
      const barX = rx + 4;
      const barW = rw - 8;
      ctx.save();
      ctx.fillStyle = `${isBottleneck ? C.flux500 : C.iris500}33`;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 4, 2);
      ctx.fill();
      ctx.fillStyle = isBottleneck ? C.flux400 : C.iris400;
      ctx.shadowColor = isBottleneck ? C.flux400 : C.iris400;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW * avgProg, 4, 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Draw units (dots / blobs flowing through the line)
  for (const unit of state.units) {
    if (unit.state === "done") continue;

    let ux = 0;
    let uy = connectorY;

    if (unit.state === "transit") {
      // Between stations
      const fromX = stX(unit.stationIdx - 1);
      const toX = stX(unit.stationIdx) - stationW / 2;
      ux = fromX + stationW / 2 + (toX - (fromX + stationW / 2)) * unit.transitProgress;
    } else if (unit.state === "queued") {
      // Queued up before station — stack behind it
      const cx2 = stX(unit.stationIdx);
      ux = cx2 - stationW / 2 - 6 - unit.queuePos * 10;
      uy = connectorY;
    } else {
      // Processing inside station
      ux = stX(unit.stationIdx);
    }

    const isAtBottleneck =
      unit.stationIdx === state.bottleneckIdx &&
      (unit.state === "processing" || unit.state === "queued");
    const dotColor = unit.state === "queued"
      ? C.gold400
      : isAtBottleneck
      ? C.flux400
      : C.iris400;
    const dotR = unit.state === "queued" ? 4.5 : 5.5;

    ctx.save();
    ctx.shadowColor = dotColor;
    ctx.shadowBlur = 6;
    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(ux, uy, dotR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.void950;
    ctx.beginPath();
    ctx.arc(ux, uy, dotR - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Input arrow (source)
  ctx.save();
  ctx.strokeStyle = `${C.steel400}35`;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.moveTo(margin - 16, connectorY);
  ctx.lineTo(margin + 2, connectorY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Output arrow (sink)
  const endX = margin + totalW;
  ctx.save();
  ctx.strokeStyle = `${C.gold400}55`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(endX + 2, connectorY);
  ctx.lineTo(endX + 18, connectorY);
  ctx.stroke();
  ctx.strokeStyle = C.gold400;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(endX + 14, connectorY - 4);
  ctx.lineTo(endX + 20, connectorY);
  ctx.lineTo(endX + 14, connectorY + 4);
  ctx.stroke();
  ctx.restore();

  // Parallel mode "+2x" label
  if (parallelMode) {
    const mid = margin + totalW / 2;
    const labelPY = connectorY + stationH + 28;
    ctx.save();
    ctx.font = `bold 9px 'JetBrains Mono', monospace`;
    ctx.textAlign = "center";
    ctx.fillStyle = C.iris400;
    ctx.globalAlpha = 0.72;
    ctx.fillText(lang === "zh" ? "× 2 并行通道" : "× 2 parallel lanes", mid, labelPY);
    ctx.restore();
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   THROUGHPUT METER (canvas)
───────────────────────────────────────────────────────────────────────────── */

function drawThroughputMeter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  throughput: number,       // current units/sec
  maxThroughput: number,    // theoretical max (for scale)
  parallelMode: boolean,
  lang: "en" | "zh",
  pulse: number,
) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = C.void900;
  ctx.fillRect(0, 0, W, H);

  const barY = H / 2 - 8;
  const barH = 16;
  const margin = 14;
  const barW = W - margin * 2;

  // Track
  ctx.save();
  ctx.fillStyle = `${C.gold500}14`;
  ctx.beginPath();
  ctx.roundRect(margin, barY, barW, barH, 4);
  ctx.fill();
  ctx.restore();

  // Fill
  const pct = Math.min(throughput / maxThroughput, 1);
  const grad = ctx.createLinearGradient(margin, 0, margin + barW, 0);
  grad.addColorStop(0, `${C.gold500}99`);
  grad.addColorStop(0.6, C.gold400);
  grad.addColorStop(1, parallelMode ? C.iris400 : C.gold400);

  if (pct > 0) {
    ctx.save();
    ctx.fillStyle = grad;
    ctx.shadowColor = C.gold400;
    ctx.shadowBlur = 8 + 4 * Math.sin(pulse * 2);
    ctx.beginPath();
    ctx.roundRect(margin, barY, barW * pct, barH, 4);
    ctx.fill();
    ctx.restore();
  }

  // Throughput value
  ctx.save();
  ctx.font = `bold 10px 'JetBrains Mono', monospace`;
  ctx.textAlign = "left";
  ctx.fillStyle = C.gold400;
  ctx.shadowColor = C.gold400;
  ctx.shadowBlur = 6;
  const tpLabel = lang === "zh"
    ? `吞吐量  ${throughput.toFixed(2)} 件/秒`
    : `Throughput  ${throughput.toFixed(2)} units/s`;
  ctx.fillText(tpLabel, margin, barY - 5);
  ctx.restore();

  // Max marker
  ctx.save();
  ctx.font = `8px 'JetBrains Mono', monospace`;
  ctx.textAlign = "right";
  ctx.fillStyle = `${C.steel400}60`;
  ctx.fillText(`max ${maxThroughput.toFixed(2)}`, margin + barW, barY - 5);
  ctx.restore();

  // "2x line = 2 factories" note in parallel mode
  if (parallelMode) {
    ctx.save();
    ctx.font = `bold 8px 'JetBrains Mono', monospace`;
    ctx.textAlign = "center";
    ctx.fillStyle = C.iris400;
    ctx.globalAlpha = 0.9;
    ctx.fillText(
      lang === "zh" ? "两条产线 = 两座工厂" : "2× line = 2 factories",
      W / 2, barY + barH + 14,
    );
    ctx.restore();
  }

  // Scale ticks
  for (let i = 0; i <= 4; i++) {
    const tx = margin + (barW * i) / 4;
    ctx.save();
    ctx.strokeStyle = `${C.steel400}20`;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(tx, barY + barH + 2);
    ctx.lineTo(tx, barY + barH + 6);
    ctx.stroke();
    ctx.restore();
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   SIMULATION CANVAS COMPONENT
───────────────────────────────────────────────────────────────────────────── */

interface SimCanvasProps {
  rates: number[];
  parallelMode: boolean;
  lang: "en" | "zh";
  onThroughputChange: (tp: number, bottleneck: number) => void;
}

function SimCanvas({ rates, parallelMode, lang, onThroughputChange }: SimCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const stateRef = useRef<SimState>({
    units: [],
    throughputPerSec: 0,
    completedLast2s: 0,
    bottleneckIdx: 0,
  });
  const nextIdRef = useRef(1);
  const lastTsRef = useRef<number>(0);
  const pulseRef = useRef(0);

  // completion tracking — ring buffer of timestamps in last 3s
  const completionTimesRef = useRef<number[]>([]);
  const lastOnChangeRef = useRef(0);

  const ratesRef = useRef(rates);
  ratesRef.current = rates;
  const parallelRef = useRef(parallelMode);
  parallelRef.current = parallelMode;
  const langRef = useRef(lang);
  langRef.current = lang;

  const onTpRef = useRef(onThroughputChange);
  onTpRef.current = onThroughputChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx2 = canvas.getContext("2d");
      if (ctx2) ctx2.scale(dpr, dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Seed with a few initial units spread across stations
    stateRef.current.units = [];
    for (let i = 0; i < NUM_STATIONS; i++) {
      stateRef.current.units.push({
        id: nextIdRef.current++,
        stationIdx: i,
        progress: i / NUM_STATIONS, // staggered
        queuePos: 0,
        state: "processing",
        transitProgress: 0,
      });
    }

    // Emit initial spawn every ~bottleneck period
    let spawnTimer = 0;

    const tick = (ts: number) => {
      if (!lastTsRef.current) lastTsRef.current = ts;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.08);
      lastTsRef.current = ts;
      pulseRef.current += dt * 2.5;

      const currentRates = ratesRef.current;
      const parallel = parallelRef.current;

      // Find bottleneck = station with smallest 1/rate (lowest throughput capacity)
      let bnIdx = 0;
      let maxTime = 0;
      for (let i = 0; i < NUM_STATIONS; i++) {
        if (currentRates[i] > maxTime) {
          maxTime = currentRates[i];
          bnIdx = i;
        }
      }
      stateRef.current.bottleneckIdx = bnIdx;

      // Bottleneck effective throughput: 1/rate[bnIdx], doubled if parallel
      const baseThrough = 1 / currentRates[bnIdx];
      const effectiveThrough = parallel ? baseThrough * 2 : baseThrough;

      // Spawn units at input rate = throughput (so line is constantly loaded)
      // We spawn at the bottleneck rate to ensure queues form
      const spawnInterval = currentRates[bnIdx] * (parallel ? 0.5 : 1.0);
      spawnTimer += dt;
      if (spawnTimer >= spawnInterval) {
        spawnTimer -= spawnInterval;
        // Spawn a new unit at station 0
        const existAtS0 = stateRef.current.units.filter(
          (u) => u.stationIdx === 0 && (u.state === "processing" || u.state === "queued"),
        );
        if (existAtS0.length < 4) {
          stateRef.current.units.push({
            id: nextIdRef.current++,
            stationIdx: 0,
            progress: 0,
            queuePos: existAtS0.length,
            state: existAtS0.length === 0 ? "processing" : "queued",
            transitProgress: 0,
          });
        }
      }

      // Update each unit
      const newUnits: FlowUnit[] = [];
      const toRemove = new Set<number>();

      for (const unit of stateRef.current.units) {
        if (unit.state === "done") {
          toRemove.add(unit.id);
          continue;
        }

        if (unit.state === "transit") {
          const updatedUnit = { ...unit, transitProgress: unit.transitProgress + dt * 3.2 };
          if (updatedUnit.transitProgress >= 1) {
            // Arrived at next station; check if it can process
            const si = updatedUnit.stationIdx;
            const occupying = newUnits.filter(
              (u) => u.stationIdx === si && (u.state === "processing" || u.state === "queued"),
            ).length + stateRef.current.units.filter(
              (u) => u.id !== unit.id && u.stationIdx === si && u.state === "processing",
            ).length;
            const queuePos = occupying;
            newUnits.push({
              ...updatedUnit,
              transitProgress: 0,
              progress: 0,
              queuePos,
              state: queuePos === 0 ? "processing" : "queued",
            });
          } else {
            newUnits.push(updatedUnit);
          }
          continue;
        }

        if (unit.state === "queued") {
          newUnits.push(unit);
          continue;
        }

        // Processing
        const stationRate = currentRates[unit.stationIdx];
        const processingSpeed = 1 / stationRate; // progress units per sec
        const updatedProgress = unit.progress + dt * processingSpeed;

        if (updatedProgress >= 1) {
          // Done with this station
          const nextSi = unit.stationIdx + 1;
          if (nextSi >= NUM_STATIONS) {
            // Finished the whole line
            const nowT = ts / 1000;
            completionTimesRef.current.push(nowT);
            // Prune old completions
            completionTimesRef.current = completionTimesRef.current.filter(
              (t) => nowT - t < 3,
            );
            toRemove.add(unit.id);

            // Promote queued unit at this station
            const queued = stateRef.current.units.filter(
              (u) => u.stationIdx === unit.stationIdx && u.state === "queued",
            ).sort((a, b) => a.queuePos - b.queuePos);
            if (queued.length > 0) {
              const promote = queued[0];
              newUnits.push({ ...promote, state: "processing", progress: 0, queuePos: 0 });
              toRemove.add(promote.id);
            }
          } else {
            // Move to transit toward next station
            newUnits.push({
              ...unit,
              progress: 1,
              state: "transit",
              transitProgress: 0,
              stationIdx: nextSi,
            });

            // Promote queued unit at current station
            const queued = stateRef.current.units.filter(
              (u) => u.stationIdx === unit.stationIdx && u.state === "queued",
            ).sort((a, b) => a.queuePos - b.queuePos);
            if (queued.length > 0) {
              const promote = queued[0];
              newUnits.push({ ...promote, state: "processing", progress: 0, queuePos: 0 });
              toRemove.add(promote.id);
            }
          }
        } else {
          newUnits.push({ ...unit, progress: updatedProgress });
        }
      }

      stateRef.current.units = newUnits.filter((u) => !toRemove.has(u.id));

      // Compute throughput from completions in last 3s
      const nowSec = ts / 1000;
      const recentCompletions = completionTimesRef.current.filter((t) => nowSec - t < 3).length;
      const measuredThroughput = recentCompletions / 3;
      stateRef.current.throughputPerSec = measuredThroughput;

      // Notify parent
      if (nowSec - lastOnChangeRef.current > 0.25) {
        lastOnChangeRef.current = nowSec;
        onTpRef.current(effectiveThrough, bnIdx);
      }

      // Draw
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        drawSim(
          ctx,
          rect.width,
          rect.height,
          stateRef.current,
          currentRates,
          parallel,
          langRef.current,
          pulseRef.current,
        );
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, []); // deliberate: simulation loop is self-contained, reads from refs

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      aria-label={lang === "zh" ? "生产线瓶颈模拟" : "Production line bottleneck simulation"}
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   THROUGHPUT DISPLAY CANVAS (separate, calmer)
───────────────────────────────────────────────────────────────────────────── */

interface ThroughputMeterProps {
  throughput: number;
  maxThroughput: number;
  parallelMode: boolean;
  lang: "en" | "zh";
}

function ThroughputMeterCanvas({ throughput, maxThroughput, parallelMode, lang }: ThroughputMeterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const pulseRef = useRef(0);
  const lastTsRef = useRef(0);

  const tpRef = useRef(throughput);
  tpRef.current = throughput;
  const maxRef = useRef(maxThroughput);
  maxRef.current = maxThroughput;
  const parallelRef = useRef(parallelMode);
  parallelRef.current = parallelMode;
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx2 = canvas.getContext("2d");
      if (ctx2) ctx2.scale(dpr, dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = (ts: number) => {
      if (!lastTsRef.current) lastTsRef.current = ts;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.05);
      lastTsRef.current = ts;
      pulseRef.current += dt * 2.0;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        drawThroughputMeter(
          ctx, rect.width, rect.height,
          tpRef.current, maxRef.current,
          parallelRef.current, langRef.current, pulseRef.current,
        );
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full" aria-label={lang === "zh" ? "吞吐量仪表" : "Throughput meter"} />;
}

/* ─────────────────────────────────────────────────────────────────────────────
   STATION SLIDER
───────────────────────────────────────────────────────────────────────────── */

interface StationSliderProps {
  index: number;
  rate: number;          // seconds per unit
  isBottleneck: boolean;
  lang: "en" | "zh";
  onChange: (idx: number, val: number) => void;
}

function StationSlider({ index, rate, isBottleneck, lang, onChange }: StationSliderProps) {
  const L = (en: string, zh: string) => lang === "zh" ? zh : en;
  const unitRate = 1 / rate; // units per second

  return (
    <div
      className="panel rounded-xl p-3 flex flex-col gap-2 transition-all duration-300"
      style={{
        borderColor: isBottleneck ? `${C.flux400}88` : `${C.steel400}22`,
        boxShadow: isBottleneck ? `0 0 24px -8px ${C.flux500}88` : undefined,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{
              backgroundColor: isBottleneck ? C.flux400 : C.steel400,
              boxShadow: isBottleneck ? `0 0 6px ${C.flux400}` : undefined,
            }}
          />
          <span
            className="label-mono text-[0.58rem]"
            style={{ color: isBottleneck ? C.flux400 : C.steel400 }}
          >
            {L(`Station ${index + 1}`, `站 ${index + 1}`)}
            {isBottleneck && (
              <span
                className="ml-1.5 rounded px-1 py-0.5 text-[0.55rem]"
                style={{
                  background: `${C.flux500}22`,
                  border: `1px solid ${C.flux400}55`,
                  color: C.flux400,
                  letterSpacing: "0.12em",
                }}
              >
                {L("BOTTLENECK", "瓶颈")}
              </span>
            )}
          </span>
        </div>
        <span
          className="font-mono text-[0.68rem] font-bold"
          style={{ color: isBottleneck ? C.flux400 : C.gold400 }}
        >
          {unitRate.toFixed(2)} {L("u/s", "件/秒")}
        </span>
      </div>

      <input
        type="range"
        min={STATION_MIN}
        max={STATION_MAX}
        step={0.05}
        value={rate}
        onChange={(e) => onChange(index, parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{
          background: isBottleneck
            ? `linear-gradient(90deg, ${C.flux500}88, ${C.flux400})`
            : `linear-gradient(90deg, ${C.iris500}66, ${C.iris400}99)`,
          accentColor: isBottleneck ? C.flux400 : C.iris400,
        }}
        aria-label={
          lang === "zh"
            ? `站 ${index + 1} 速率调整`
            : `Station ${index + 1} rate adjustment`
        }
      />

      <div className="flex justify-between font-mono text-[0.55rem]" style={{ color: C.ink500 }}>
        <span style={{ color: C.plasm400 }}>{L("fast", "快")}</span>
        <span style={{ color: `${C.steel400}60` }}>{L("slow", "慢")}</span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────────────────────── */

export default function BottleneckSim() {
  const { lang } = useLang();
  const L = useCallback((en: string, zh: string) => lang === "zh" ? zh : en, [lang]);

  const [rates, setRates] = useState<number[]>(DEFAULT_RATES);
  const [parallelMode, setParallelMode] = useState(false);
  const [throughput, setThroughput] = useState(0);
  const [bottleneckIdx, setBottleneckIdx] = useState(2);

  const handleRateChange = useCallback((idx: number, val: number) => {
    setRates((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  }, []);

  const handleThroughputChange = useCallback((tp: number, bnIdx: number) => {
    setThroughput(tp);
    setBottleneckIdx(bnIdx);
  }, []);

  // Theoretical max throughput (for meter scale)
  const theoreticalMax = (1 / Math.min(...rates)) * (parallelMode ? 2 : 1);
  const bottleneckRate = rates[bottleneckIdx];
  const theoreticalTP = (1 / bottleneckRate) * (parallelMode ? 2 : 1);

  // Non-bottleneck note: optimising any non-bottleneck station to max has no effect
  const nonBottleneckAtMax = rates
    .map((r, i) => ({ r, i }))
    .filter(({ r, i }) => i !== bottleneckIdx && r <= STATION_MIN + 0.1);
  const showWastedEffortNote = nonBottleneckAtMax.length > 0;

  return (
    <div className="w-full flex flex-col gap-10">

      {/* ── Section header ── */}
      <div className="flex flex-col gap-3">
        <div className="label-mono" style={{ color: C.flux400 }}>
          {L("Theme 04 · Extreme Urgency · Speed", "主题04 · 极度紧迫 · 速度")}
        </div>
        <h2 className={`display text-3xl md:text-4xl leading-tight spark-text ${lang === "zh" ? "zh" : ""}`}>
          {L("The Bottleneck Law", "瓶颈定律")}
        </h2>
        <p
          className={`text-sm max-w-2xl leading-relaxed ${lang === "zh" ? "zh" : ""}`}
          style={{
            color: C.ink300,
            fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
          }}
        >
          {L(
            "Every system's throughput is governed by a single constraint — the slowest station. Speeding up any other station wastes energy. The only lever that matters is the bottleneck. Once you break it, a new one emerges. Identify, attack, repeat. That is the rate of progress.",
            "任何系统的吞吐量都由单一约束决定——最慢的那个环节。加速其他任何环节都是无效投入。唯一有意义的杠杆，就是瓶颈。一旦突破，新的瓶颈将浮现。识别、攻克、重复。这就是进步的速率。",
          )}
        </p>
      </div>

      <div className="h-px rule-flux opacity-40 rounded-full" />

      {/* ── SIMULATION CANVAS ── */}
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div className="label-mono" style={{ color: C.flux400 }}>
            {L("Live Production Line", "实时生产线")}
          </div>
          {/* Serial / Parallel toggle */}
          <button
            onClick={() => setParallelMode((p) => !p)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-200 text-[0.68rem] font-mono"
            style={{
              borderColor: parallelMode ? `${C.iris400}88` : `${C.steel400}40`,
              background: parallelMode ? `${C.iris500}18` : "transparent",
              color: parallelMode ? C.iris400 : C.steel400,
            }}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0 transition-colors duration-200"
              style={{ backgroundColor: parallelMode ? C.iris400 : C.steel400 }}
            />
            {parallelMode
              ? L("Parallel (2 lines)", "并行（2条线）")
              : L("Serial (1 line)", "串行（1条线）")}
          </button>
        </div>

        {/* Canvas */}
        <div
          className="relative rounded-2xl overflow-hidden border"
          style={{
            background: C.void950,
            borderColor: `${C.flux500}28`,
            boxShadow: `0 0 60px -28px ${C.flux500}44`,
          }}
        >
          <div style={{ height: 170 }}>
            <SimCanvas
              rates={rates}
              parallelMode={parallelMode}
              lang={lang}
              onThroughputChange={handleThroughputChange}
            />
          </div>
        </div>

        {/* Throughput meter */}
        <div
          className="relative rounded-xl overflow-hidden border"
          style={{
            background: C.void900,
            borderColor: `${C.gold500}20`,
            boxShadow: `0 0 40px -20px ${C.gold500}44`,
          }}
        >
          <div style={{ height: 68 }}>
            <ThroughputMeterCanvas
              throughput={theoreticalTP}
              maxThroughput={theoreticalMax}
              parallelMode={parallelMode}
              lang={lang}
            />
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: L("Throughput", "吞吐量"),
              value: `${theoreticalTP.toFixed(3)} ${L("u/s", "件/秒")}`,
              color: C.gold400,
            },
            {
              label: L("Bottleneck", "瓶颈站"),
              value: `${L("Station", "站")} ${bottleneckIdx + 1}`,
              color: C.flux400,
            },
            {
              label: L("Line mode", "运行模式"),
              value: parallelMode ? L("Parallel ×2", "并行 ×2") : L("Serial ×1", "串行 ×1"),
              color: parallelMode ? C.iris400 : C.steel400,
            },
            {
              label: L("Bottleneck rate", "瓶颈速率"),
              value: `${(1 / bottleneckRate).toFixed(3)} ${L("u/s", "件/秒")}`,
              color: C.plasm400,
            },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="panel rounded-xl px-4 py-3 flex flex-col gap-1"
              style={{ borderColor: `${color}22` }}
            >
              <span className="label-mono text-[0.56rem]" style={{ color: `${color}88` }}>
                {label}
              </span>
              <span
                className="font-mono text-sm font-bold"
                style={{ color }}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* Wasted effort note */}
        {showWastedEffortNote && (
          <div
            className={`rounded-xl border px-4 py-3 text-[0.76rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
            style={{
              borderColor: `${C.plasm500}33`,
              background: `${C.plasm500}08`,
              color: C.plasm400,
              fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
            }}
          >
            {L(
              "One or more non-bottleneck stations are already at maximum speed — yet total throughput hasn't changed. Optimising a non-bottleneck is wasted effort.",
              "一个或多个非瓶颈站已达最大速率——但总吞吐量并未提升。优化非瓶颈是无效投入。",
            )}
          </div>
        )}
      </div>

      <div className="h-px rule-flux opacity-25 rounded-full" />

      {/* ── RATE SLIDERS ── */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="label-mono" style={{ color: C.steel400 }}>
            {L("Adjust Station Rates", "调整各站速率")}
          </div>
          <p
            className={`text-[0.74rem] leading-relaxed max-w-xl ${lang === "zh" ? "zh" : ""}`}
            style={{
              color: C.ink500,
              fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
            }}
          >
            {L(
              "Drag left to speed up a station. Watch the bottleneck badge migrate as you increase the slowest station — and the new slowest takes over.",
              "向左拖动以加速某站。当你提高最慢站的速率时，观察瓶颈标志如何迁移——新的最慢站将接管。",
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {rates.map((r, i) => (
            <StationSlider
              key={i}
              index={i}
              rate={r}
              isBottleneck={i === bottleneckIdx}
              lang={lang}
              onChange={handleRateChange}
            />
          ))}
        </div>

        {/* Reset button */}
        <div className="flex justify-end">
          <button
            onClick={() => {
              setRates([...DEFAULT_RATES]);
              setParallelMode(false);
            }}
            className="px-4 py-2 rounded-full border text-[0.68rem] font-mono transition-all duration-200"
            style={{
              borderColor: `${C.steel400}35`,
              color: C.steel400,
              background: "transparent",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = `${C.flux400}55`;
              (e.currentTarget as HTMLButtonElement).style.color = C.flux400;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = `${C.steel400}35`;
              (e.currentTarget as HTMLButtonElement).style.color = C.steel400;
            }}
          >
            {L("Reset defaults", "重置默认值")}
          </button>
        </div>
      </div>

      <div className="h-px rule-flux opacity-25 rounded-full" />

      {/* ── EDITORIAL INSIGHT ── */}
      <div className="flex flex-col gap-5">
        <div className="label-mono" style={{ color: C.gold500 }}>
          {L("The Principle", "核心原则")}
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              title: L("Throughput is governed by one constraint", "吞吐量由单一约束决定"),
              body: L(
                "No matter how fast every other station runs, the line's output rate equals exactly 1 ÷ (slowest station's cycle time). In Eliot Goldratt's Theory of Constraints, this is the drum — the single resource that sets the beat for the entire system.",
                "无论其他站运行多快，整条线的产出速率精确等于 1 ÷（最慢站的循环时间）。在高德拉特的约束理论中，这就是「鼓」——决定整个系统节拍的唯一资源。",
              ),
              color: C.flux400,
            },
            {
              title: L("Optimising a non-bottleneck accomplishes nothing", "优化非瓶颈毫无意义"),
              body: L(
                "A faster non-bottleneck station only builds queue in front of the bottleneck. The work-in-progress inventory grows; the exit rate does not. The simulation above makes this tactile — watch units pile up while throughput stays flat.",
                "加速非瓶颈站只会在瓶颈前堆积队列。在制品库存增长，但产出速率不变。上方的模拟使这一现象直观可感——观察单元如何堆积，而吞吐量保持不变。",
              ),
              color: C.gold500,
            },
            {
              title: L("Parallelism is a second factory, not a faster one", "并行是第二座工厂，而非更快的工厂"),
              body: L(
                "Doubling the number of lines doubles throughput — but each line still has its own bottleneck. Parallelism increases capacity, not speed-per-unit. Two production lines at 2× speed equal two factories at 1× speed: the math is the same, the capital is double.",
                "将产线数量翻倍可以使吞吐量翻倍——但每条线仍有自己的瓶颈。并行增加的是产能，而非单件速度。两条速度为2×的产线等于两座速度为1×的工厂：数学相同，资本翻倍。",
              ),
              color: C.iris400,
            },
          ].map(({ title, body, color }) => (
            <div
              key={title}
              className="panel rounded-xl p-4 flex flex-col gap-3"
              style={{ borderColor: `${color}22` }}
            >
              <h4
                className={`display text-base font-bold leading-snug ${lang === "zh" ? "zh" : ""}`}
                style={{ color }}
              >
                {title}
              </h4>
              <p
                className={`text-[0.76rem] leading-relaxed ${lang === "zh" ? "zh" : ""}`}
                style={{
                  color: C.ink300,
                  fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
                }}
              >
                {body}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Closing observation ── */}
      <div
        className={`rounded-xl border px-5 py-4 text-sm leading-relaxed ${lang === "zh" ? "zh" : ""}`}
        style={{
          borderColor: `${C.flux500}18`,
          background: `${C.flux500}05`,
          fontFamily: lang === "zh" ? undefined : '"Newsreader", serif',
          color: `${C.ink300}cc`,
        }}
      >
        {L(
          "Musk's operating cadence at SpaceX and Tesla is a continuous bottleneck hunt: identify the constraint on rocket production, on battery cell throughput, on chip yield — then apply maximum engineering force to that single point. Once it moves, move with it. The rate of innovation is not the average speed of all stations. It is the speed of the worst one.",
          "马斯克在SpaceX和特斯拉的运营节奏，是一场持续的瓶颈搜寻：识别火箭产能、电池芯产出、芯片良率上的约束——然后将最大工程力量集中于那一个点。一旦它移动，随之移动。创新速率不是所有环节的平均速度。它是最差那个环节的速度。",
        )}
      </div>
    </div>
  );
}
