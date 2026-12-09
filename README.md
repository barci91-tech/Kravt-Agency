# KRAVT — Сайт-визитка продюсерского и креативного агентства

Интерактивный сайт продюсерского агентства полного цикла **KRAVT** (Юлия KRAVT, Telegram `@Jl_Kravt`).

## Основные возможности
- **Артисты Юлии KRAVT**: отдельные вкладки (**MARCO**, **ANAMARA**, **Катя Газетина**, **Руслан Богатырев**) с прослушиваниями на сегодня, историей роста и ссылками на ВКонтакте и Instagram.
- **Конфиденциальные кейсы (NDA)**: фильтр проектов (~1 млрд просмотров суммарно, 928M+ в шоуриле), интерактивный разбор этапов («Задача / Решение / Результат») и запрос закрытого шоурила в Telegram.
- **6 направлений KRAVT и живой студийный фон**: мягкая живая атмосфера с гармоническими волнами, студийными частицами, волновой подложкой кнопок и опциональным Web Audio пульсом.
- **Мгновенный релиз-бриф в Telegram-бота и @Jl_Kravt**: конструктор дорожной карты с кодовым словом «РОСТ», отправкой заявки в 1 клик через компактный webhook (`workers/telegram-webhook.mjs`) или напрямую в личку `@Jl_Kravt`.
- **Интеграция с Google Drive**: авторизация через Google (Firebase Auth), прикрепление демо-треков / пресс-китов к брифу и сохранение брифа на Google Drive.
- **SEO и аналитика**: брендовая OG-обложка `1200×630` (`public/og-cover.png`), `robots.txt`, `sitemap.xml`, Schema.org JSON-LD и встроенный счётчик **Яндекс Метрики**.

## Локальный запуск
```bash
npm install
npm run dev
```

## Подключение мгновенного Telegram-бота и Яндекс Метрики (без правки кода)
В репозитории GitHub перейдите в **Settings → Secrets and variables → Actions → Variables** и добавьте переменные:

1. **Яндекс Метрика (`VITE_YANDEX_METRIKA_ID`)**:
   - Создайте счётчик на [metrika.yandex.ru](https://metrika.yandex.ru) и скопируйте числовой номер.
   - Укажите его в `VITE_YANDEX_METRIKA_ID` — скрипт подключится автоматически и начнёт отслеживать цели (`brief_generated`, `brief_sent_telegram_bot`, `case_modal_opened`, `artist_tab_selected`).

2. **Мгновенная отправка заявок ботом в личку Юлии (`VITE_TELEGRAM_WEBHOOK_URL`)**:
   - Создайте бота через `@BotFather` и получите `TELEGRAM_BOT_TOKEN`.
   - Запустите бота с аккаунта Юлии (или общего чата) и узнайте `TELEGRAM_CHAT_ID` (например через `@userinfobot`).
   - Загрузите готовый компактный скрипт `workers/telegram-webhook.mjs` в бесплатный **Yandex Cloud Functions** (или Cloudflare Workers), прописав в переменных функции `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`. Токен бота никогда не попадает в публичный код сайта.
   - Скопируйте полученный HTTPS-URL функции в переменную `VITE_TELEGRAM_WEBHOOK_URL`.

## Деплой через GitHub Pages
1. Загрузите проект в репозиторий GitHub (ветка `main`).
2. Откройте `Settings → Pages → Build and deployment → Source` и выберите **GitHub Actions**.
3. Сайт автоматически соберётся и откроется с бесплатным HTTPS. При привязке своего домена (например, `kravt.ru`) добавьте его в Firebase Console → **Authentication → Settings → Authorized domains** и в `public/sitemap.xml`, затем отправьте `sitemap.xml` в **Яндекс Вебмастер** и **Google Search Console**.
