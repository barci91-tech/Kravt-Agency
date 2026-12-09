export type CaseCategory = 'all' | 'millions' | 'production';

export interface VideoCase {
  id: string;
  artist: string;
  title: string;
  viewsLabel: string;
  viewsNumeric: number;
  role: string;
  category: Exclude<CaseCategory, 'all'>;
  year: string;
  imageUrl: string;
  summary: string;
  highlights: string[];
  stages: {
    task: string;
    solution: string;
    result: string;
  };
  rasterPreset: {
    bpm: number;
    frequency: number;
    amplitude: number;
    accentHex: string;
  };
}

export interface AgencyService {
  id: string;
  number: string;
  title: string;
  lead: string;
  deliverables: string[];
  outcome: string;
  pulse: {
    bpm: number;
    color: string;
    noteHz: number;
  };
}

export interface ProofStat {
  value: string;
  label: string;
  detail: string;
}

const assetUrl = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const HERO_STUDIO_IMAGE = assetUrl('src/assets/images/hero_kravt_studio_1796373796100.jpg');
export const FOUNDER_PORTRAIT_IMAGE = assetUrl('assets/aistudio/6e0caa6f-6fa4-4f32-820e-311e3e482c74_41de3c22.jpg');
export const OG_COVER_IMAGE = assetUrl('og-cover.png?v=kravt-logo');
export const STUDIO_BACKDROP_IMAGE = assetUrl('src/assets/images/og_kravt_backdrop_1796386605231.jpg');

export const AGENCY_LINKS = {
  telegramUrl: 'https://t.me/Jl_Kravt',
  telegramShowreelUrl:
    'https://t.me/Jl_Kravt?text=' +
    encodeURIComponent('Здравствуйте, Юлия! Хочу запросить закрытый шоурил и кейсы KRAVT (NDA).'),
  telegramHandle: '@Jl_Kravt',
  founderName: 'Юлия KRAVT',
  brandName: 'KRAVT',
};

export const PROOF_STATS: ProofStat[] = [
  {
    value: '928M+',
    label: 'просмотров клипов',
    detail: 'Закрытый шоурил (NDA)',
  },
  {
    value: '~1 млрд',
    label: 'общий охват видео',
    detail: 'Суммарно по проектам',
  },
  {
    value: '10+ лет',
    label: 'в индустрии',
    detail: 'Команда топ-профи',
  },
  {
    value: '8 хитов',
    label: 'год в топ-чартах',
    detail: 'Дуэт с нуля (NDA)',
  },
];

export const VIDEO_CASES: VideoCase[] = [
  {
    id: 'nda-duo-breakthrough',
    artist: 'Поп-дуэт · Запуск с нуля (NDA)',
    title: 'Флагманский клип и федеральный прорыв',
    viewsLabel: '120+ млн просмотров',
    viewsNumeric: 120_000_000,
    role: 'Продюсер клипа',
    category: 'millions',
    year: 'Чарт-хит',
    imageUrl: assetUrl('src/assets/images/case_tete_a_tete_1796373798112.jpg'),
    summary:
      'Визуальный флагман в рамках развития дуэта с нуля: попадание в главные чарты страны, ротация на музыкальных ТВ-каналах и взрывной рост узнаваемости.',
    highlights: [
      'Свыше 120 миллионов просмотров на видеоплатформах',
      'Ротация на ключевых музыкальных телеканалах',
      'Синергия визуала с радио- и PR-кампанией',
    ],
    stages: {
      task: 'Вывести новый поп-дуэт с нулевой узнаваемостью в федеральное медиаполе и удержать внимание аудитории.',
      solution: 'Разработали цельную визуальную историю, спродюсировали клип под ключ и синхронизировали выход с PR и ТВ-ротацией.',
      result: '120+ млн просмотров, попадание во все главные чарты страны и сильный рост медийности.',
    },
    rasterPreset: {
      bpm: 96,
      frequency: 0.018,
      amplitude: 24,
      accentHex: '#FACC15',
    },
  },
  {
    id: 'nda-viral-wave',
    artist: 'Чартовый поп-проект (NDA)',
    title: 'Вирусная экранизация и волна сниппетов',
    viewsLabel: '100+ млн просмотров',
    viewsNumeric: 100_000_000,
    role: 'Продюсер клипа',
    category: 'millions',
    year: 'Чарт-хит',
    imageUrl: assetUrl('src/assets/images/case_oy_podzabyli_1796373797138.jpg'),
    summary:
      'Вирусная визуальная концепция и серия сниппетов, удержавшая проект в топ-чартах на протяжении года с ротациями на ТВ и радио.',
    highlights: [
      'Более 100 миллионов просмотров клипа',
      'Год непрерывного присутствия в музыкальных чартах',
      'Поддержка радиостанциями и крупными шоу',
    ],
    stages: {
      task: 'Закрепить успех первого прорыва и превратить трек в долгоиграющий национальный хит.',
      solution: 'Сняли клип с акцентом на нарезку под вертикальные видео, подключили таргет на DSP и серию интервью.',
      result: '100+ млн просмотров, ротации на основных радиостанциях и устойчивая узнаваемость бренда.',
    },
    rasterPreset: {
      bpm: 124,
      frequency: 0.025,
      amplitude: 32,
      accentHex: '#FDE047',
    },
  },
  {
    id: 'nda-tour-aesthetic',
    artist: 'Атмосферный видеорелиз (NDA)',
    title: 'Эстетика запуска и федеральный охват',
    viewsLabel: '38+ млн просмотров',
    viewsNumeric: 38_000_000,
    role: 'Продюсер и арт-дирекшн',
    category: 'millions',
    year: 'Чарт-хит',
    imageUrl: assetUrl('src/assets/images/case_white_nights_1796373796273.jpg'),
    summary:
      'Кинематографичная экранизация, задавшая узнаваемую эстетику проекта и переведшая артистов из локальных релизов в федеральные медиа.',
    highlights: [
      'Более 38 миллионов просмотров',
      'Устойчивый визуальный образ и бренд-код',
      'Органичный визуальный язык под настроение трека',
    ],
    stages: {
      task: 'Сформировать визуальный код, который считывается с первого кадра и повышает стоимость рекламных интеграций.',
      solution: 'Подобрали натурные локации, проработали стайлинг и выстроили единую упаковку для клипа и соцсетей.',
      result: '38+ млн просмотров, рост лояльного комьюнити и высокий отклик в стриминге.',
    },
    rasterPreset: {
      bpm: 118,
      frequency: 0.021,
      amplitude: 26,
      accentHex: '#EAB308',
    },
  },
  {
    id: 'nda-hiphop-production',
    artist: 'Хип-хоп / трэп-артист (NDA)',
    title: 'Имиджевый продакшн и Reels-пакет',
    viewsLabel: '233+ тыс. просмотров',
    viewsNumeric: 233_000,
    role: 'Продюсер съёмок',
    category: 'production',
    year: 'Продакшн',
    imageUrl: assetUrl('src/assets/images/case_asap_rocky_1796373797578.jpg'),
    summary:
      'Полный цикл съёмочного продакшна для эпатажного артиста новой школы: концепция клипа, организация площадки и серия вертикальных креативов.',
    highlights: [
      'Организация съёмочного процесса под ключ',
      'Точная работа с дерзким образом артиста',
      'Пакет вертикальных видео для Reels, Shorts и TikTok',
    ],
    stages: {
      task: 'Быстро и чисто реализовать сложный съёмочный день под яркий стиль артиста с готовыми нарезками для соцсетей.',
      solution: 'Собрали съёмочную группу, павильон, свет и параллельно отсняли серию коротких хук-роликов.',
      result: 'Готовый клип и контент-пак на месяц промо-поддержки сразу после дня съёмок.',
    },
    rasterPreset: {
      bpm: 138,
      frequency: 0.031,
      amplitude: 36,
      accentHex: '#FACC15',
    },
  },
];

export const SERVICES: AgencyService[] = [
  {
    id: 'strategy',
    number: '01.',
    title: 'Стратегия развития артиста и менеджмент',
    lead: 'Выстраиваем карьеру с нуля до миллионных чартов: позиционирование, целевая аудитория и продюсерское управление командой.',
    deliverables: [
      'Позиционирование и бренд-архитектура артиста',
      'Создание сильных треков с профильными авторами',
      'Дорожная карта релизов и управление графиком',
    ],
    outcome: 'Превращаем отдельные треки в узнаваемое имя и системный рост',
    pulse: { bpm: 98, color: '#FACC15', noteHz: 110 },
  },
  {
    id: 'visual',
    number: '02.',
    title: 'Визуальный контент, клипы и лукбуки',
    lead: 'Создаём визуальный язык, который усиливает музыку: от концепции и продакшна клипов до съёмки сниппетов, лукбуков и промо-фото.',
    deliverables: [
      'Производство музыкальных клипов под ключ',
      'Съёмка сниппетов, Reels, Shorts и TikTok-пакетов',
      'Лукбук, стайлинг и дизайн обложек / промо-упаковка',
    ],
    outcome: 'Опыт продакшна с охватом около 1 миллиарда просмотров',
    pulse: { bpm: 122, color: '#FDE047', noteHz: 146.83 },
  },
  {
    id: 'smm',
    number: '03.',
    title: 'SMM и контент-система между релизами',
    lead: 'Регулярный контент-план и виральные форматы, которые удерживают внимание аудитории и превращают слушателей в преданное комьюнити.',
    deliverables: [
      'Контент-стратегия под каждый релиз и межрелизье',
      'Креативы для вертикальных видео, которые досматривают',
      'Развитие личного бренда и управление сообществом',
    ],
    outcome: 'Каждый ролик работает на узнаваемость, а не снимается случайно',
    pulse: { bpm: 132, color: '#FACC15', noteHz: 164.81 },
  },
  {
    id: 'digital',
    number: '04.',
    title: 'Digital-маркетинг и стриминг (DSP)',
    lead: 'Точный таргет и системная работа со стриминг-платформами, чтобы сильная музыка находила своего слушателя и попадала в алгоритмы.',
    deliverables: [
      'Плейлист-стратегия и питчинг на DSP-площадках',
      'Таргетированная реклама и посевы под релиз',
      'Аналитика конверсии из коротких видео в прослушивания',
    ],
    outcome: 'Прогнозируемый рост стримов вместо выпуска треков «в пустоту»',
    pulse: { bpm: 126, color: '#EAB308', noteHz: 196 },
  },
  {
    id: 'pr',
    number: '05.',
    title: 'PR, ТВ, радио и медиа-продвижение',
    lead: 'Выводим артиста в информационное поле: телеканалы, радиостанции, крупные YouTube-шоу, интервью, лонгриды и блоги.',
    deliverables: [
      'PR-стратегия и создание громких инфоповодов',
      'Ротация клипов на ТВ и треков на основных радиостанциях',
      'Организация интервью, репортажей и участия в шоу',
    ],
    outcome: 'Федеральная медийность и доверие индустрии к проекту',
    pulse: { bpm: 112, color: '#FACC15', noteHz: 220 },
  },
  {
    id: 'legal',
    number: '06.',
    title: 'Юридическая и финансовая поддержка',
    lead: 'Защищаем права артиста и порядок в деньгах: договоры с дистрибьюторами, авторские и смежные права, прозрачный учёт поступлений.',
    deliverables: [
      'Аудит и подготовка договоров с лейблами и авторами',
      'Оформление авторских и смежных прав на каталог',
      'Финансовый учёт роялти и рекламных поступлений',
    ],
    outcome: 'Спокойствие артиста и чистая юридическая база для масштабирования',
    pulse: { bpm: 88, color: '#EAB308', noteHz: 98 },
  },
];

export interface AgencyArtist {
  id: string;
  name: string;
  genre: string;
  listenersNow: string;
  listenersDetail: string;
  tagline: string;
  caseSummary: string;
  growthHighlights: string[];
  vkUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  pulse: {
    bpm: number;
    color: string;
    noteHz: number;
  };
}

export const AGENCY_ARTISTS: AgencyArtist[] = [
  {
    id: 'marco',
    name: 'MARCO',
    genre: 'Поп-рок · Мелодичная лирика',
    listenersNow: '1 500 000 слушателей в 2026 году',
    listenersDetail: '',
    tagline: 'Узнаваемый авторский почерк и регулярный выход сильных синглов',
    caseSummary:
      'Выстроенная стратегия релизов и визуального позиционирования: от сольных лирических треков и фитов до цельной подачи в соцсетях и на стриминг-площадках.',
    growthHighlights: [
      'Ключевые релизы: «Разбивай меня», «Я сам», «Дай свободу мне», «Беги»',
      'Стабильная линейка синглов 2026 года, сниппетов и коллабораций',
      'Цельный авторский образ и активное развитие сообщества',
      '1.500.000 слушателей за год',
    ],
    vkUrl: 'https://vk.com/marco_tbd',
    instagramUrl: 'https://www.instagram.com/marco.tbd/',
    instagramHandle: '@marco.tbd',
    pulse: { bpm: 118, color: '#FACC15', noteHz: 146.83 },
  },
  {
    id: 'anamara',
    name: 'ANAMARA',
    genre: 'Атмосферный авант-поп · Авторский проект',
    listenersNow: '',
    listenersDetail: '',
    tagline: 'Выстроенный кинематографичный визуал и арт-хаус эстетика проекта',
    caseSummary:
      'Музыкальный проект с авторским материалом и театральным концептуальным визуальным миром в эстетике арт-хаус.',
    growthHighlights: [
      'Заметные релизы и качественные клипы: «3 рубля», «Границы», «Стрелы»',
      'Концептуальные фотосессии, визуализация соц сетей, обложек, сниппетов',
      'Систематический выход новинок на муз. платформах',
      'PR и наращивание аудитории в соц. сетях',
    ],
    vkUrl: 'https://m.vk.ru/artist/anamara_mtc1odi1ndm3nq',
    instagramUrl: 'https://www.instagram.com/anamara.art/',
    instagramHandle: '@anamara.art',
    pulse: { bpm: 108, color: '#EAB308', noteHz: 164.81 },
  },
  {
    id: 'katya-gazetina',
    name: 'Катя Газетина',
    genre: 'Поп · Dance-pop · Поп-рок',
    listenersNow: '65 000+ слушателей/мес',
    listenersDetail: 'Яндекс Музыка + ротации клипов и выступления на ТВ Music Box',
    tagline: 'ТВ-ротации клипов, яркие коллаборации и сильный личный бренд',
    caseSummary:
      'Системный рост сольной артистки с выходом на музыкальные телеканалы (Music Box), дуэтами с известными исполнителями и диджеями, а также вовлекающим медиа-контентом.',
    growthHighlights: [
      'Релизы и фиты: «Я и ты» (с Антоном Зацепиным), «Срывает крышу» (с DJ Nejtrino), «Мы тонем»',
      'Более 65 000 ежемесячных слушателей на Яндекс Музыке и активный рост фан-базы',
      'Выступления и ротация видеоклипов в эфире телеканала Music Box',
    ],
    vkUrl: 'https://vk.com/kategazetina',
    instagramUrl: 'https://www.instagram.com/katerina.gazetina/',
    instagramHandle: '@katerina.gazetina',
    pulse: { bpm: 126, color: '#FDE047', noteHz: 196 },
  },
  {
    id: 'ruslan-bogatyrev',
    name: 'Руслан Богатырев',
    genre: 'Лирический поп · Автор-исполнитель',
    listenersNow: '13+ млн прослушиваний · 26 600+/мес',
    listenersDetail: '12+ млн просмотров клипа «Поговори со мной» и 26 636 слушателей на Яндекс Музыке',
    tagline: 'Миллионные просмотры видеоклипов и лояльная взрослая аудитория',
    caseSummary:
      'Развитие харизматичного вокального проекта с акцентом на сильные эмоциональные истории: многомиллионные охваты клипов, широкая узнаваемость треков и стабильная аудитория.',
    growthHighlights: [
      '«Поговори со мной»: 12+ млн просмотров клипа и 13+ млн прослушиваний на YouTube Music',
      '«Не моя»: 350+ тыс. просмотров на YouTube и свыше 1 млн суммарно на площадках',
      'Около 26 600+ слушателей в месяц на Яндекс Музыке и популярный трек «Кто я»',
    ],
    vkUrl: 'https://vk.com/ruslanbogatir',
    instagramUrl: 'https://www.instagram.com/ruslanbogatyrev/',
    instagramHandle: '@ruslanbogatyrev',
    pulse: { bpm: 96, color: '#FACC15', noteHz: 130.81 },
  },
];

export const ROSTER_GROUPS = {
  management: {
    label: 'Запуск и ведение проектов (NDA)',
    description:
      'Категории артистов, которых Юлия выводила с нуля до миллионных чартов, федерального ТВ и крупных медиа.',
    archetypes: [
      'Чартовый поп-дуэт (8 хитов год в топ-чартах)',
      'Артисты новой школы и рэп-сцены',
      'Лирические поп-проекты (100M+ просмотров)',
      'Клубные и танцевальные проекты',
      'Молодые фрешмены — от первого демо до ротаций',
    ],
  },
  production: {
    label: 'Визуальный продакшн и клипы (NDA)',
    description:
      'Уровень проектов, для которых команда снимала клипы, лукбуки и промо-кампании (суммарно ~1 млрд просмотров).',
    archetypes: [
      'Народные артисты и легенды эстрады',
      'Хедлайнеры премий МУЗ-ТВ и ЖАРА',
      'Топ-чарт поп-исполнительницы',
      'Рэп-хедлайнеры и инди-бэнды',
      'Резиденты крупных лейблов и ТВ-шоу',
    ],
  },
};
