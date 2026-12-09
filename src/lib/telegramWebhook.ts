import { BriefInput, ReleaseRoadmap } from '../utils/briefBuilder';

export interface BriefWebhookPayload {
  source: 'kravt.site';
  codeword: 'РОСТ';
  artistName: string;
  contact: string;
  stage: string;
  stageSummary: string;
  selectedServiceIds: string[];
  releaseGoal: string;
  attachedDriveFiles: Array<{ id: string; name: string; webViewLink?: string }>;
  telegramPitch: string;
  submittedAt: string;
}

export function resolveWebhookUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return null;
}

export function getTelegramWebhookUrl(): string | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return resolveWebhookUrl(env?.VITE_TELEGRAM_WEBHOOK_URL);
}

export function isTelegramWebhookConfigured(): boolean {
  return getTelegramWebhookUrl() !== null;
}

export function buildBriefWebhookPayload(
  input: BriefInput,
  roadmap: ReleaseRoadmap,
  nowIso: string = new Date().toISOString()
): BriefWebhookPayload {
  return {
    source: 'kravt.site',
    codeword: 'РОСТ',
    artistName: input.artistName.trim(),
    contact: input.contact.trim(),
    stage: input.stage,
    stageSummary: roadmap.stageSummary,
    selectedServiceIds: [...input.selectedServiceIds],
    releaseGoal: input.releaseGoal.trim(),
    attachedDriveFiles: input.attachedDriveFiles
      ? input.attachedDriveFiles.map((f) => ({
          id: f.id,
          name: f.name,
          webViewLink: f.webViewLink,
        }))
      : [],
    telegramPitch: roadmap.telegramPitch,
    submittedAt: nowIso,
  };
}

export async function sendBriefToTelegramWebhook(
  input: BriefInput,
  roadmap: ReleaseRoadmap,
  fetchImpl: typeof fetch = fetch
): Promise<{ delivered: boolean }> {
  const webhookUrl = getTelegramWebhookUrl();
  if (!webhookUrl) {
    throw new Error('Webhook Telegram-бота не настроен (VITE_TELEGRAM_WEBHOOK_URL).');
  }

  const payload = buildBriefWebhookPayload(input, roadmap);
  const controller = new AbortController();
  const timerId = globalThis.setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetchImpl(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Ошибка доставки заявки (${response.status}).`);
    }

    return { delivered: true };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Превышено время ожидания ответа от Telegram-бота.');
    }
    throw err;
  } finally {
    globalThis.clearTimeout(timerId);
  }
}
