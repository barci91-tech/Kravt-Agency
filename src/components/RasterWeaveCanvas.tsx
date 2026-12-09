import { useEffect, useRef } from 'react';

export interface RasterPreset {
  bpm: number;
  frequency: number;
  amplitude: number;
  accentHex: string;
}

interface RasterWeaveCanvasProps {
  preset: RasterPreset;
  modulation?: number; // 0.3 to 1.8
  className?: string;
}

export function RasterWeaveCanvas({
  preset,
  modulation = 1,
  className = '',
}: RasterWeaveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const presetRef = useRef({ ...preset, modulation });

  useEffect(() => {
    presetRef.current = { ...preset, modulation };
  }, [preset, modulation]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    let frameId = 0;
    let phase = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;
    let lastDrawTime = performance.now();
    let smoothPointerX = 0.5;
    let smoothPointerY = 0.5;
    let smoothBoost = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr =
        coarsePointer || window.innerWidth < 768
          ? 1
          : Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(rect.width, 300);
      height = Math.max(rect.height, 80);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const drawSingleFrame = (dt: number) => {
      const { bpm, frequency, amplitude, accentHex, modulation: mod } = presetRef.current;
      if (!reducedMotion) {
        phase += dt * (0.45 + bpm / 380);
      }

      const ease = 1 - Math.exp(-dt * 5);
      smoothPointerX += (pointerRef.current.x - smoothPointerX) * ease;
      smoothPointerY += (pointerRef.current.y - smoothPointerY) * ease;
      smoothBoost += ((pointerRef.current.active ? 1.16 : 1) - smoothBoost) * ease;

      ctx.clearRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(11, 10, 16, 0.52)';
      ctx.fillRect(0, 0, width, height);

      const lineCount = 14;
      const stepY = height / (lineCount + 3);
      const pointerCenterX = smoothPointerX * width;

      for (let i = 0; i < lineCount; i++) {
        const norm = i / (lineCount - 1);
        const baseY = stepY * (i + 2);
        const lineOpacity = 0.22 + Math.sin(norm * Math.PI) * 0.5;

        ctx.beginPath();
        const samples = width < 480 ? 36 : 72;
        for (let s = 0; s <= samples; s++) {
          const x = (s / samples) * width;
          const distToPointer = Math.abs(x - pointerCenterX) / width;
          const localWarp =
            Math.exp(-distToPointer * distToPointer * 10) * (smoothPointerY - 0.5) * 18;

          const wave1 = Math.sin(x * frequency + phase + i * 0.34);
          const wave2 = Math.cos(x * frequency * 0.52 - phase * 0.65 + i * 0.18);
          const harmonic = (wave1 * 0.65 + wave2 * 0.35) * amplitude * mod * smoothBoost;
          const y = baseY + harmonic * (0.45 + Math.sin(norm * Math.PI) * 0.55) + localWarp;

          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        if (i % 4 === 1) {
          ctx.strokeStyle = accentHex;
          ctx.globalAlpha = Math.min(0.94, lineOpacity + 0.25);
          ctx.lineWidth = 1.65;
        } else if (i % 4 === 3) {
          ctx.strokeStyle = '#9E9FB0';
          ctx.globalAlpha = lineOpacity * 0.65;
          ctx.lineWidth = 1.05;
        } else if (i % 4 === 2) {
          ctx.strokeStyle = '#FACC15';
          ctx.globalAlpha = lineOpacity * 0.78;
          ctx.lineWidth = 1.1;
        } else {
          ctx.strokeStyle = '#E4E6EF';
          ctx.globalAlpha = lineOpacity * 0.3;
          ctx.lineWidth = 0.8;
        }

        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (!isVisible) {
        frameId = 0;
        return;
      }
      const dt = Math.min(Math.max((now - lastDrawTime) / 1000, 0.001), 0.035);
      lastDrawTime = now;
      drawSingleFrame(dt);
      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    drawSingleFrame(0.016);
    if (!reducedMotion) {
      frameId = window.requestAnimationFrame(tick);
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !reducedMotion && !frameId) {
          lastDrawTime = performance.now();
          frameId = window.requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(canvas);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current = {
        x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
        active: true,
      };
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="raster-weave-canvas"
      aria-label="Интерактивная визуализация аналоговой волны в стиле Raster Weaver"
      className={`block h-full w-full ${className}`}
    />
  );
}
