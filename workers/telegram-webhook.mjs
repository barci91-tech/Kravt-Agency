/**
 * Компактный webhook для мгновенной доставки заявок с сайта KRAVT в личку Юлии (@Jl_Kravt).
 * Готов к бесплатному деплою в Yandex Cloud Functions или Cloudflare Workers.
 *
 * Переменные окружения (задаются в настройках функции/воркера, НЕ во фронтенде):
 *   TELEGRAM_BOT_TOKEN — токен бота от @BotFather
 *   TELEGRAM_CHAT_ID   — chat_id Юлии (можно узнать через @userinfobot после старта бота)
 *   ALLOWED_ORIGIN     — (опционально) ваш домен, например https://kravt.ru
 */

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

function formatTelegramMessage(body) {
  const artistName = String(body?.artistName || '').trim().slice(0, 120);
  const contact = String(body?.contact || '').trim().slice(0, 120);
  const stageSummary = String(body?.stageSummary || '').trim().slice(0, 160);
  const services = Array.isArray(body?.selectedServiceIds)
    ? body.selectedServiceIds.slice(0, 8).join(', ')
    : '';
  const goal = String(body?.releaseGoal || '').trim().slice(0, 600);
  const files = Array.isArray(body?.attachedDriveFiles)
    ? body.attachedDriveFiles
        .slice(0, 6)
        .map((f) => `• ${f.name}${f.webViewLink ? ` (${f.webViewLink})` : ''}`)
        .join('\n')
    : '';

  if (!artistName || !contact) {
    return null;
  }

  return [
    'РОСТ · Новая заявка с сайта KRAVT',
    '',
    `Артист / проект: ${artistName}`,
    `Контакт: ${contact}`,
    stageSummary ? `Этап: ${stageSummary}` : null,
    services ? `Направления: ${services}` : null,
    goal ? `Задача: ${goal}` : null,
    files ? `\nGoogle Drive:\n${files}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

async function deliverToTelegram(botToken, chatId, text) {
  const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
    }),
  });
  if (!res.ok) {
    const details = await res.text().catch(() => '');
    throw new Error(`Telegram API ${res.status}: ${details}`);
  }
}

// Yandex Cloud Functions handler
export async function handler(event) {
  const origin = process.env.ALLOWED_ORIGIN || '*';
  const method = event?.httpMethod || event?.requestContext?.http?.method || 'POST';

  if (method === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders(origin), body: '' };
  }
  if (method !== 'POST') {
    return { statusCode: 405, headers: corsHeaders(origin), body: JSON.stringify({ ok: false }) };
  }

  try {
    const body = typeof event?.body === 'string' ? JSON.parse(event.body) : event?.body;
    const text = formatTelegramMessage(body);
    if (!text) {
      return {
        statusCode: 400,
        headers: corsHeaders(origin),
        body: JSON.stringify({ ok: false, error: 'Missing artistName or contact' }),
      };
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!botToken || !chatId) {
      return {
        statusCode: 500,
        headers: corsHeaders(origin),
        body: JSON.stringify({ ok: false, error: 'Bot credentials not configured' }),
      };
    }

    await deliverToTelegram(botToken, chatId, text);
    return { statusCode: 200, headers: corsHeaders(origin), body: JSON.stringify({ ok: true }) };
  } catch (error) {
    return {
      statusCode: 500,
      headers: corsHeaders(origin),
      body: JSON.stringify({ ok: false, error: String(error?.message || error) }),
    };
  }
}

// Cloudflare Workers handler
export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || '*';
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ ok: false }), {
        status: 405,
        headers: corsHeaders(origin),
      });
    }

    try {
      const body = await request.json();
      const text = formatTelegramMessage(body);
      if (!text) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid brief' }), {
          status: 400,
          headers: corsHeaders(origin),
        });
      }
      await deliverToTelegram(env.TELEGRAM_BOT_TOKEN, env.TELEGRAM_CHAT_ID, text);
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: corsHeaders(origin),
      });
    } catch (error) {
      return new Response(
        JSON.stringify({ ok: false, error: String(error?.message || error) }),
        { status: 500, headers: corsHeaders(origin) }
      );
    }
  },
};
