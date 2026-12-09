declare global {
  interface Window {
    ym?: (
      id: number,
      action: string,
      target?: string | Record<string, unknown>,
      params?: Record<string, unknown>
    ) => void;
  }
}

export function parseMetrikaId(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d{5,12}$/.test(trimmed)) return null;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function getConfiguredMetrikaId(): number | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return parseMetrikaId(env?.VITE_YANDEX_METRIKA_ID);
}

let initializedCounterId: number | null = null;

export function initYandexMetrika(): number | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }
  const counterId = getConfiguredMetrikaId();
  if (!counterId) return null;
  if (initializedCounterId === counterId) return counterId;

  initializedCounterId = counterId;

  if (!window.ym) {
    const queue: Array<unknown[]> = [];
    const ymStub = (...args: unknown[]) => {
      queue.push(args);
    };
    (ymStub as unknown as { a?: unknown[]; l?: number }).a = queue;
    (ymStub as unknown as { a?: unknown[]; l?: number }).l = Date.now();
    window.ym = ymStub as Window['ym'];
  }

  const scriptSrc = 'https://mc.yandex.ru/metrika/tag.js';
  if (!document.querySelector(`script[src="${scriptSrc}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = scriptSrc;
    document.head.appendChild(script);
  }

  window.ym?.(counterId, 'init', {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: true,
  });

  return counterId;
}

export function trackMetrikaGoal(
  goalName: string,
  params?: Record<string, unknown>
): void {
  if (typeof window === 'undefined') return;
  const counterId = initializedCounterId ?? getConfiguredMetrikaId();
  if (!counterId || !window.ym) return;
  try {
    window.ym(counterId, 'reachGoal', goalName, params);
  } catch {
    // Analytics should never block UI interactions
  }
}
