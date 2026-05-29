"use client";

import { useEffect, useRef } from "react";

/* ElonField — full-bleed animated hero background.
   Editorial space-trajectory field: faint carbon-black starfield, slow
   elliptical orbital rings, a signature red ascending rocket-trajectory arc
   that sweeps up-right in a slow loop, one amber "planet" accent point,
   and subtle mouse parallax — evoking SpaceX/Mars without being literal.
   Palette (site bg #08080a):
     stars      steel     #9aa0b4  / white low-alpha
     orbits     iris      #5b8def  low alpha
     trajectory flux-red  #ef3b2e / #ff6f5e  soft additive glow
     accent     amber     #f0c46a  (planet)
   Restrained, cinematic, editorial — not neon, not busy.               */

/* ── types ──────────────────────────────────────────────────────────────── */
interface Star {
  x: number;      // 0..1 canvas fraction
  y: number;
  r: number;      // radius px (logical)
  a: number;      // base alpha
  tw: number;     // twinkle frequency
  phase: number;
}

interface OrbitalRing {
  cx: number;     // 0..1 canvas fraction
  cy: number;
  rx: number;     // semi-axis x px
  ry: number;
  tilt: number;   // rotation radians
  alpha: number;
  dashOffset: number;
  dashSpeed: number;
}

/* ── deterministic LCG ──────────────────────────────────────────────────── */
function makeLCG(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = ((s * 9301 + 49297) >>> 0) % 233280;
    return s / 233280;
  };
}

/* ── bezier point helper ────────────────────────────────────────────────── */
function cubicBezier(
  t: number,
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
): [number, number] {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return [
    mt2 * mt * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t2 * t * p3[0],
    mt2 * mt * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t2 * t * p3[1],
  ];
}

/* ── component ──────────────────────────────────────────────────────────── */
export default function ElonField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr    = Math.min(window.devicePixelRatio || 1, 2);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0, h = 0;

    /* ── scene state ──────────────────────────────────────────────────── */
    let stars: Star[]        = [];
    let rings: OrbitalRing[] = [];

    /* ── resize + reinit ──────────────────────────────────────────────── */
    function resize() {
      const rect = canvas!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas!.width  = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    }

    function init() {
      const rand = makeLCG(0xad3f9c2e);

      /* ── stars ─────────────────────────────────────────────────────── */
      const sCount = w < 640 ? 90 : w < 1200 ? 140 : 200;
      stars = [];
      for (let i = 0; i < sCount; i++) {
        stars.push({
          x:     rand(),
          y:     rand(),
          r:     0.35 + rand() * 1.0,
          a:     0.08 + rand() * 0.30,
          tw:    0.3  + rand() * 1.2,
          phase: rand() * Math.PI * 2,
        });
      }

      /* ── orbital rings ─────────────────────────────────────────────── */
      //  Three rings: one large outer, one mid, one small inner — tilted
      //  ellipses suggesting a planetary system / orbital diagram
      const baseRX = Math.min(w, h) * 0.48;
      rings = [
        {
          cx: 0.52, cy: 0.44,
          rx: baseRX * 1.00, ry: baseRX * 0.28,
          tilt:  0.18, alpha: 0.10,
          dashOffset: 0, dashSpeed: -0.18,
        },
        {
          cx: 0.50, cy: 0.46,
          rx: baseRX * 0.60, ry: baseRX * 0.18,
          tilt: -0.12, alpha: 0.13,
          dashOffset: 0, dashSpeed:  0.24,
        },
        {
          cx: 0.51, cy: 0.42,
          rx: baseRX * 0.28, ry: baseRX * 0.09,
          tilt:  0.32, alpha: 0.09,
          dashOffset: 0, dashSpeed: -0.10,
        },
      ];
    }

    resize();

    /* ── mouse parallax ─────────────────────────────────────────────────── */
    let mx = 0, my = 0;
    const onMove = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth  - 0.5) * 2;   // -1..1
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove);

    /* ── draw stars ─────────────────────────────────────────────────────── */
    function drawStars(tick: number) {
      for (const s of stars) {
        // subtle parallax: far stars barely move, nearer ones a touch more
        const depth = s.r / 1.35;  // use size as a depth proxy (bigger = nearer)
        const px = s.x * w + mx * w * 0.006 * depth;
        const py = s.y * h + my * h * 0.004 * depth;

        const twinkle = 0.5 + 0.5 * Math.sin(tick * 0.012 * s.tw + s.phase);
        const alpha   = s.a * (0.55 + 0.45 * twinkle);

        // faint white/steel mix: larger stars slightly whiter
        const white = Math.min(1, s.r / 1.35);
        const rC = Math.round(154 + white * 101);  // 154→255
        const gC = Math.round(160 + white * 95);
        const bC = Math.round(180 + white * 75);

        ctx!.fillStyle = `rgba(${rC},${gC},${bC},${alpha.toFixed(3)})`;
        ctx!.beginPath();
        ctx!.arc(px, py, s.r, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    /* ── draw orbital rings ─────────────────────────────────────────────── */
    function drawRings() {
      for (const ring of rings) {
        const cx = ring.cx * w + mx * w * 0.010;
        const cy = ring.cy * h + my * h * 0.006;
        const { rx, ry, tilt, alpha, dashOffset } = ring;

        ctx!.save();
        ctx!.translate(cx, cy);
        ctx!.rotate(tilt);

        // dashed ellipse via path approximation
        const SEGS = 180;
        const dashLen  = Math.PI * (rx + ry) / 18;   // ~1/18 circumference
        const gapLen   = dashLen * 1.6;

        ctx!.strokeStyle = `rgba(91,141,239,${alpha.toFixed(3)})`;
        ctx!.lineWidth   = 0.8;
        ctx!.setLineDash([dashLen, gapLen]);
        ctx!.lineDashOffset = dashOffset;

        ctx!.beginPath();
        for (let i = 0; i <= SEGS; i++) {
          const angle = (i / SEGS) * Math.PI * 2;
          const px    = Math.cos(angle) * rx;
          const py    = Math.sin(angle) * ry;
          i === 0 ? ctx!.moveTo(px, py) : ctx!.lineTo(px, py);
        }
        ctx!.closePath();
        ctx!.stroke();
        ctx!.setLineDash([]);

        ctx!.restore();
      }
    }

    /* ── draw amber planet dot ─────────────────────────────────────────── */
    function drawPlanet(tick: number) {
      // sits on the outer ring, drifts slowly along it
      const ring = rings[0];
      if (!ring) return;
      const cx  = ring.cx * w + mx * w * 0.010;
      const cy  = ring.cy * h + my * h * 0.006;
      const angle = tick * 0.0003 + 0.8;   // very slow revolution
      // parametric ellipse rotated by tilt: (rx·cosθ, ry·sinθ) × rotation matrix
      const ex = Math.cos(angle) * ring.rx;
      const ey = Math.sin(angle) * ring.ry;
      const cosT = Math.cos(ring.tilt);
      const sinT = Math.sin(ring.tilt);
      const px = cx + ex * cosT - ey * sinT;
      const py = cy + ex * sinT + ey * cosT;

      // soft amber glow (additive)
      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";
      const grd = ctx!.createRadialGradient(px, py, 0, px, py, 14);
      grd.addColorStop(0,   "rgba(240,196,106,0.30)");
      grd.addColorStop(0.4, "rgba(240,196,106,0.10)");
      grd.addColorStop(1,   "rgba(240,196,106,0)");
      ctx!.fillStyle = grd;
      ctx!.beginPath();
      ctx!.arc(px, py, 14, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.restore();

      // crisp core
      ctx!.fillStyle = "rgba(240,196,106,0.72)";
      ctx!.beginPath();
      ctx!.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx!.fill();
    }

    /* ── draw trajectory arc ─────────────────────────────────────────────── */
    /* A sweeping cubic Bézier that rises from lower-left to upper-right —
       rocket trajectory from Earth toward deep space.
       The arc itself is drawn with a faint red hairline + one additive
       glow pass; a brighter "rocket tip" dot travels along it.             */
    function drawTrajectory(tick: number) {
      if (w === 0 || h === 0) return;

      // Control points (fractions of w/h), shifted slightly by parallax
      const ox = mx * w * 0.018;
      const oy = my * h * 0.012;

      const P0: [number, number] = [w * 0.06  + ox, h * 0.92 + oy];
      const P1: [number, number] = [w * 0.18  + ox, h * 0.55 + oy * 0.6];
      const P2: [number, number] = [w * 0.52  + ox * 0.5, h * 0.14 + oy * 0.3];
      const P3: [number, number] = [w * 0.88  + ox * 0.2, h * 0.04 + oy * 0.1];

      /* ── faint ghost path (hairline) ──────────────────────────────── */
      ctx!.save();
      ctx!.strokeStyle = "rgba(239,59,46,0.12)";
      ctx!.lineWidth   = 1.0;
      ctx!.setLineDash([6, 12]);
      ctx!.beginPath();
      ctx!.moveTo(P0[0], P0[1]);
      ctx!.bezierCurveTo(P1[0], P1[1], P2[0], P2[1], P3[0], P3[1]);
      ctx!.stroke();
      ctx!.setLineDash([]);
      ctx!.restore();

      /* ── additive glow pass ───────────────────────────────────────── */
      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";
      // draw the bezier as a thick soft stroke for glow
      ctx!.strokeStyle = "rgba(239,59,46,0.04)";
      ctx!.lineWidth   = 12;
      ctx!.lineCap     = "round";
      ctx!.beginPath();
      ctx!.moveTo(P0[0], P0[1]);
      ctx!.bezierCurveTo(P1[0], P1[1], P2[0], P2[1], P3[0], P3[1]);
      ctx!.stroke();
      ctx!.globalCompositeOperation = "source-over";
      ctx!.restore();

      /* ── rocket-tip dot traveling along the arc ───────────────────── */
      // t oscillates 0→1→0 with a smooth ease, period ~420 ticks
      const period = 420;
      const rawT   = (tick % period) / period;
      // ease: slow start, fast middle, slow end  (smoothstep × 2 - 1 for ping-pong)
      const pingpong = rawT < 0.5 ? rawT * 2 : (1 - rawT) * 2;
      const tEased   = pingpong * pingpong * (3 - 2 * pingpong); // smoothstep

      const [bx, by] = cubicBezier(tEased, P0, P1, P2, P3);

      // glow halo
      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";
      const dotGrd = ctx!.createRadialGradient(bx, by, 0, bx, by, 18);
      dotGrd.addColorStop(0,   "rgba(255,111,94,0.50)");
      dotGrd.addColorStop(0.3, "rgba(239,59,46,0.20)");
      dotGrd.addColorStop(1,   "rgba(239,59,46,0)");
      ctx!.fillStyle = dotGrd;
      ctx!.beginPath();
      ctx!.arc(bx, by, 18, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.globalCompositeOperation = "source-over";

      // sharp core
      ctx!.fillStyle = "rgba(255,111,94,0.92)";
      ctx!.beginPath();
      ctx!.arc(bx, by, 2.6, 0, Math.PI * 2);
      ctx!.fill();

      // tiny exhaust trail: a few semi-transparent dots behind the tip
      for (let i = 1; i <= 4; i++) {
        const tBack  = Math.max(0, tEased - i * 0.022);
        const [tx2, ty2] = cubicBezier(tBack, P0, P1, P2, P3);
        const ta    = (0.22 - i * 0.05);
        if (ta <= 0) continue;
        ctx!.fillStyle = `rgba(249,115,22,${ta.toFixed(3)})`;
        ctx!.beginPath();
        ctx!.arc(tx2, ty2, 1.8 - i * 0.3, 0, Math.PI * 2);
        ctx!.fill();
      }

      ctx!.restore();
    }

    /* ── ambient vignette ──────────────────────────────────────────────── */
    function drawVignette() {
      const grd = ctx!.createRadialGradient(
        w * 0.5, h * 0.5, Math.min(w, h) * 0.28,
        w * 0.5, h * 0.5, Math.max(w, h) * 0.78,
      );
      grd.addColorStop(0, "rgba(8,8,10,0)");
      grd.addColorStop(1, "rgba(8,8,10,0.55)");
      ctx!.fillStyle = grd;
      ctx!.fillRect(0, 0, w, h);
    }

    /* ── main loop ──────────────────────────────────────────────────────── */
    let tick = 0;
    function frame() {
      tick++;
      ctx!.clearRect(0, 0, w, h);

      // advance orbital ring dash offsets for slow flow illusion
      for (const ring of rings) {
        ring.dashOffset += ring.dashSpeed;
      }

      drawStars(tick);
      drawRings();
      drawPlanet(tick);
      drawTrajectory(tick);
      drawVignette();

      if (!reduce) raf = requestAnimationFrame(frame);
    }

    frame();
    if (reduce) {
      // settle into a static snapshot
      for (let i = 0; i < 12; i++) frame();
    }

    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="h-full w-full" aria-hidden />;
}
