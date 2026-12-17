"use client";

import { useEffect, useRef } from "react";

interface FallbackRoseProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion?: boolean;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Graceful 2D Canvas botanical rose fallback used when WebGL is unavailable.
 * Mirrors the scroll-driven unfolding progression of the primary 3D rose.
 */
export default function FallbackRose({
  progressRef,
  reducedMotion = false,
}: FallbackRoseProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let smoothed = reducedMotion ? 1 : progressRef.current;

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawPetal = (
      cx: number,
      cy: number,
      angle: number,
      dist: number,
      rx: number,
      ry: number,
      openFactor: number,
      tone: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.translate(0, -dist);

      const scaleY = 0.72 + openFactor * 0.38;
      const scaleX = 0.85 + openFactor * 0.2;
      ctx.scale(scaleX, scaleY);

      ctx.beginPath();
      ctx.moveTo(0, ry * 0.35);
      ctx.bezierCurveTo(-rx * 1.15, ry * 0.05, -rx * 0.95, -ry * 0.9, 0, -ry);
      ctx.bezierCurveTo(rx * 0.95, -ry * 0.9, rx * 1.15, ry * 0.05, 0, ry * 0.35);
      ctx.closePath();

      const grad = ctx.createRadialGradient(0, -ry * 0.15, ry * 0.05, 0, -ry * 0.25, ry * 1.15);
      const baseL = 12 + tone * 14;
      const midL = 22 + tone * 18;
      const edgeL = 38 + tone * 18;
      grad.addColorStop(0, `hsl(344, 78%, ${baseL}%)`);
      grad.addColorStop(0.58, `hsl(345, 76%, ${midL}%)`);
      grad.addColorStop(0.92, `hsl(343, 80%, ${edgeL}%)`);
      grad.addColorStop(1, `hsl(342, 85%, ${edgeL + 12}%)`);

      ctx.fillStyle = grad;
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 4;
      ctx.fill();

      // Delicate backlit margin sheen
      ctx.strokeStyle = "rgba(255, 130, 165, 0.24)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Subtle central vein
      ctx.beginPath();
      ctx.moveTo(0, ry * 0.28);
      ctx.quadraticCurveTo(0, -ry * 0.35, 0, -ry * 0.85);
      ctx.strokeStyle = "rgba(255, 180, 200, 0.1)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.restore();
    };

    const render = (time: number) => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const target = reducedMotion ? 1 : clamp01(progressRef.current);
      smoothed += (target - smoothed) * (reducedMotion ? 1 : 0.12);
      const p = easeInOutCubic(smoothed);

      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h * 0.52;
      const baseScale = Math.min(w, h) * 0.28;
      const sway = reducedMotion ? 0 : Math.sin(time * 0.0005) * 0.02;

      // Soft botanical spotlight aura
      const aura = ctx.createRadialGradient(cx, cy, baseScale * 0.1, cx, cy, baseScale * 1.9);
      aura.addColorStop(0, "rgba(180, 24, 68, 0.24)");
      aura.addColorStop(0.55, "rgba(24, 48, 30, 0.12)");
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      // Stem
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy + baseScale * 0.2);
      ctx.quadraticCurveTo(cx - baseScale * 0.12, cy + baseScale * 1.1, cx + baseScale * 0.06, h);
      ctx.strokeStyle = "#1f3c23";
      ctx.lineWidth = Math.max(4, baseScale * 0.05);
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();

      // Sepals
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3 + sway;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.translate(0, -baseScale * (0.28 + p * 0.48));
        ctx.beginPath();
        ctx.moveTo(0, baseScale * 0.25);
        ctx.quadraticCurveTo(-baseScale * 0.16, 0, 0, -baseScale * 0.55);
        ctx.quadraticCurveTo(baseScale * 0.16, 0, 0, baseScale * 0.25);
        ctx.fillStyle = "#1e3d24";
        ctx.fill();
        ctx.restore();
      }

      // Layered spiral rose petals (outermost first)
      const total = 24;
      const goldenAngle = 2.39996323;
      for (let i = 0; i < total; i++) {
        const layerRatio = 1 - i / (total - 1); // 1 outer -> 0 inner
        const a = i * goldenAngle + sway * (0.5 + layerRatio);
        const openLocal = clamp01((p - (1 - layerRatio) * 0.18) / 0.82);
        const dist = baseScale * (0.04 + layerRatio * (0.1 + openLocal * 0.48));
        const rx = baseScale * (0.22 + layerRatio * 0.34);
        const ry = baseScale * (0.28 + layerRatio * 0.42);
        const tone = layerRatio * 0.55 + openLocal * 0.4;
        drawPetal(cx, cy, a, dist, rx, ry, openLocal, tone);
      }

      // Warm golden inner heart (revealed as rose opens)
      const heartAlpha = clamp01((p - 0.35) / 0.55);
      if (heartAlpha > 0.01) {
        const heart = ctx.createRadialGradient(cx, cy, 1, cx, cy, baseScale * 0.22);
        heart.addColorStop(0, `rgba(255, 210, 125, ${heartAlpha * 0.85})`);
        heart.addColorStop(0.5, `rgba(218, 120, 60, ${heartAlpha * 0.35})`);
        heart.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = heart;
        ctx.beginPath();
        ctx.arc(cx, cy, baseScale * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [progressRef, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      aria-hidden="true"
    />
  );
}
