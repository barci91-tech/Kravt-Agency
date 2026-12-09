import { useEffect, useRef, type ReactNode } from 'react';
import { computeAutoParallax } from '../lib/studioArchitecture';

interface ParallaxFrameImageProps {
  src: string;
  alt: string;
  frameClassName?: string;
  imgClassName?: string;
  maxCursorPx?: number;
  maxScrollPx?: number;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  failed?: boolean;
  onImageError?: () => void;
  fallback?: ReactNode;
  children?: ReactNode;
}

/**
 * img-auto-parallax: applies subtle scroll-driven vertical depth and smooth
 * pointer-reactive parallax inside locked overflow-hidden photo frames without
 * altering layout geometry or exposing edges.
 */
export function ParallaxFrameImage({
  src,
  alt,
  frameClassName = '',
  imgClassName = 'h-full w-full object-cover',
  maxCursorPx = 8,
  maxScrollPx = 10,
  loading,
  decoding = 'async',
  failed = false,
  onImageError,
  fallback,
  children,
}: ParallaxFrameImageProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img || failed) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      img.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
      return;
    }

    let rafId = 0;
    let isHovered = false;
    let isNearViewport = false;
    let normX = 0.5;
    let normY = 0.5;

    let currentTx = 0;
    let currentTy = 0;
    let currentScale = 1.06;

    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    let cachedTop = frame.getBoundingClientRect().top + window.scrollY;
    let cachedHeight = Math.max(frame.offsetHeight, 1);

    const refreshRect = () => {
      cachedTop = frame.getBoundingClientRect().top + window.scrollY;
      cachedHeight = Math.max(frame.offsetHeight, 1);
    };

    const getViewportRatio = () => {
      const vh = Math.max(window.innerHeight, 1);
      const center = cachedTop - window.scrollY + cachedHeight * 0.5;
      return Math.max(0, Math.min(1, center / vh));
    };

    const step = () => {
      rafId = 0;
      if (!isNearViewport && !isHovered) return;

      const target = computeAutoParallax({
        normX,
        normY,
        viewportRatio: getViewportRatio(),
        maxCursorPx,
        maxScrollPx,
        hovered: isHovered,
      });

      const ease = 0.16;
      currentTx += (target.tx - currentTx) * ease;
      currentTy += (target.ty - currentTy) * ease;
      currentScale += (target.scale - currentScale) * ease;

      img.style.transform = `translate3d(${currentTx.toFixed(2)}px, ${currentTy.toFixed(2)}px, 0) scale(${currentScale.toFixed(4)})`;

      const settling =
        Math.abs(target.tx - currentTx) > 0.04 ||
        Math.abs(target.ty - currentTy) > 0.04 ||
        Math.abs(target.scale - currentScale) > 0.0005;

      if (settling) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const schedule = () => {
      if ((isNearViewport || isHovered) && !rafId) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      isHovered = true;
      normX = (e.clientX - rect.left) / rect.width;
      normY = (e.clientY - rect.top) / rect.height;
      schedule();
    };

    const onPointerLeave = () => {
      isHovered = false;
      normX = 0.5;
      normY = 0.5;
      schedule();
    };

    const onResize = () => {
      refreshRect();
      schedule();
    };

    const io = new IntersectionObserver(
      (entries) => {
        isNearViewport = Boolean(entries[0]?.isIntersecting);
        if (isNearViewport) {
          refreshRect();
          schedule();
        }
      },
      { rootMargin: '140px 0px' }
    );
    io.observe(frame);

    const ro = new ResizeObserver(refreshRect);
    ro.observe(frame);

    // Initial position aligned with current scroll depth
    const initial = computeAutoParallax({
      normX: 0.5,
      normY: 0.5,
      viewportRatio: getViewportRatio(),
      maxCursorPx,
      maxScrollPx,
      hovered: false,
    });
    currentTx = initial.tx;
    currentTy = initial.ty;
    currentScale = initial.scale;
    img.style.transform = `translate3d(${currentTx}px, ${currentTy}px, 0) scale(${currentScale})`;

    if (!coarsePointer) {
      frame.addEventListener('pointermove', onPointerMove, { passive: true });
      frame.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      if (!coarsePointer) {
        frame.removeEventListener('pointermove', onPointerMove);
        frame.removeEventListener('pointerleave', onPointerLeave);
      }
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
    };
  }, [failed, maxCursorPx, maxScrollPx, src]);

  return (
    <div
      ref={frameRef}
      data-img-auto-parallax=""
      className={`relative overflow-hidden ${frameClassName}`}
    >
      {!failed ? (
        <img
          ref={imgRef}
          data-parallax-img=""
          src={src}
          alt={alt}
          loading={loading}
          decoding={decoding}
          referrerPolicy="no-referrer"
          onError={onImageError}
          className={`${imgClassName} lg:will-change-transform`}
        />
      ) : (
        fallback
      )}
      {children}
    </div>
  );
}
