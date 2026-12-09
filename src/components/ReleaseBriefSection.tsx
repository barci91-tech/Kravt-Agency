import { useState } from 'react';
import { ArrowRight, Check, Copy, Loader2, Send, X } from 'lucide-react';
import { AGENCY_LINKS, SERVICES } from '../data/kravtData';
import { trackMetrikaGoal } from '../lib/analytics';
import { DriveFileItem } from '../lib/googleDrive';
import { triggerMusicalPulse } from '../lib/musicalPulse';
import {
  isTelegramWebhookConfigured,
  sendBriefToTelegramWebhook,
} from '../lib/telegramWebhook';
import {
  ARTIST_STAGES,
  ArtistStageId,
  BriefInput,
  BriefValidationResult,
  formatBriefForDriveDoc,
  generateReleaseRoadmap,
  ReleaseRoadmap,
  validateBriefInput,
} from '../utils/briefBuilder';
import { DriveVaultPanel } from './DriveVaultPanel';
import { ButtonWaveUnderlay } from './ButtonWaveUnderlay';

interface ReleaseBriefSectionProps {
  selectedServiceIds: string[];
  onToggleService: (id: string) => void;
}

const COMPACT_SERVICE_LABELS: Array<{ id: string; label: string }> = [
  { id: 'strategy', label: 'Стратегия и менеджмент' },
  { id: 'visual', label: 'Клипы и визуал' },
  { id: 'smm', label: 'SMM / Reels / TikTok' },
  { id: 'digital', label: 'Digital и DSP' },
  { id: 'pr', label: 'PR, ТВ и радио' },
  { id: 'legal', label: 'Права и договоры' },
];

export function ReleaseBriefSection({
  selectedServiceIds,
  onToggleService,
}: ReleaseBriefSectionProps) {
  const [artistName, setArtistName] = useState('');
  const [contact, setContact] = useState('');
  const [stage, setStage] = useState<ArtistStageId>('tracks_no_growth');
  const [releaseGoal, setReleaseGoal] = useState('');
  const [attachedDriveFiles, setAttachedDriveFiles] = useState<DriveFileItem[]>([]);
  const [validation, setValidation] = useState<BriefValidationResult | null>(null);
  const [roadmap, setRoadmap] = useState<ReleaseRoadmap | null>(null);
  const [copied, setCopied] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [webhookError, setWebhookError] = useState<string | null>(null);
  const webhookConfigured = isTelegramWebhookConfigured();

  const buildCurrentInput = (): BriefInput => ({
    artistName,
    contact,
    stage,
    selectedServiceIds,
    releaseGoal,
    attachedDriveFiles: attachedDriveFiles.map((f) => ({
      id: f.id,
      name: f.name,
      webViewLink: f.webViewLink,
    })),
  });

  const sendViaBot = async (input: BriefInput, generated: ReleaseRoadmap) => {
    setWebhookStatus('sending');
    setWebhookError(null);
    try {
      await sendBriefToTelegramWebhook(input, generated);
      setWebhookStatus('sent');
      trackMetrikaGoal('brief_sent_telegram_bot', { stage: input.stage });
    } catch (err) {
      setWebhookStatus('error');
      setWebhookError(
        err instanceof Error
          ? err.message
          : 'Не удалось отправить через бота. Откройте переписку @Jl_Kravt вручную.'
      );
    }
  };

  const handleToggleDriveFile = (file: DriveFileItem) => {
    setAttachedDriveFiles((prev) =>
      prev.some((f) => f.id === file.id)
        ? prev.filter((f) => f.id !== file.id)
        : [...prev, file]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = buildCurrentInput();
    const result = validateBriefInput(input);
    setValidation(result);
    if (!result.valid) {
      return;
    }
    const generated = generateReleaseRoadmap(input);
    setRoadmap(generated);
    setWebhookStatus('idle');
    setWebhookError(null);
    trackMetrikaGoal('brief_generated', {
      stage: input.stage,
      servicesCount: input.selectedServiceIds.length,
    });

    if (webhookConfigured) {
      void sendViaBot(input, generated);
    }
  };

  const handleCopyPitch = async () => {
    if (!roadmap) return;
    try {
      await navigator.clipboard.writeText(roadmap.telegramPitch);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      try {
        const area = document.createElement('textarea');
        area.value = roadmap.telegramPitch;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(area);
        setCopied(ok);
        if (ok) window.setTimeout(() => setCopied(false), 2200);
      } catch {
        setCopied(false);
      }
    }
  };

  const briefExportContent = roadmap
    ? formatBriefForDriveDoc(
        {
          artistName,
          contact,
          stage,
          selectedServiceIds,
          releaseGoal,
          attachedDriveFiles: attachedDriveFiles.map((f) => ({
            id: f.id,
            name: f.name,
            webViewLink: f.webViewLink,
          })),
        },
        roadmap
      )
    : null;

  const briefExportFileName = artistName.trim()
    ? `KRAVT-Brief-${artistName.trim().replace(/\s+/g, '-')}.txt`
    : 'KRAVT-Release-Brief.txt';

  return (
    <section id="brief" className="mx-auto max-w-[1120px] scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-7 max-w-xl">
        <p className="text-xs font-semibold text-[#FACC15]">
          <span className="font-mono-tabular mr-2 text-[#9E9FB0]">05 ·</span>
          Заявка на релиз
        </p>
        <h2 className="font-display mt-1 text-xl font-bold tracking-[-0.02em] text-white sm:text-[26px]">
          Обсудить проект с KRAVT
        </h2>
        <p className="mt-1.5 text-sm text-[#C8CAD6]">
          Сформируйте короткий бриф и отправьте кодовое слово «РОСТ» Юлии KRAVT (
          {AGENCY_LINKS.telegramHandle}).
        </p>
      </div>

      <div className="kravt-panel-editorial grid grid-cols-1 items-stretch divide-y divide-white/12 overflow-hidden rounded-lg lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="flex min-w-0 flex-col justify-between p-6 lg:col-span-7">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <span className="block text-xs font-semibold text-[#D4D6E2]">
                Этап проекта
              </span>
              <div className="mt-2.5 grid grid-cols-1 gap-px overflow-hidden rounded-md border border-white/12 bg-white/10 sm:grid-cols-2">
                {ARTIST_STAGES.map((option, idx) => {
                  const active = stage === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={(e) => {
                        setStage(option.id);
                        triggerMusicalPulse(
                          {
                            bpm: 96 + idx * 12,
                            color: '#FACC15',
                            noteHz: 110 + idx * 28,
                          },
                          e.currentTarget
                        );
                      }}
                      aria-pressed={active}
                      className={`group relative flex min-h-[44px] items-center justify-center overflow-hidden px-3 py-2 text-center text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#FACC15] ${
                        active
                          ? 'bg-[#FACC15] text-[#07060A] font-bold'
                          : 'neon-hover-text bg-[#0B0A10] text-[#C8CAD6] hover:bg-[#12101A]'
                      }`}
                    >
                      {!active && <ButtonWaveUnderlay accentHex="#FACC15" />}
                      <span className="relative z-10">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="block text-xs font-semibold text-[#D4D6E2]">
                  Что нужно подключить
                </span>
                <span className="font-mono-tabular text-xs text-[#9E9FB0]">
                  {selectedServiceIds.length} выбрано
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {COMPACT_SERVICE_LABELS.map((item) => {
                  const selected = selectedServiceIds.includes(item.id);
                  const pulseSpec = SERVICES.find((s) => s.id === item.id)?.pulse;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        onToggleService(item.id);
                        triggerMusicalPulse(
                          {
                            bpm: pulseSpec?.bpm ?? 116,
                            color: '#FACC15',
                            noteHz: pulseSpec?.noteHz ?? 146.83,
                          },
                          e.currentTarget
                        );
                      }}
                      aria-pressed={selected}
                      className={`group relative inline-flex min-h-[40px] items-center gap-1.5 overflow-hidden rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#FACC15] ${
                        selected
                          ? 'border-[#FACC15] bg-[#FACC15] text-[#07060A]'
                          : 'neon-hover-text border-white/12 bg-[#07060A] text-[#C8CAD6] hover:border-[#FACC15]/50'
                      }`}
                    >
                      {!selected && (
                        <ButtonWaveUnderlay
                          accentHex={pulseSpec?.color ?? '#FACC15'}
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {selected && <Check className="h-3.5 w-3.5 text-[#07060A]" />}
                        <span>{item.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {validation?.errors.selectedServiceIds && (
                <p role="alert" className="mt-2 text-xs text-rose-300">
                  {validation.errors.selectedServiceIds}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="brief-artist-name"
                  className="block text-xs font-semibold text-[#D4D6E2]"
                >
                  Артист или проект
                </label>
                <input
                  id="brief-artist-name"
                  type="text"
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  placeholder="Имя артиста"
                  className="mt-1.5 h-11 w-full rounded-md border border-white/12 bg-[#07060A] px-3.5 text-sm text-white placeholder:text-[#6E7082] focus:border-[#FACC15] focus:outline-none"
                />
                {validation?.errors.artistName && (
                  <p role="alert" className="mt-1 text-xs text-rose-300">
                    {validation.errors.artistName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="brief-contact"
                  className="block text-xs font-semibold text-[#D4D6E2]"
                >
                  Telegram или телефон
                </label>
                <input
                  id="brief-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="@username или +7..."
                  className="mt-1.5 h-11 w-full rounded-md border border-white/12 bg-[#07060A] px-3.5 text-sm text-white placeholder:text-[#6E7082] focus:border-[#FACC15] focus:outline-none"
                />
                {validation?.errors.contact && (
                  <p role="alert" className="mt-1 text-xs text-rose-300">
                    {validation.errors.contact}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="brief-goal"
                className="block text-xs font-semibold text-[#D4D6E2]"
              >
                Комментарий или ссылка на демо (необязательно)
              </label>
              <input
                id="brief-goal"
                type="text"
                value={releaseGoal}
                onChange={(e) => setReleaseGoal(e.target.value)}
                placeholder="Когда релиз и что сейчас нужно в первую очередь"
                className="mt-1.5 h-11 w-full rounded-md border border-white/12 bg-[#07060A] px-3.5 text-sm text-white placeholder:text-[#6E7082] focus:border-[#FACC15] focus:outline-none"
              />
            </div>

            {attachedDriveFiles.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-y border-white/10 py-2.5 text-xs text-[#D4D6E2]">
                <span className="text-[#9E9FB0]">Drive:</span>
                {attachedDriveFiles.map((file) => (
                  <span key={file.id} className="inline-flex items-center gap-1 text-white">
                    <span>{file.name}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleDriveFile(file)}
                      aria-label={`Убрать ${file.name} из брифа`}
                      className="text-[#9E9FB0] hover:text-[#FDE047]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={webhookStatus === 'sending'}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#FACC15] px-6 py-2.5 text-sm font-bold text-[#07060A] transition-colors hover:bg-[#FDE047] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE047]"
            >
              {webhookStatus === 'sending' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Отправляем заявку Юлии KRAVT...</span>
                </>
              ) : (
                <>
                  <span>
                    {webhookConfigured
                      ? 'Сформировать план и отправить в 1 клик'
                      : 'Сформировать план запуска и бриф'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {roadmap && (
            <div
              data-testid="generated-roadmap"
              className="mt-6 space-y-4 border-t border-white/12 pt-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-base font-bold tracking-[-0.015em] text-white">
                  {roadmap.headline}
                </h3>
                <span className="text-xs font-medium text-[#FACC15]">
                  {roadmap.stageSummary}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#D4D6E2]">
                <strong className="text-white">Команда:</strong>{' '}
                {roadmap.recommendedTeam.join(' · ')}
              </p>

              <div className="grid grid-cols-1 divide-y divide-white/10 border border-white/12 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {roadmap.phases.map((phase) => (
                  <div key={phase.phase} className="bg-[#07060A]/45 p-3.5">
                    <p className="font-mono-tabular text-[11px] font-semibold text-[#FACC15]">
                      {phase.window}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-white">
                      {phase.phase}
                    </p>
                    <ul className="mt-2 space-y-1 text-[11px] leading-snug text-[#C8CAD6]">
                      {phase.actions.map((action) => (
                        <li key={action}>— {action}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {webhookStatus === 'sent' && (
                <div
                  role="status"
                  className="flex items-center gap-2 border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-200"
                >
                  <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    Заявка мгновенно отправлена Юлии KRAVT через Telegram-бота.
                  </span>
                </div>
              )}

              {webhookStatus === 'error' && webhookError && (
                <div
                  role="alert"
                  className="border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  {webhookError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {webhookConfigured && (
                  <button
                    type="button"
                    disabled={webhookStatus === 'sending'}
                    onClick={() => void sendViaBot(buildCurrentInput(), roadmap)}
                    className="group relative inline-flex min-h-[42px] items-center gap-2 overflow-hidden rounded-md bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#07060A] hover:bg-[#FDE047] disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {webhookStatus === 'sent'
                        ? 'Отправить повторно в бота'
                        : 'Отправить Юлии в 1 клик'}
                    </span>
                  </button>
                )}

                <a
                  href={roadmap.telegramDeepLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackMetrikaGoal('brief_opened_telegram')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-white/20 bg-white px-4 py-2 text-xs font-semibold text-[#07060A] hover:bg-[#E4E6EF]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Отправить «РОСТ» в {AGENCY_LINKS.telegramHandle}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyPitch}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-white/15 px-3.5 py-2 text-xs font-medium text-white hover:border-[#FACC15]/50 hover:text-[#FDE047]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Копировать текст</span>
                    </>
                  )}
                </button>
              </div>

              {!webhookConfigured && (
                <p className="text-[11px] leading-relaxed text-[#9E9FB0]">
                  Для мгновенной фоновой доставки заявок в личку прямо по клику
                  подключите URL воркера в переменной{' '}
                  <span className="font-mono-tabular text-[#D4D6E2]">
                    VITE_TELEGRAM_WEBHOOK_URL
                  </span>{' '}
                  (готовый скрипт в <span className="font-mono-tabular text-[#D4D6E2]">workers/telegram-webhook.mjs</span>).
                </p>
              )}
            </div>
          )}
        </div>

        <div className="min-w-0 lg:col-span-5">
          <DriveVaultPanel
            flush
            attachedFiles={attachedDriveFiles}
            onToggleAttachFile={handleToggleDriveFile}
            briefExportContent={briefExportContent}
            briefExportFileName={briefExportFileName}
          />
        </div>
      </div>
    </section>
  );
}
