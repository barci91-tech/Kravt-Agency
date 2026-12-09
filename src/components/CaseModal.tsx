import { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import { AGENCY_LINKS, VideoCase } from '../data/kravtData';
import { ButtonWaveUnderlay } from './ButtonWaveUnderlay';
import { ParallaxFrameImage } from './ParallaxFrameImage';
import { RasterWeaveCanvas } from './RasterWeaveCanvas';

interface CaseModalProps {
  videoCase: VideoCase | null;
  onClose: () => void;
  onIncludeVisualInBrief: () => void;
}

type StageKey = 'task' | 'solution' | 'result';

const STAGE_TABS: Array<{ key: StageKey; label: string }> = [
  { key: 'task', label: 'Задача' },
  { key: 'solution', label: 'Решение' },
  { key: 'result', label: 'Результат' },
];

export function CaseModal({
  videoCase,
  onClose,
  onIncludeVisualInBrief,
}: CaseModalProps) {
  const [activeStage, setActiveStage] = useState<StageKey>('task');

  useEffect(() => {
    setActiveStage('task');
  }, [videoCase?.id]);

  useEffect(() => {
    if (!videoCase) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [videoCase, onClose]);

  if (!videoCase) return null;

  const showreelTelegramUrl = `${AGENCY_LINKS.telegramUrl}?text=${encodeURIComponent(
    `Здравствуйте, Юлия! Хочу запросить закрытый шоурил по кейсу «${videoCase.title}» (${videoCase.viewsLabel}).`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-white/15 bg-[#0B0A10] text-[#F5F4F8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <ParallaxFrameImage
          src={videoCase.imageUrl}
          alt={`${videoCase.artist} — ${videoCase.title}`}
          frameClassName="h-56 w-full bg-[#07060A] sm:h-64"
          imgClassName="h-full w-full object-cover"
          maxCursorPx={10}
          maxScrollPx={6}
        >
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A10] via-black/35 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно кейса"
            className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-md border border-white/20 bg-black/75 text-white transition-colors hover:border-[#FACC15] hover:text-[#FDE047] focus-visible:outline-2 focus-visible:outline-[#FACC15]"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#C8CAD6]">
                {videoCase.artist} · {videoCase.role}
              </p>
              <h3
                id="case-modal-title"
                className="font-display mt-1 text-lg font-bold tracking-[-0.02em] text-white sm:text-xl"
              >
                {videoCase.title}
              </h3>
            </div>
            <span className="font-mono-tabular text-base font-semibold text-[#FACC15] sm:text-lg">
              {videoCase.viewsLabel}
            </span>
          </div>
        </ParallaxFrameImage>

        <div className="h-14 w-full border-y border-white/10">
          <RasterWeaveCanvas preset={videoCase.rasterPreset} modulation={1.15} />
        </div>

        <div className="space-y-5 p-6">
          <div>
            <div
              role="tablist"
              aria-label="Этапы реализации кейса"
              className="inline-flex divide-x divide-white/12 overflow-hidden rounded-md border border-white/12 bg-[#07060A]"
            >
              {STAGE_TABS.map((tab) => {
                const selected = activeStage === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveStage(tab.key)}
                    className={`min-h-[36px] px-4 py-1 text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-[#FACC15] text-[#07060A] font-bold'
                        : 'text-[#C8CAD6] hover:text-[#FDE047]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#E4E6EF] sm:text-base">
              {videoCase.stages[activeStage]}
            </p>
          </div>

          <div className="border-t border-white/10 pt-4">
            <h4 className="text-xs font-semibold tracking-wide text-[#9E9FB0]">
              Ключевые показатели (NDA)
            </h4>
            <ul className="mt-3 grid divide-y divide-white/10 border border-white/12 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {videoCase.highlights.map((item) => (
                <li
                  key={item}
                  className="p-3.5 text-xs leading-relaxed text-[#E4E6EF]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <a
              href={showreelTelegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden rounded-md border border-white/15 px-4 py-2 text-xs font-medium text-[#F5F4F8] transition-colors hover:border-[#FACC15]/55 hover:text-[#FDE047] focus-visible:outline-2 focus-visible:outline-[#FACC15] sm:text-sm"
            >
              <ButtonWaveUnderlay accentHex="#FACC15" />
              <Send className="relative z-10 h-4 w-4 text-[#FACC15]" />
              <span className="relative z-10">
                Запросить шоурил в {AGENCY_LINKS.telegramHandle}
              </span>
            </a>

            <button
              type="button"
              onClick={() => {
                onIncludeVisualInBrief();
                onClose();
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#FACC15] px-5 py-2 text-xs font-bold text-[#07060A] transition-colors hover:bg-[#FDE047] focus-visible:outline-2 focus-visible:outline-[#FACC15] sm:text-sm"
            >
              Запросить похожий результат
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
