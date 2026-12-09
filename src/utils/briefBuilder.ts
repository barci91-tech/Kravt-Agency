export type ArtistStageId =
  | 'scratch'
  | 'tracks_no_growth'
  | 'upcoming_release'
  | 'brand_scale';

export interface ArtistStageOption {
  id: ArtistStageId;
  label: string;
  hint: string;
}

export const ARTIST_STAGES: ArtistStageOption[] = [
  {
    id: 'scratch',
    label: 'Запуск с нуля',
    hint: 'Нужно позиционирование, сильный материал и стратегия старта',
  },
  {
    id: 'tracks_no_growth',
    label: 'Треки есть, нет роста',
    hint: 'Выпускаете релизы, но не хватает команды, визуала и прорыва в чарты',
  },
  {
    id: 'upcoming_release',
    label: 'Готовится релиз',
    hint: 'Нужны клип, сниппеты под Reels/Shorts, DSP-промо и PR-упаковка',
  },
  {
    id: 'brand_scale',
    label: 'Масштаб и бренд',
    hint: 'Аудитория уже есть — пора усилить медиа, охваты и защиту каталога',
  },
];

export interface BriefInput {
  artistName: string;
  contact: string;
  stage: ArtistStageId;
  selectedServiceIds: string[];
  releaseGoal: string;
  attachedDriveFiles?: Array<{ id: string; name: string; webViewLink?: string }>;
}

export interface BriefValidationResult {
  valid: boolean;
  errors: {
    artistName?: string;
    contact?: string;
    selectedServiceIds?: string;
  };
}

export interface ReleaseRoadmap {
  headline: string;
  stageSummary: string;
  recommendedTeam: string[];
  phases: Array<{
    phase: string;
    window: string;
    actions: string[];
  }>;
  telegramPitch: string;
  telegramDeepLink: string;
}

const SERVICE_NAMES: Record<string, string> = {
  strategy: 'Стратегия и менеджмент',
  visual: 'Клипы и визуал',
  smm: 'SMM / Reels / TikTok',
  digital: 'Digital и DSP-промо',
  pr: 'PR, ТВ и радио',
  legal: 'Юридическая защита',
};

const TEAM_BY_SERVICE: Record<string, string[]> = {
  strategy: ['Креативный продюсер', 'Менеджер проекта', 'A&R-куратор'],
  visual: ['Продюсер съёмок', 'Режиссёр / Арт-директор', 'Оператор сниппетов и Reels'],
  smm: ['Контент-стратег', 'Монтажёр Reels/Shorts', 'Комьюнити-менеджер'],
  digital: ['Таргетолог музыкальных релизов', 'DSP-специалист по плейлистам'],
  pr: ['PR-директор (СМИ, ТВ, радио)', 'Редактор инфоповодов'],
  legal: ['Музыкальный юрист', 'Финансовый контролёр роялти'],
};

const STAGE_LABELS: Record<ArtistStageId, string> = {
  scratch: 'Запуск проекта с нуля',
  tracks_no_growth: 'Треки есть, нужен системный рост',
  upcoming_release: 'Подготовка и усиление ближайшего релиза',
  brand_scale: 'Масштабирование бренда и медийных охватов',
};

export function validateBriefInput(input: BriefInput): BriefValidationResult {
  const errors: BriefValidationResult['errors'] = {};
  const trimmedName = input.artistName.trim();
  const trimmedContact = input.contact.trim();

  if (trimmedName.length < 2) {
    errors.artistName = 'Укажите имя артиста или название проекта (минимум 2 символа)';
  }

  if (trimmedContact.length < 3) {
    errors.contact = 'Укажите Telegram (@username), телефон или email для связи';
  }

  if (!input.selectedServiceIds || input.selectedServiceIds.length === 0) {
    errors.selectedServiceIds = 'Выберите хотя бы одно направление работы';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatTelegramDeepLink(message: string): string {
  return `https://t.me/Jl_Kravt?text=${encodeURIComponent(message)}`;
}

export function generateReleaseRoadmap(input: BriefInput): ReleaseRoadmap {
  const stageLabel = STAGE_LABELS[input.stage];
  const selectedLabels = input.selectedServiceIds.map((id) => SERVICE_NAMES[id] ?? id);

  const teamSet = new Set<string>(['Юлия KRAVT (Lead Producer)']);
  for (const id of input.selectedServiceIds) {
    for (const role of TEAM_BY_SERVICE[id] ?? []) {
      teamSet.add(role);
    }
  }

  const hasVisual = input.selectedServiceIds.includes('visual') || input.selectedServiceIds.includes('smm');
  const hasDigital = input.selectedServiceIds.includes('digital');
  const hasPr = input.selectedServiceIds.includes('pr');
  const hasLegal = input.selectedServiceIds.includes('legal');

  const phase1Actions = [
    'Аудит текущего каталога, позиционирования и целевой аудитории',
    hasVisual
      ? 'Разработка визуальной концепции, мудборда и сценария сниппетов'
      : 'Формирование дорожной карты релиза и контент-ориентиров',
  ];
  if (hasLegal) {
    phase1Actions.push('Проверка договоров, фиксация авторских и смежных прав до релиза');
  }

  const phase2Actions = [
    hasVisual
      ? 'Съёмка ключевого клипа и пакета вертикальных креативов (Reels / Shorts / TikTok)'
      : 'Запуск регулярного прогрева и коротких роликов под ключевой хук трека',
    hasDigital
      ? 'Питчинг в плейлисты DSP и запуск тестовых связок таргета'
      : 'Точечная подготовка площадки и комьюнити к дате дропа',
  ];

  const phase3Actions = [
    hasPr
      ? 'Рассылка пресс-релиза, питчинг на радио, ТВ-каналы и YouTube-шоу'
      : 'Поддержка пост-релизной волны и удержание аудитории между релизами',
    'Анализ метрик прослушиваний и планирование следующего переломного релиза',
  ];

  const driveSummary =
    input.attachedDriveFiles && input.attachedDriveFiles.length > 0
      ? `\nМатериалы с Google Drive:\n${input.attachedDriveFiles
          .map((f) => `- ${f.name}${f.webViewLink ? ` (${f.webViewLink})` : ''}`)
          .join('\n')}`
      : '';

  const goalLine = input.releaseGoal.trim()
    ? `\nЗадача: ${input.releaseGoal.trim()}`
    : '';

  const telegramPitch = [
    `РОСТ`,
    `Юлия, здравствуйте! Заявка с сайта KRAVT.`,
    `Артист / проект: ${input.artistName.trim()}`,
    `Этап: ${stageLabel}`,
    `Нужные направления: ${selectedLabels.join(', ')}`,
    `Контакт для связи: ${input.contact.trim()}${goalLine}${driveSummary}`,
  ].join('\n');

  return {
    headline: `План запуска: ${input.artistName.trim()}`,
    stageSummary: stageLabel,
    recommendedTeam: Array.from(teamSet),
    phases: [
      {
        phase: '01. Позиционирование и упаковка',
        window: 'Недели 1–2',
        actions: phase1Actions,
      },
      {
        phase: '02. Продакшн и релизный импульс',
        window: 'Недели 3–4',
        actions: phase2Actions,
      },
      {
        phase: '03. Медиа, чарты и масштаб',
        window: 'После релиза',
        actions: phase3Actions,
      },
    ],
    telegramPitch,
    telegramDeepLink: formatTelegramDeepLink(telegramPitch),
  };
}

export function formatBriefForDriveDoc(
  input: BriefInput,
  roadmap: ReleaseRoadmap
): string {
  const lines = [
    `KRAVT — Продюсерский бриф и дорожная карта релиза`,
    `================================================`,
    `Артист / проект: ${input.artistName.trim()}`,
    `Этап: ${roadmap.stageSummary}`,
    `Контакт: ${input.contact.trim()}`,
    `Дата формирования: ${new Date().toISOString().slice(0, 10)}`,
    ``,
    `Рекомендуемая команда KRAVT:`,
    ...roadmap.recommendedTeam.map((role) => `• ${role}`),
    ``,
    `План работ:`,
    ...roadmap.phases.flatMap((p) => [
      `${p.phase} (${p.window})`,
      ...p.actions.map((a) => `  - ${a}`),
      ``,
    ]),
    `Сообщение для отправки в Telegram (@Jl_Kravt):`,
    roadmap.telegramPitch,
  ];
  return lines.join('\n');
}
