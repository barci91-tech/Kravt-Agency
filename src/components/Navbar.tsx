import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SCROLL_CHAPTERS, resolveActiveChapterId } from '../lib/studioArchitecture';

const NAV_ITEMS = [
  { id: 'artists', href: '#artists', label: 'Артисты' },
  { id: 'cases', href: '#cases', label: 'Кейсы' },
  { id: 'services', href: '#services', label: 'Направления' },
  { id: 'about', href: '#about', label: 'О продюсере' },
  { id: 'brief', href: '#brief', label: 'Релиз-бриф' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string>('top');
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let cachedScrollable = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    let cachedOffsets: Array<{ id: string; docTop: number }> = [];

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

    const syncProgress = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const bar = progressBarRef.current;
      if (bar) {
        const ratio = Math.min(1, Math.max(0, scrollY / cachedScrollable));
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      const sectionTops = cachedOffsets.map((entry) => ({
        id: entry.id,
        top: entry.docTop - scrollY,
      }));
      const active = resolveActiveChapterId(
        sectionTops,
        Math.round(window.innerHeight * 0.34)
      );
      setActiveChapterId((prev) => (prev === active ? prev : active));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncProgress);
      }
    };

    const onResize = () => {
      measureOffsets();
      onScroll();
    };

    measureOffsets();
    syncProgress();

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(document.documentElement);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07060B]/94 lg:bg-[#07060B]/88 lg:backdrop-blur-md">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="font-display neon-hover-text text-lg font-bold tracking-tight text-[#F5F3F7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FDE047]"
        >
          KRAVT
        </a>

        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#B8BCCB]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeChapterId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={`neon-hover-text whitespace-nowrap shrink-0 py-1 hover:underline hover:decoration-[#FDE047] hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FDE047] ${
                  isActive
                    ? 'text-[#FDE047] underline decoration-[#FACC15] underline-offset-4'
                    : ''
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#brief"
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#07060A] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#FDE047] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE047]"
          >
            Обсудить релиз
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Закрыть меню навигации' : 'Открыть меню навигации'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/12 text-[#F5F4F8] md:hidden hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-[#FACC15]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B0A10] px-4 py-4 md:hidden">
          <nav aria-label="Мобильная навигация" className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeChapterId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium hover:bg-white/5 ${
                    isActive ? 'text-[#FDE047]' : 'text-[#E4E6EE]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#brief"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-md bg-[#FACC15] px-4 text-sm font-bold text-[#07060A] hover:bg-[#FDE047]"
            >
              Обсудить релиз
            </a>
          </nav>
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] overflow-hidden bg-white/6"
      >
        <div
          ref={progressBarRef}
          data-testid="scrolltide-reading-progress"
          className="h-full w-full origin-left bg-[#FACC15] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </header>
  );
}
