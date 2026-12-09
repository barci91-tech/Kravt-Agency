export interface MusicalPulsePayload {
  bpm: number;
  color: string;
  noteHz?: number;
  x?: number;
  y?: number;
  triggerRipple?: boolean;
}

const PULSE_EVENT = 'kravt:musical-pulse';

let audioCtx: AudioContext | null = null;
let audioEnabled = false;
let lastNoteAt = 0;

export function isPulseAudioEnabled(): boolean {
  return audioEnabled;
}

export function setPulseAudioEnabled(next: boolean): boolean {
  audioEnabled = next;
  if (next && typeof window !== 'undefined') {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctx && !audioCtx) {
        audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        void audioCtx.resume();
      }
      playSynthNote(146.83, 0.16);
    } catch {
      audioEnabled = false;
    }
  }
  return audioEnabled;
}

function playSynthNote(hz = 130.81, duration = 0.22) {
  if (!audioEnabled || !audioCtx) return;
  const nowMs = performance.now();
  if (nowMs - lastNoteAt < 90) return;
  lastNoteAt = nowMs;

  try {
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(hz, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Audio playback safely ignored if restricted
  }
}

export function triggerMusicalPulse(
  payload: MusicalPulsePayload,
  element?: HTMLElement | null
) {
  if (typeof window === 'undefined') return;

  let x = payload.x;
  let y = payload.y;

  if (element && (x === undefined || y === undefined)) {
    const rect = element.getBoundingClientRect();
    x = rect.left + rect.width * 0.5;
    y = rect.top + rect.height * 0.5;
  }

  window.dispatchEvent(
    new CustomEvent<MusicalPulsePayload>(PULSE_EVENT, {
      detail: {
        ...payload,
        x,
        y,
        triggerRipple: payload.triggerRipple ?? true,
      },
    })
  );

  if (payload.noteHz) {
    playSynthNote(payload.noteHz);
  }
}

export function subscribeMusicalPulse(
  handler: (payload: MusicalPulsePayload) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (event: Event) => {
    const custom = event as CustomEvent<MusicalPulsePayload>;
    if (custom.detail) {
      handler(custom.detail);
    }
  };
  window.addEventListener(PULSE_EVENT, listener);
  return () => window.removeEventListener(PULSE_EVENT, listener);
}
