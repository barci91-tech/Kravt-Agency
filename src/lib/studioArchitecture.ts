export interface ScrollChapter {
  id: string;
  number: string;
  label: string;
  href: string;
}

export const SCROLL_CHAPTERS: ScrollChapter[] = [
  { id: 'top', number: '00', label: 'Старт', href: '#top' },
  { id: 'artists', number: '01', label: 'Артисты', href: '#artists' },
  { id: 'cases', number: '02', label: 'Кейсы', href: '#cases' },
  { id: 'services', number: '03', label: 'Направления', href: '#services' },
  { id: 'about', number: '04', label: 'Продюсер', href: '#about' },
  { id: 'brief', number: '05', label: 'Релиз-бриф', href: '#brief' },
];

export interface AutoParallaxInput {
  normX?: number;
  normY?: number;
  viewportRatio?: number;
  maxCursorPx?: number;
  maxScrollPx?: number;
  hovered?: boolean;
}

export interface AutoParallaxTransform {
  tx: number;
  ty: number;
  scale: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computeDepthParallax(
  normX: number,
  normY: number,
  maxTranslatePx = 10
): { tx: number; ty: number; scale: number } {
  const clampedX = Math.max(-0.5, Math.min(0.5, normX - 0.5));
  const clampedY = Math.max(-0.5, Math.min(0.5, normY - 0.5));
  return {
    tx: Number((-clampedX * maxTranslatePx * 2).toFixed(2)),
    ty: Number((-clampedY * maxTranslatePx * 2).toFixed(2)),
    scale: 1.05,
  };
}

/**
 * img-auto-parallax: combines gentle scroll-driven vertical depth inside photo frames
 * with smooth pointer cursor reaction while maintaining overscan scale so frame edges never tear.
 */
export function computeAutoParallax({
  normX = 0.5,
  normY = 0.5,
  viewportRatio = 0.5,
  maxCursorPx = 8,
  maxScrollPx = 10,
  hovered = false,
}: AutoParallaxInput): AutoParallaxTransform {
  const centeredX = clamp01(normX) - 0.5;
  const centeredY = clamp01(normY) - 0.5;
  const scrollCentered = 0.5 - clamp01(viewportRatio);

  const cursorX = hovered ? -centeredX * 2 * maxCursorPx : 0;
  const cursorY = hovered ? -centeredY * 2 * maxCursorPx : 0;
  const scrollY = scrollCentered * 2 * maxScrollPx;

  // Base 1.06 overscan covers maxScrollPx cleanly; hover lifts gently to 1.09
  const scale = hovered ? 1.09 : 1.06;

  return {
    tx: Number(cursorX.toFixed(2)),
    ty: Number((cursorY + scrollY).toFixed(2)),
    scale,
  };
}

export interface ScrolltideLayerDepth {
  progress: number;
  backdropShiftY: number;
  gridShiftY: number;
  haloShiftY: number;
}

export function computeScrolltideDepth(
  scrollY: number,
  scrollableHeight: number
): ScrolltideLayerDepth {
  const safeMax = Math.max(scrollableHeight, 1);
  const progress = clamp01(scrollY / safeMax);
  return {
    progress: Number(progress.toFixed(4)),
    backdropShiftY: Number((-progress * 32).toFixed(2)),
    gridShiftY: Number((-progress * 68).toFixed(2)),
    haloShiftY: Number((-progress * 110).toFixed(2)),
  };
}

export function resolveActiveChapterId(
  sectionTops: Array<{ id: string; top: number }>,
  activationY = 220
): string {
  if (sectionTops.length === 0) return 'top';
  let current = sectionTops[0].id;
  for (const section of sectionTops) {
    if (section.top <= activationY) {
      current = section.id;
    }
  }
  return current;
}
