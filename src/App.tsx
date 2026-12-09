import { useEffect, useState, type MouseEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Film,
  Headphones,
  Play,
  Plus,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AGENCY_ARTISTS,
  AGENCY_LINKS,
  CaseCategory,
  FOUNDER_PORTRAIT_IMAGE,
  OG_COVER_IMAGE,
  PROOF_STATS,
  ROSTER_GROUPS,
  SERVICES,
  VIDEO_CASES,
  VideoCase,
} from './data/kravtData';
import { Navbar } from './components/Navbar';
import { ScrolltideRail } from './components/ScrolltideRail';
import { ParallaxFrameImage } from './components/ParallaxFrameImage';
import { SynthwaveBackdrop } from './components/SynthwaveBackdrop';
import { RasterWeaveCanvas } from './components/RasterWeaveCanvas';
import { ButtonWaveUnderlay } from './components/ButtonWaveUnderlay';
import { CaseModal } from './components/CaseModal';
import { ReleaseBriefSection } from './components/ReleaseBriefSection';
import { initYandexMetrika, trackMetrikaGoal } from './lib/analytics';
import {
  isPulseAudioEnabled,
  setPulseAudioEnabled,
  triggerMusicalPulse,
} from './lib/musicalPulse';

export default function App() {
  const [heroPresetIdx, setHeroPresetIdx] = useState(0);
  const [pulseSoundOn, setPulseSoundOn] = useState(() => isPulseAudioEnabled());
  const [caseFilter, setCaseFilter] = useState<CaseCategory>('all');
  const [activeModalCase, setActiveModalCase] = useState<VideoCase | null>(null);
  const [activeServiceId, setActiveServiceId] = useState<string>(SERVICES[0].id);
  const [activeArtistId, setActiveArtistId] = useState<string>(AGENCY_ARTISTS[0].id);
  const [rosterTab, setRosterTab] = useState<'management' | 'production'>('management');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    initYandexMetrika();

    const canonicalUrl = window.location.origin + window.location.pathname;
    const ogImageUrl = new URL(OG_COVER_IMAGE, window.location.href).href;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const upsertMeta = (attr: 'property' | 'name', key: string, value: string) => {
      let tag = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.content = value;
    };

    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImageUrl);
    upsertMeta('name', 'twitter:image', ogImageUrl);
  }, []);

  const activeService =
    SERVICES.find((s) => s.id === activeServiceId) ?? SERVICES[0];
  const activeArtist =
    AGENCY_ARTISTS.find((a) => a.id === activeArtistId) ?? AGENCY_ARTISTS[0];

  const filteredCases =
    caseFilter === 'all'
      ? VIDEO_CASES
      : VIDEO_CASES.filter((c) => c.category === caseFilter);

  const toggleService = (serviceId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const ensureServiceAndScrollToBrief = (serviceId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId) ? prev : [...prev, serviceId]
    );
    const el = document.getElementById('brief');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const cycleHeroWave = (e: MouseEvent<HTMLButtonElement>) => {
    const nextIdx = (heroPresetIdx + 1) % VIDEO_CASES.length;
    setHeroPresetIdx(nextIdx);
    const preset = VIDEO_CASES[nextIdx].rasterPreset;
    triggerMusicalPulse(
      { bpm: preset.bpm, color: preset.accentHex, noteHz: 146.83 },
      e.currentTarget
    );
  };

  const togglePulseSound = () => {
    const next = setPulseAudioEnabled(!pulseSoundOn);
    setPulseSoundOn(next);
  };

  return (
    <div id="top" className="relative min-h-screen text-[#F5F3F7]">
      <SynthwaveBackdrop />
      <Navbar />
      <ScrolltideRail />

      <main className="relative z-10">
        {/* Hero Split */}
        <section className="mx-auto max-w-[1120px] px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-12">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
              <div>
                <p className="neon-hover-text inline-block text-xs font-semibold text-[#FACC15] sm:text-sm">
                  Юлия Кравченко · Продюсер агентства KRAVT
                </p>

                <h1 className="font-display mt-3 text-[clamp(1.42rem,2.45vw,2.1rem)] leading-[1.2] font-bold tracking-[-0.02em] text-white [text-wrap:balance]">
                  Выводим <span className="neon-hover-text">музыку</span> в{' '}
                  <span className="neon-hover-text">чарты</span>, упаковываем{' '}
                  <span className="neon-hover-text">бренд артиста</span>, создаем{' '}
                  <span className="neon-hover-text">стратегию продвижения</span>
                </h1>

                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#D4D7E4] sm:text-base">
                  Продюсерское агентство полного цикла с командой топ-профи: менеджмент,
                  стратегии, продвижение, продакшн, PR и юридическая поддержка. Закрытый
                  шоурил — по запросу.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#brief"
                  onMouseEnter={(e) =>
                    triggerMusicalPulse(
                      { bpm: 122, color: '#FACC15', noteHz: 146.83 },
                      e.currentTarget
                    )
                  }
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#FACC15] px-6 py-2.5 text-sm font-bold text-[#07060A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FDE047] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE047]"
                >
                  <span>Обсудить релиз</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href="#cases"
                  onMouseEnter={(e) =>
                    triggerMusicalPulse(
                      { bpm: 118, color: '#FACC15', noteHz: 164.81 },
                      e.currentTarget
                    )
                  }
                  className="kravt-surface neon-hover-row group relative inline-flex min-h-[46px] items-center gap-2 overflow-hidden rounded-md px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0"
                >
                  <ButtonWaveUnderlay accentHex="#FACC15" />
                  <Play className="relative z-10 h-4 w-4 text-[#FACC15] transition-transform group-hover:scale-110" />
                  <span className="group-hover-neon-text relative z-10">Кейсы 928M+</span>
                </a>
              </div>
            </div>

            {/* Compact Horizontal Frame on Mobile -> Tall Editorial Split Frame (static portrait, zero parallax) */}
            <div className="kravt-surface neon-hover-row flex min-w-0 flex-row overflow-hidden rounded-lg sm:flex-col lg:col-span-5">
              <div className="relative min-h-[126px] w-[104px] shrink-0 self-stretch overflow-hidden bg-[#0E0D15] sm:h-[260px] sm:w-full lg:h-[315px]">
                {!failedImages['founder-hero'] ? (
                  <img
                    src={FOUNDER_PORTRAIT_IMAGE}
                    alt="Юлия KRAVT — музыкальный продюсер и основатель агентства KRAVT"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('founder-hero')}
                    className="absolute inset-0 h-full w-full object-cover object-[50%_15%]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#0E0D15]">
                    <span className="font-display text-sm text-white sm:text-lg">
                      {AGENCY_LINKS.founderName}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between border-l border-white/12 bg-[#0B0A10]/65 sm:border-t sm:border-l-0">
                <button
                  type="button"
                  onClick={cycleHeroWave}
                  aria-label="Переключить волну визуализации"
                  className="group block w-full text-left transition-colors hover:bg-[#12101A] focus-visible:outline-2 focus-visible:outline-[#FDE047]"
                >
                  <div className="h-10 w-full sm:h-12">
                    <RasterWeaveCanvas
                      preset={VIDEO_CASES[heroPresetIdx].rasterPreset}
                      modulation={1}
                    />
                  </div>
                </button>
                <div className="flex flex-1 flex-col justify-center gap-2 border-t border-white/10 px-3 py-2 text-xs sm:flex-initial sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4 sm:py-2.5">
                  <div className="min-w-0 leading-tight">
                    <span className="font-display block text-xs font-semibold text-white sm:inline">
                      Юлия Кравченко
                    </span>
                    <span className="block text-[11px] text-[#9E9FB0] sm:ml-2 sm:inline sm:text-xs">
                      основатель агентства KRAVT
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={togglePulseSound}
                    aria-pressed={pulseSoundOn}
                    className={`inline-flex min-h-[28px] w-fit items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors sm:min-h-[30px] ${
                      pulseSoundOn
                        ? 'border-[#FACC15] bg-[#FACC15] text-[#07060A]'
                        : 'border-white/12 text-[#C8CAD6] hover:border-[#FACC15]/50 hover:text-[#FDE047]'
                    }`}
                  >
                    {pulseSoundOn ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>{pulseSoundOn ? 'Пульс: Вкл' : 'Пульс: Звук'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Connected Architectural Hairline Metric Band with Living Soundwave Underlay */}
          <div className="kravt-grid-band mt-8 grid grid-cols-2 divide-x divide-y divide-white/12 overflow-hidden rounded-lg lg:grid-cols-4 lg:divide-y-0">
            {PROOF_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                onMouseEnter={(e) =>
                  triggerMusicalPulse(
                    {
                      bpm: 100 + idx * 10,
                      color: '#FACC15',
                      noteHz: 110 + idx * 25,
                    },
                    e.currentTarget
                  )
                }
                onClick={(e) =>
                  triggerMusicalPulse(
                    {
                      bpm: 100 + idx * 10,
                      color: '#FACC15',
                      noteHz: 110 + idx * 25,
                    },
                    e.currentTarget
                  )
                }
                className="group relative overflow-hidden p-4 transition-colors hover:bg-[#100F17] sm:p-5"
              >
                <ButtonWaveUnderlay accentHex="#FACC15" />
                <div className="relative z-10">
                  <p className="font-display group-hover-neon-text text-xl font-bold text-white sm:text-2xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#D4D6E2] transition-colors group-hover:text-[#FDE047]">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#9E9FB0] transition-colors group-hover:text-white/90">
                    {stat.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="raster-horizon-rule mx-auto max-w-[1120px]" />

        {/* Dedicated Tabbed Artists Showcase: Unified Architectural Matrix (No Card-Inside-Card) */}
        <section
          id="artists"
          className="mx-auto max-w-[1120px] scroll-mt-20 px-4 py-12 sm:px-6 sm:py-14"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="neon-hover-text inline-block text-xs font-semibold text-[#FACC15]">
                <span className="font-mono-tabular mr-2 text-[#9E9FB0]">01 ·</span>
                Артисты и рост · Прослушивания на сегодня
              </p>
              <h2 className="font-display mt-1 text-xl font-bold tracking-[-0.02em] text-white sm:text-[26px]">
                Артисты агентства
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#9E9FB0] sm:text-right">
              Переключайте вкладки артистов, чтобы посмотреть показатели прослушиваний,
              вектор развития и ссылки на ВКонтакте и Instagram.
            </p>
          </div>

          <div className="kravt-panel-editorial mt-6 overflow-hidden rounded-lg">
            {/* Connected 4-column Artist Tab Bar Flush to Detail Grid */}
            <div
              role="tablist"
              aria-label="Артисты KRAVT"
              className="grid grid-cols-1 divide-y divide-white/12 border-b border-white/12 bg-[#07060A]/45 sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0"
            >
              {AGENCY_ARTISTS.map((artist) => {
                const isSelected = artist.id === activeArtist.id;
                return (
                  <button
                    key={artist.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onMouseEnter={(e) =>
                      triggerMusicalPulse(
                        { bpm: artist.pulse.bpm, color: '#FACC15' },
                        e.currentTarget
                      )
                    }
                    onClick={(e) => {
                      setActiveArtistId(artist.id);
                      trackMetrikaGoal('artist_tab_selected', { artist: artist.name });
                      triggerMusicalPulse(
                        {
                          bpm: artist.pulse.bpm,
                          color: '#FACC15',
                          noteHz: artist.pulse.noteHz,
                        },
                        e.currentTarget
                      );
                    }}
                    className={`group relative flex min-h-[64px] flex-col items-start justify-center overflow-hidden px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#FDE047] ${
                      isSelected
                        ? 'bg-[#FACC15]/12 text-white'
                        : 'text-[#C8CAD6] hover:bg-white/[0.03]'
                    }`}
                  >
                    <ButtonWaveUnderlay active={isSelected} accentHex="#FACC15" />
                    <span className="relative z-10 flex w-full items-center justify-between gap-2">
                      <span
                        className={`group-hover-neon-text truncate text-sm font-bold ${
                          isSelected ? 'text-[#FDE047]' : 'text-white'
                        }`}
                      >
                        {artist.name}
                      </span>
                      <span className="font-mono-tabular shrink-0 whitespace-nowrap text-[11px] text-[#9E9FB0]">
                        {artist.pulse.bpm} BPM
                      </span>
                    </span>
                    {artist.listenersNow && (
                      <span className="relative z-10 mt-0.5 line-clamp-1 text-[11px] text-[#FACC15]/90">
                        {artist.listenersNow}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div role="tabpanel" aria-label={activeArtist.name}>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-7">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#FACC15]">
                    {activeArtist.genre}
                  </p>
                  <h3 className="font-display mt-1 text-xl font-bold tracking-[-0.02em] text-white sm:text-2xl">
                    {activeArtist.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#C8CAD6]">
                    {activeArtist.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={activeArtist.vkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={(e) =>
                      triggerMusicalPulse(
                        { bpm: activeArtist.pulse.bpm, color: '#FACC15' },
                        e.currentTarget
                      )
                    }
                    className="group neon-hover-row relative inline-flex min-h-[42px] items-center gap-2 overflow-hidden rounded-md border border-white/15 bg-[#07060A] px-4 py-2 text-xs font-semibold text-white focus-visible:outline-2 focus-visible:outline-[#FDE047]"
                  >
                    <ButtonWaveUnderlay accentHex="#FACC15" />
                    <span className="group-hover-neon-text relative z-10">ВКонтакте</span>
                    <ArrowUpRight className="relative z-10 h-3.5 w-3.5 text-[#FACC15]" />
                  </a>

                  <a
                    href={activeArtist.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={(e) =>
                      triggerMusicalPulse(
                        { bpm: activeArtist.pulse.bpm, color: '#FACC15' },
                        e.currentTarget
                      )
                    }
                    className="group neon-hover-row relative inline-flex min-h-[42px] items-center gap-2 overflow-hidden rounded-md border border-white/15 bg-[#07060A] px-4 py-2 text-xs font-semibold text-white focus-visible:outline-2 focus-visible:outline-[#FDE047]"
                  >
                    <ButtonWaveUnderlay accentHex="#FACC15" />
                    <span className="group-hover-neon-text relative z-10">
                      Instagram {activeArtist.instagramHandle}
                    </span>
                    <ArrowUpRight className="relative z-10 h-3.5 w-3.5 text-[#FACC15]" />
                  </a>
                </div>
              </div>

              {(activeArtist.listenersNow || activeArtist.listenersDetail) && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#FACC15]/[0.04] px-6 py-3.5 sm:px-7">
                  <div className="flex items-center gap-2.5">
                    <Headphones className="h-4 w-4 shrink-0 text-[#FACC15]" />
                    <span className="text-xs font-medium text-[#D4D6E2]">
                      Прослушивания и охват на сегодня:
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    {activeArtist.listenersNow && (
                      <span className="font-mono-tabular text-sm font-bold text-[#FDE047]">
                        {activeArtist.listenersNow}
                      </span>
                    )}
                    {activeArtist.listenersDetail && (
                      <span className="text-xs text-[#9E9FB0]">
                        {activeArtist.listenersDetail}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 items-stretch divide-y divide-white/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                <div className="flex min-w-0 flex-col justify-between gap-5 p-6 sm:p-7 lg:col-span-5">
                  <p className="text-sm leading-relaxed text-[#E4E6EF]">
                    {activeArtist.caseSummary}
                  </p>
                  <div>
                    <button
                      type="button"
                      onClick={() => ensureServiceAndScrollToBrief('strategy')}
                      className="neon-hover-text inline-flex items-center gap-1.5 text-xs font-semibold text-[#FACC15] hover:underline"
                    >
                      <span>Обсудить похожую стратегию развития</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="min-w-0 p-6 sm:p-7 lg:col-span-7">
                  <p className="text-xs font-semibold text-[#9E9FB0]">
                    Ключевые результаты и вектор роста
                  </p>
                  <ul className="mt-3.5 divide-y divide-white/8 text-sm text-[#D4D6E2]">
                    {activeArtist.growthHighlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="group flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0"
                      >
                        <span
                          aria-hidden="true"
                          className="text-[#FACC15] transition-colors group-hover:text-[#FDE047]"
                        >
                          —
                        </span>
                        <span className="group-hover-neon-text">{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="raster-horizon-rule mx-auto max-w-[1120px]" />

        {/* Clean Visual Cases Gallery (NDA): Architectural Hairline 2x2 Matrix */}
        <section id="cases" className="mx-auto max-w-[1120px] scroll-mt-20 px-4 py-12 sm:px-6 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="neon-hover-text inline-block text-xs font-semibold text-[#FACC15]">
                <span className="font-mono-tabular mr-2 text-[#9E9FB0]">02 ·</span>
                Конфиденциальные кейсы (NDA) · ~1 млрд просмотров
              </p>
              <h2 className="font-display mt-1 text-xl font-bold tracking-[-0.02em] text-white sm:text-[26px]">
                Избранные кейсы
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Фильтр кейсов"
              className="inline-flex divide-x divide-white/12 overflow-hidden rounded-md border border-white/12 bg-[#0B0A10]"
            >
              {(
                [
                  { id: 'all', label: 'Все', bpm: 110 },
                  { id: 'millions', label: '100M+ хиты', bpm: 124 },
                  { id: 'production', label: 'Продакшн', bpm: 136 },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={caseFilter === tab.id}
                  onClick={(e) => {
                    setCaseFilter(tab.id);
                    triggerMusicalPulse(
                      { bpm: tab.bpm, color: '#FACC15', noteHz: 164.81 },
                      e.currentTarget
                    );
                  }}
                  className={`min-h-[38px] px-4 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    caseFilter === tab.id
                      ? 'bg-[#FACC15] text-[#07060A] font-bold'
                      : 'neon-hover-text text-[#C8CAD6]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="kravt-surface mt-6 overflow-hidden rounded-lg">
            <div className="grid grid-cols-1 gap-px bg-white/12 md:grid-cols-2">
              {filteredCases.map((videoCase, idx) => (
                <article
                  key={videoCase.id}
                  className={`group bg-[#0B0A10]/84 lg:bg-[#0B0A10]/70 ${
                    filteredCases.length === 1 ? 'md:col-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onMouseEnter={(e) =>
                      triggerMusicalPulse(
                        {
                          bpm: videoCase.rasterPreset.bpm,
                          color: '#FACC15',
                        },
                        e.currentTarget
                      )
                    }
                    onClick={(e) => {
                      trackMetrikaGoal('case_modal_opened', { caseId: videoCase.id });
                      triggerMusicalPulse(
                        {
                          bpm: videoCase.rasterPreset.bpm,
                          color: '#FACC15',
                          noteHz: 196,
                        },
                        e.currentTarget
                      );
                      setActiveModalCase(videoCase);
                    }}
                    className="block w-full text-left active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-[#FDE047]"
                  >
                    <ParallaxFrameImage
                      src={videoCase.imageUrl}
                      alt={`${videoCase.artist} — ${videoCase.title}`}
                      frameClassName="aspect-[16/9] w-full bg-[#0E0D15]"
                      imgClassName="h-full w-full object-cover"
                      maxCursorPx={10}
                      maxScrollPx={11}
                      loading="lazy"
                      decoding="async"
                      failed={Boolean(failedImages[videoCase.id])}
                      onImageError={() => markImageFailed(videoCase.id)}
                      fallback={
                        <div className="flex h-full w-full items-center justify-center bg-[#0E0D15]">
                          <Film className="h-10 w-10 text-[#FACC15]" />
                        </div>
                      }
                    >
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07060A] via-black/30 to-transparent" />

                      <div className="font-mono-tabular absolute top-3.5 left-4 text-[11px] font-semibold text-[#D4D6E2]">
                        0{idx + 1} · {videoCase.rasterPreset.bpm} BPM
                      </div>

                      <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-[#07060A]/92 px-3 py-1.5 text-xs font-semibold text-white transition-colors group-hover:border-[#FACC15] group-hover:bg-[#FACC15] group-hover:text-[#07060A]">
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Разбор кейса</span>
                      </div>

                      <div className="absolute right-4 bottom-3.5 left-4 flex items-end justify-between gap-2">
                        <div>
                          <p className="text-xs text-[#C8CAD6] transition-colors group-hover:text-[#FDE047]/85">
                            {videoCase.artist}
                          </p>
                          <h3 className="font-display group-hover-neon-text text-sm font-bold leading-snug tracking-[-0.015em] text-white sm:text-base">
                            {videoCase.title}
                          </h3>
                        </div>
                        <span className="font-mono-tabular shrink-0 text-sm font-semibold text-[#FACC15] transition-colors group-hover:text-[#FDE047]">
                          {videoCase.viewsLabel}
                        </span>
                      </div>
                    </ParallaxFrameImage>
                  </button>
                </article>
              ))}
            </div>

            <div className="group flex flex-wrap items-center justify-between gap-4 border-t border-white/12 px-5 py-4 text-xs sm:text-sm">
              <p className="text-[#C8CAD6]">
                <strong className="group-hover-neon-text text-white">
                  Флагманский запуск с нуля (NDA):
                </strong>{' '}
                8 треков и клипов год в топ-чартах, ротации на ТВ/радио и федеральный охват.
              </p>
              <a
                href={AGENCY_LINKS.telegramShowreelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neon-hover-text inline-flex items-center gap-1.5 font-semibold text-[#FACC15] whitespace-nowrap hover:underline"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Шоурил по запросу в {AGENCY_LINKS.telegramHandle}</span>
              </a>
            </div>
          </div>
        </section>

        <div className="raster-horizon-rule mx-auto max-w-[1120px]" />

        {/* 6 Directions Unified Architectural Matrix (No Floating Cards-Within-Cards) */}
        <section
          id="services"
          className="mx-auto max-w-[1120px] scroll-mt-20 px-4 py-12 sm:px-6 sm:py-14"
        >
          <div className="mb-6">
            <p className="neon-hover-text inline-block text-xs font-semibold text-[#FACC15]">
              <span className="font-mono-tabular mr-2 text-[#9E9FB0]">03 ·</span>
              Чем помогаем
            </p>
            <h2 className="font-display mt-1 text-xl font-bold tracking-[-0.02em] text-white sm:text-[26px]">
              6 направлений KRAVT
            </h2>
          </div>

          <div className="kravt-panel-editorial grid grid-cols-1 divide-y divide-white/12 overflow-hidden rounded-lg lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="flex min-w-0 flex-col divide-y divide-white/10 bg-[#07060A]/45 lg:col-span-5">
              {SERVICES.map((service) => {
                const isActive = service.id === activeService.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onMouseEnter={(e) =>
                      triggerMusicalPulse(
                        {
                          bpm: service.pulse.bpm,
                          color: '#FACC15',
                        },
                        e.currentTarget
                      )
                    }
                    onClick={(e) => {
                      setActiveServiceId(service.id);
                      triggerMusicalPulse(
                        {
                          bpm: service.pulse.bpm,
                          color: '#FACC15',
                          noteHz: service.pulse.noteHz,
                        },
                        e.currentTarget
                      );
                    }}
                    aria-pressed={isActive}
                    className={`group relative flex min-h-[58px] flex-1 items-center justify-between gap-3 overflow-hidden px-5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#FDE047] ${
                      isActive
                        ? 'bg-[#FACC15]/12 text-white'
                        : 'text-[#C8CAD6] hover:bg-white/[0.03]'
                    }`}
                  >
                    <ButtonWaveUnderlay active={isActive} accentHex="#FACC15" />
                    <span className="relative z-10 flex items-center gap-3 text-sm font-semibold">
                      <span
                        className={`font-mono-tabular text-xs transition-colors ${
                          isActive
                            ? 'text-[#FDE047]'
                            : 'text-[#9E9FB0] group-hover:text-[#FDE047]'
                        }`}
                      >
                        {service.number}
                      </span>
                      <span className="group-hover-neon-text">{service.title}</span>
                    </span>
                    {isActive && (
                      <ArrowRight className="relative z-10 h-4 w-4 shrink-0 text-[#FDE047]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 p-6 sm:flex-nowrap">
                <div className="min-w-0">
                  <p className="font-mono-tabular text-xs font-semibold text-[#FACC15]">
                    {activeService.number} · {activeService.pulse.bpm} BPM
                  </p>
                  <h3 className="font-display mt-1 text-lg font-bold leading-snug tracking-[-0.015em] text-white sm:text-[19px]">
                    {activeService.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    toggleService(activeService.id);
                    triggerMusicalPulse(
                      {
                        bpm: activeService.pulse.bpm,
                        color: '#FACC15',
                        noteHz: activeService.pulse.noteHz,
                      },
                      e.currentTarget
                    );
                  }}
                  aria-pressed={selectedServiceIds.includes(activeService.id)}
                  className={`group relative inline-flex min-h-[40px] items-center gap-1.5 overflow-hidden rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selectedServiceIds.includes(activeService.id)
                      ? 'bg-[#FACC15] text-[#07060A] font-bold hover:bg-[#FDE047]'
                      : 'neon-hover-text border border-white/15 text-white hover:border-[#FACC15]/50'
                  }`}
                >
                  {!selectedServiceIds.includes(activeService.id) && (
                    <ButtonWaveUnderlay accentHex="#FACC15" />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {selectedServiceIds.includes(activeService.id) ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>В заявке</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>Добавить в заявку</span>
                      </>
                    )}
                  </span>
                </button>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <p className="text-sm leading-relaxed text-[#E4E6EF]">
                  {activeService.lead}
                </p>

                <ul className="mt-5 divide-y divide-white/8 text-sm text-[#D4D6E2]">
                  {activeService.deliverables.map((item) => (
                    <li
                      key={item}
                      className="group flex items-start gap-2.5 py-3 first:pt-0 last:pb-0"
                    >
                      <span
                        aria-hidden="true"
                        className="text-[#FACC15] transition-colors group-hover:text-[#FDE047]"
                      >
                        —
                      </span>
                      <span className="group-hover-neon-text">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4 text-xs">
                <span className="text-[#C8CAD6]">{activeService.outcome}</span>
                <button
                  type="button"
                  onClick={() => ensureServiceAndScrollToBrief(activeService.id)}
                  className="neon-hover-text font-semibold text-[#FACC15] hover:underline"
                >
                  Перейти к заявке →
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="raster-horizon-rule mx-auto max-w-[1120px]" />

        {/* Compact Veiled NDA Roster & Contact: Unified Architectural Split */}
        <section id="about" className="mx-auto max-w-[1120px] scroll-mt-20 px-4 py-12 sm:px-6 sm:py-14">
          <div className="kravt-panel-editorial grid grid-cols-1 divide-y divide-white/12 overflow-hidden rounded-lg lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="flex min-w-0 flex-col justify-between p-6 sm:p-7 lg:col-span-5">
              <div>
                <p className="neon-hover-text inline-block text-xs font-semibold text-[#FACC15]">
                  <span className="font-mono-tabular mr-2 text-[#9E9FB0]">04 ·</span>
                  О продюсере
                </p>
                <h2 className="font-display mt-1 text-xl font-bold leading-snug tracking-[-0.02em] text-white sm:text-2xl">
                  Команда, с которой релизы работают на бренд
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D4D6E2]">
                  Юлия KRAVT и профильные специалисты индустрии с опытом 10+ лет.
                  Выводим артистов из нуля в чарты, клипы и федеральные медиа.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={AGENCY_LINKS.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neon-hover-row neon-hover-text group relative inline-flex min-h-[42px] items-center gap-2 overflow-hidden rounded-md border border-white/15 bg-[#07060A] px-4 py-2 text-xs font-semibold text-white"
                >
                  <ButtonWaveUnderlay accentHex="#FACC15" />
                  <Send className="relative z-10 h-3.5 w-3.5 text-[#FACC15]" />
                  <span className="relative z-10">Telegram {AGENCY_LINKS.telegramHandle}</span>
                </a>
                <span className="neon-hover-text text-xs text-[#9E9FB0]">
                  Слово: «РОСТ»
                </span>
              </div>
            </div>

            <div className="min-w-0 p-6 sm:p-7 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <span className="text-xs font-semibold text-white">
                  Профиль проектов (NDA)
                </span>
                <div
                  role="tablist"
                  aria-label="Направления проектов"
                  className="inline-flex divide-x divide-white/12 overflow-hidden rounded-md border border-white/12 bg-[#07060A]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rosterTab === 'management'}
                    onClick={(e) => {
                      setRosterTab('management');
                      triggerMusicalPulse(
                        { bpm: 105, color: '#FACC15', noteHz: 130.81 },
                        e.currentTarget
                      );
                    }}
                    className={`min-h-[34px] px-3.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      rosterTab === 'management'
                        ? 'bg-[#FACC15] text-[#07060A] font-bold'
                        : 'neon-hover-text text-[#C8CAD6]'
                    }`}
                  >
                    Запуск и ведение
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rosterTab === 'production'}
                    onClick={(e) => {
                      setRosterTab('production');
                      triggerMusicalPulse(
                        { bpm: 128, color: '#FACC15', noteHz: 164.81 },
                        e.currentTarget
                      );
                    }}
                    className={`min-h-[34px] px-3.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      rosterTab === 'production'
                        ? 'bg-[#FACC15] text-[#07060A] font-bold'
                        : 'neon-hover-text text-[#C8CAD6]'
                    }`}
                  >
                    Клипы и промо
                  </button>
                </div>
              </div>

              <ul className="mt-4 divide-y divide-white/8 text-sm leading-relaxed font-medium text-white">
                {ROSTER_GROUPS[rosterTab].archetypes.map((item) => (
                  <li
                    key={item}
                    className="group flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="text-[#FACC15] transition-colors group-hover:text-[#FDE047]"
                    >
                      —
                    </span>
                    <span className="group-hover-neon-text">{item}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 border-t border-white/10 pt-3 text-xs text-[#9E9FB0]">
                Имена артистов и права лейблов скрыты под NDA — полный список и ссылки
                показываем при личном созвоне или в переписке.
              </p>
            </div>
          </div>
        </section>

        <div className="raster-horizon-rule mx-auto max-w-[1120px]" />

        {/* Streamlined Brief & Google Drive */}
        <ReleaseBriefSection
          selectedServiceIds={selectedServiceIds}
          onToggleService={toggleService}
        />
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#07060A]/94 lg:bg-[#07060A]/80 lg:backdrop-blur-md">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-6 px-4 py-7 text-xs text-[#9E9FB0] sm:px-6">
          <p className="neon-hover-text">
            <strong className="font-display text-white">KRAVT</strong> ·{' '}
            {AGENCY_LINKS.founderName}
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#artists" className="neon-hover-text">
              Артисты
            </a>
            <a href="#cases" className="neon-hover-text">
              Кейсы
            </a>
            <a href="#services" className="neon-hover-text">
              Направления
            </a>
            <a href="#about" className="neon-hover-text">
              О продюсере
            </a>
            <a href="#brief" className="neon-hover-text">
              Заявка
            </a>
            <a
              href={AGENCY_LINKS.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="neon-hover-text font-semibold text-[#FACC15] hover:underline"
            >
              {AGENCY_LINKS.telegramHandle}
            </a>
          </div>
        </div>
      </footer>

      <CaseModal
        videoCase={activeModalCase}
        onClose={() => setActiveModalCase(null)}
        onIncludeVisualInBrief={() => ensureServiceAndScrollToBrief('visual')}
      />
    </div>
  );
}
