import { useEffect, useRef, useState } from 'react';
import { STUDIO_BACKDROP_IMAGE } from '../data/kravtData';
import { subscribeMusicalPulse } from '../lib/musicalPulse';
import { computeScrolltideDepth } from '../lib/studioArchitecture';

interface SynthwaveBackdropProps {
  videoUrl?: string;
}

interface PulseRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface StudioMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
  alpha: number;
  glow: boolean;
}

function resolveBackdropVideoUrl(explicitUrl?: string): string | null {
  const raw = (explicitUrl ?? import.meta.env.VITE_BACKDROP_VIDEO_URL ?? '').trim();
  if (!raw) return null;
  if (raw.startsWith('/') || raw.startsWith('./') || raw.startsWith('https://') || raw.startsWith('http://')) {
    return raw;
  }
  return null;
}

export function SynthwaveBackdrop({ videoUrl }: SynthwaveBackdropProps = {}) {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const backdropLayerRef = useRef<HTMLDivElement | null>(null);
  const gridLayerRef = useRef<HTMLDivElement | null>(null);
  const auraLayerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resolvedVideoUrl = resolveBackdropVideoUrl(videoUrl);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    let rafId = 0;
    let isPageVisible = !document.hidden;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;

    let currentBpm = 108;
    let targetBpm = 108;
    let currentColor = '#FACC15';
    let breathPhase = 0;
    let wavePhase = 0;
    let eqPhase = 0;
    let lastDrawTime = performance.now();
    let lastScrollY = window.scrollY;
    let smoothedScrollRatio = 0;
    let appliedScrollRatio = -1;
    let scrollVelocity = 0;
    const ripples: PulseRipple[] = [];

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let cachedScrollable = Math.max(document.documentElement.scrollHeight - height, 1);
    let isCompactPerf = coarsePointer || width < 768;

    const motePalette = ['#FACC15', '#FDE047', '#FEF08A', '#FACC15', '#E4E6EF'];
    const motes: StudioMote[] = Array.from({ length: 34 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 5,
      vy: -(4.5 + Math.random() * 6.5),
      size: 1.3 + (idx % 4) * 0.55,
      phase: Math.random() * Math.PI * 2,
      color: motePalette[idx % motePalette.length],
      alpha: 0.24 + (idx % 4) * 0.08,
      glow: idx % 3 === 0,
    }));

    const refreshScrollable = () => {
      cachedScrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    };

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isCompactPerf = coarsePointer || width < 768;
      refreshScrollable();
      if (!canvas || !ctx) return;
      const dpr = isCompactPerf ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    const bodyResizeObserver = new ResizeObserver(refreshScrollable);
    bodyResizeObserver.observe(document.documentElement);

    const unsubscribePulse = subscribeMusicalPulse((payload) => {
      targetBpm = payload.bpm || 110;
      currentColor = payload.color || '#FACC15';
      if (payload.triggerRipple && payload.x !== undefined && payload.y !== undefined) {
        ripples.push({
          x: payload.x,
          y: payload.y,
          radius: 18,
          maxRadius: Math.max(width, height) * 0.38,
          alpha: 0.34,
          color: currentColor,
        });
        if (ripples.length > (isCompactPerf ? 3 : 6)) {
          ripples.shift();
        }
      }
    });

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isPageVisible) return;

      const dt = Math.min(Math.max((now - lastDrawTime) / 1000, 0.001), 0.035);
      lastDrawTime = now;

      if (!isCompactPerf) {
        const pointerEase = 1 - Math.exp(-dt * 3.5);
        currentX += (targetX - currentX) * pointerEase;
        currentY += (targetY - currentY) * pointerEase;
        if (glowRef.current) {
          glowRef.current.style.transform = `translate3d(${(currentX - 300).toFixed(1)}px, ${(currentY - 300).toFixed(1)}px, 0)`;
        }
      }

      const currentScrollY = window.scrollY;
      const depth = computeScrolltideDepth(currentScrollY, cachedScrollable);
      const scrollDelta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;
      smoothedScrollRatio += (depth.progress - smoothedScrollRatio) * (1 - Math.exp(-dt * 6));
      scrollVelocity =
        scrollVelocity * Math.exp(-dt * 4) +
        Math.min(Math.abs(scrollDelta) * 0.015, 0.45) * (1 - Math.exp(-dt * 6));

      if (Math.abs(smoothedScrollRatio - appliedScrollRatio) > 0.0002) {
        appliedScrollRatio = smoothedScrollRatio;
        if (backdropLayerRef.current) {
          backdropLayerRef.current.style.transform = `translate3d(0, ${(-smoothedScrollRatio * 32).toFixed(2)}px, 0) scale(1.06)`;
        }
        if (gridLayerRef.current) {
          gridLayerRef.current.style.transform = `translate3d(0, ${(-smoothedScrollRatio * 68).toFixed(2)}px, 0)`;
        }
        if (auraLayerRef.current) {
          auraLayerRef.current.style.transform = `translate3d(0, ${(-smoothedScrollRatio * 110).toFixed(2)}px, 0)`;
        }
      }

      if (ctx) {
        currentBpm += (targetBpm - currentBpm) * (1 - Math.exp(-dt * 2));
        breathPhase += dt * (0.42 + currentBpm / 420);
        wavePhase += dt * (0.24 + currentBpm / 680 + scrollVelocity * 0.2);
        eqPhase += dt * (0.38 + currentBpm / 480);

        const breathEnvelope = 0.5 + 0.5 * Math.sin(breathPhase);
        const scrollRatio = smoothedScrollRatio;
        const pointerNormX = currentX / Math.max(width, 1);
        const pointerNormY = currentY / Math.max(height, 1);
        ctx.clearRect(0, 0, width, height);

        // 1. Floating warm golden studio light motes (adaptive count for mobile 90fps)
        const activeMotes = isCompactPerf ? 14 : motes.length;
        for (let m = 0; m < activeMotes; m++) {
          const mote = motes[m];
          mote.y += (mote.vy - scrollDelta * 0.08) * dt;
          mote.x += (mote.vx + Math.sin(wavePhase * 1.4 + mote.phase) * 4) * dt;
          if (mote.y < -16) {
            mote.y = height + 16;
            mote.x = Math.random() * width;
          } else if (mote.y > height + 18) {
            mote.y = -12;
          }
          if (mote.x < -16) mote.x = width + 16;
          if (mote.x > width + 16) mote.x = -16;

          const r = mote.size + breathEnvelope * 0.25;
          if (mote.glow && !isCompactPerf) {
            ctx.beginPath();
            ctx.arc(mote.x, mote.y, r * 3.1, 0, Math.PI * 2);
            ctx.fillStyle = '#FACC15';
            ctx.globalAlpha = (mote.alpha + breathEnvelope * 0.04) * 0.22;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(mote.x, mote.y, r, 0, Math.PI * 2);
          ctx.fillStyle = mote.color;
          ctx.globalAlpha = mote.alpha + breathEnvelope * 0.06;
          ctx.fill();
        }

        // 2. Smooth luminous golden soundfield ribbons spanning full height
        const ribbonCount = isCompactPerf ? 5 : 9;
        const samples = isCompactPerf ? 36 : 72;
        for (let i = 0; i < ribbonCount; i++) {
          const norm = i / (ribbonCount - 1);
          const depthFactor = 24 + i * 6;
          const bandBaseY = height * (0.12 + norm * 0.76) - scrollRatio * depthFactor;
          ctx.beginPath();

          for (let s = 0; s <= samples; s++) {
            const x = (s / samples) * width;
            const t = s / samples;
            const waveA = Math.sin(t * 4.4 + wavePhase + scrollRatio * 2.2 + i * 0.52);
            const waveB = Math.cos(t * 2.2 - wavePhase * 0.6 + i * 0.3);
            const cursorPull = isCompactPerf
              ? 0
              : Math.exp(-Math.pow((t - pointerNormX) * 2.8, 2)) *
                (pointerNormY - 0.5) *
                28;
            const amp = 20 + breathEnvelope * 5 + scrollVelocity * 4;
            const y = bandBaseY + (waveA * 0.65 + waveB * 0.35) * amp + cursorPull;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          if (i % 3 === 0) {
            if (!isCompactPerf) {
              ctx.strokeStyle = 'rgba(250, 204, 21, 0.16)';
              ctx.globalAlpha = 1;
              ctx.lineWidth = 5;
              ctx.stroke();
            }

            ctx.strokeStyle = '#FDE047';
            ctx.globalAlpha = 0.4 + breathEnvelope * 0.08;
            ctx.lineWidth = 1.65;
            ctx.stroke();
          } else if (i % 3 === 1) {
            ctx.strokeStyle = '#9E9FB0';
            ctx.globalAlpha = 0.22 + breathEnvelope * 0.04;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          } else {
            ctx.strokeStyle = currentColor;
            ctx.globalAlpha = 0.3 + breathEnvelope * 0.06;
            ctx.lineWidth = 1.35;
            ctx.stroke();
          }
        }

        // 3. Soft baseline harmonic equalizer glow along lower viewport edge
        const bands = isCompactPerf ? 18 : 32;
        const barSpacing = width / bands;
        const baseY = height * 0.97;

        for (let i = 0; i < bands; i++) {
          const norm = i / bands;
          const wave =
            0.5 +
            0.5 *
              Math.sin(
                eqPhase + norm * Math.PI * 3.5 + pointerNormX * 1.4 + scrollRatio * 2.5
              );
          const barHeight = 14 + wave * (22 + breathEnvelope * 10);
          const x = i * barSpacing + barSpacing * 0.28;

          ctx.fillStyle = currentColor;
          ctx.globalAlpha = 0.13 + breathEnvelope * 0.04;
          ctx.fillRect(x, baseY - barHeight, Math.max(2, barSpacing * 0.24), barHeight);
        }

        // 4. Concentric soundwave ripples on button hover/clicks
        for (let r = ripples.length - 1; r >= 0; r--) {
          const ripple = ripples[r];
          ripple.radius += (115 + currentBpm * 0.7) * dt;
          ripple.alpha *= Math.exp(-dt * 2.4);

          ctx.beginPath();
          ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
          ctx.strokeStyle = ripple.color;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = ripple.alpha;
          ctx.stroke();

          if (ripple.alpha < 0.015 || ripple.radius > ripple.maxRadius) {
            ripples.splice(r, 1);
          }
        }

        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible && !rafId) {
        lastDrawTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (!coarsePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', resizeCanvas);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      bodyResizeObserver.disconnect();
      unsubscribePulse();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="synthwave-atmosphere pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Scrolltide Layer 1: Breathing photographic studio backdrop */}
      <div
        ref={backdropLayerRef}
        className="absolute -inset-6 will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.06)' }}
      >
        {resolvedVideoUrl && !videoFailed ? (
          <video
            src={resolvedVideoUrl}
            poster={STUDIO_BACKDROP_IMAGE}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover object-center opacity-42"
          />
        ) : (
          <img
            src={STUDIO_BACKDROP_IMAGE}
            alt=""
            decoding="async"
            className="studio-backdrop-photo h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* Scrolltide Layer 2: Warm studio aura spotlights (pure radial gradients, zero Gaussian blur pass) */}
      <div ref={auraLayerRef} className="pointer-events-none absolute -inset-12">
        <div
          className="synthwave-aurora-glow absolute -top-24 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(250, 204, 21, 0.16) 0%, rgba(255, 255, 255, 0.04) 42%, rgba(0, 0, 0, 0) 72%)',
          }}
        />
        <div
          className="synthwave-aurora-glow absolute bottom-[-120px] left-[16%] h-[420px] w-[680px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at 45% 55%, rgba(250, 204, 21, 0.14) 0%, rgba(255, 255, 255, 0.03) 44%, rgba(0, 0, 0, 0) 74%)',
          }}
        />
      </div>

      {/* Cursor-following warm gold ambient stage halo (desktop fine-pointer only) */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-0 left-0 hidden h-[600px] w-[600px] rounded-full lg:block"
        style={{
          background:
            'radial-gradient(circle, rgba(250, 204, 21, 0.14) 0%, rgba(255, 255, 255, 0.035) 44%, rgba(0, 0, 0, 0) 72%)',
          transform: 'translate3d(35vw, 15vh, 0)',
        }}
      />

      {/* Scrolltide Layer 3: Architectural grid drifting independently on scroll */}
      <div
        ref={gridLayerRef}
        className="studio-ambient-grid absolute -top-24 right-0 -bottom-24 left-0"
      />

      {/* Full-viewport luminous soundwave ribbons, gold dust motes & ripples */}
      <canvas
        ref={canvasRef}
        data-testid="backdrop-pulse-canvas"
        className="absolute inset-0 h-full w-full"
      />

      {/* Gentle editorial edge vignette preserving center studio warmth and contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(7, 6, 12, 0.04) 46%, rgba(7, 6, 12, 0.48) 100%)',
        }}
      />
    </div>
  );
}
