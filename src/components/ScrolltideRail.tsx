import { useEffect, useRef, useState } from 'react';
import {
  SCROLL_CHAPTERS,
  computeScrolltideDepth,
  resolveActiveChapterId,
} from '../lib/studioArchitecture';

/**
 * scrolltide: minimalist vertical numbered chapter rail & reading progress track
 * on wide viewports (xl+) without pills or layout interference.
 */
export function ScrolltideRail() {
  const [activeId, setActiveId] = useState<string>('top');
  const trackFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const xlQuery = window.matchMedia('(min-width: 1280px)');
    let rafId = 0;
    let listening = false;
    let cachedScrollable = 1;
    let cachedOffsets: Array<{ id: string; docTop: number }> = [];
    let resizeObserver: ResizeObserver | null = null;

    const measureOffsets = () => {
      cachedScrollable = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const scrollY = window.scrollY;
      cachedOffsets = SCROLL_CHAPTERS.map((chapter) => {
        const el = document.getElementById(chapter.id);
        return {
          id: chapter.id,
          docTop: el ? el.getBoundingClientRect().top + scrollY : Number.POSITIVE_INFINITY,
        };
      });
    };

    const sync = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const { progress } = computeScrolltideDepth(scrollY, cachedScrollable);
      if (trackFillRef.current) {
        trackFillRef.current.style.transform = `scaleY(${progress})`;
      }

      const sectionTops = cachedOffsets.map((entry) => ({
        id: entry.id,
        top: entry.docTop - scrollY,
      }));

      const nextActive = resolveActiveChapterId(
        sectionTops,
        Math.round(window.innerHeight * 0.34)
      );
      setActiveId((prev) => (prev === nextActive ? prev : nextActive));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(sync);
      }
    };

    const onResize = () => {
      measureOffsets();
      onScroll();
    };

    const attach = () => {
      if (listening || !xlQuery.matches) return;
      listening = true;
      measureOffsets();
      sync();
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(document.documentElement);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
    };

    const detach = () => {
      if (!listening) return;
      listening = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      resizeObserver?.disconnect();
      resizeObserver = null;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };

    const onMediaChange = () => {
      if (xlQuery.matches) attach();
      else detach();
    };

    attach();
    xlQuery.addEventListener('change', onMediaChange);

    return () => {
      detach();
      xlQuery.removeEventListener('change', onMediaChange);
    };
  }, []);

  return (
    <aside
      aria-label="Навигация по главам страницы"
      className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 xl:flex flex-col items-end"
    >
      <div className="relative flex flex-col items-end gap-3 pr-3.5">
        {/* Continuous vertical progress hairline */}
        <div
          aria-hidden="true"
          className="absolute top-1.5 right-0 bottom-1.5 w-px bg-white/12"
        >
          <div
            ref={trackFillRef}
            className="h-full w-full origin-top bg-[#FACC15] will-change-transform"
            style={{ transform: 'scaleY(0)' }}
          />
        </div>

        {SCROLL_CHAPTERS.map((chapter) => {
          const isActive = chapter.id === activeId;
          return (
            <a
              key={chapter.id}
              href={chapter.href}
              aria-current={isActive ? 'location' : undefined}
              className="group flex items-center gap-2.5 py-0.5 text-right focus-visible:outline-2 focus-visible:outline-[#FACC15]"
            >
              <span
                className={`text-[10px] font-medium tracking-wide transition-opacity duration-150 ${
                  isActive
                    ? 'text-[#FDE047] opacity-100'
                    : 'text-[#9E9FB0] opacity-0 group-hover:opacity-100'
                }`}
              >
                {chapter.label}
              </span>
              <span
                className={`font-mono-tabular text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'text-[#FACC15]'
                    : 'text-[#6E7082] group-hover:text-white'
                }`}
              >
                {chapter.number}
              </span>
              <span
                aria-hidden="true"
                className={`h-px transition-all duration-150 ${
                  isActive
                    ? 'w-5 bg-[#FACC15]'
                    : 'w-2.5 bg-white/25 group-hover:w-4 group-hover:bg-white/70'
                }`}
              />
            </a>
          );
        })}
      </div>
    </aside>
  );
}
