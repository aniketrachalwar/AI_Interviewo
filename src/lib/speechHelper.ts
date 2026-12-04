export interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export type VoiceToneId =
  | 'calm-mentor'
  | 'executive-challenger'
  | 'warm-encourager'
  | 'crisp-interviewer';

export interface VoiceToneConfig {
  id: VoiceToneId;
  label: string;
  tagline: string;
  rate: number;
  pitch: number;
  styleInstruction: string;
}

export const VOICE_TONES: Record<VoiceToneId, VoiceToneConfig> = {
  'calm-mentor': {
    id: 'calm-mentor',
    label: 'Calm Mentor',
    tagline: 'Steady, thoughtful, reflective',
    rate: 0.94,
    pitch: 1.0,
    styleInstruction:
      'Speak like a calm, experienced mentor: measured, observant, never rushed, asking reflective trade-off questions.'
  },
  'executive-challenger': {
    id: 'executive-challenger',
    label: 'Executive Challenger',
    tagline: 'Direct, crisp, high-bar pushback',
    rate: 1.07,
    pitch: 0.91,
    styleInstruction:
      'Speak like a sharp VP/CTO: concise, direct, skeptical of vague claims, pushing for concrete numbers, trade-offs, and ownership.'
  },
  'warm-encourager': {
    id: 'warm-encourager',
    label: 'Warm Encourager',
    tagline: 'Supportive, upbeat, confidence-building',
    rate: 0.93,
    pitch: 1.08,
    styleInstruction:
      'Speak like an encouraging career coach: highlight one genuine strength in what they said, then gently prompt them to expand with a real example.'
  },
  'crisp-interviewer': {
    id: 'crisp-interviewer',
    label: 'Crisp Interviewer',
    tagline: 'Neutral, structured hiring panel',
    rate: 1.0,
    pitch: 0.97,
    styleInstruction:
      'Speak like a structured hiring-panel interviewer: polite, neutral, focused on constraints, alternatives considered, and measurable outcomes.'
  }
};

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getSpeechRecognitionConstructor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
}

export function getAvailableEnglishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  return english.length > 0 ? english : voices;
}

export function subscribeToVoices(onChange: (voices: SpeechSynthesisVoice[]) => void): () => void {
  if (!isSpeechSynthesisSupported()) return () => {};
  const update = () => onChange(getAvailableEnglishVoices());
  update();
  window.speechSynthesis.addEventListener?.('voiceschanged', update);
  return () => {
    window.speechSynthesis.removeEventListener?.('voiceschanged', update);
  };
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Speaks text via Web SpeechSynthesis with a brief post-cancel delay and resume()
 * to avoid Chromium's synchronous cancel-then-speak drop bug.
 */
export function speakPrompt(
  text: string,
  options?: {
    tone?: VoiceToneId;
    voiceURI?: string;
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (message: string) => void;
  }
): () => void {
  if (!isSpeechSynthesisSupported()) {
    options?.onError?.('Voice playback is not supported in this browser.');
    return () => {};
  }

  const toneConfig = options?.tone ? VOICE_TONES[options.tone] : VOICE_TONES['calm-mentor'];
  let cancelled = false;
  window.speechSynthesis.cancel();

  const timerId = window.setTimeout(() => {
    if (cancelled) return;
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = options?.rate ?? toneConfig.rate;
      utterance.pitch = options?.pitch ?? toneConfig.pitch;

      const voices = window.speechSynthesis.getVoices();
      const explicitVoice = options?.voiceURI
        ? voices.find((v) => v.voiceURI === options.voiceURI)
        : undefined;

      const preferredVoice =
        explicitVoice ||
        voices.find((v) => v.lang.startsWith('en-IN') && !v.localService) ||
        voices.find((v) => v.lang.startsWith('en-IN')) ||
        voices.find((v) => v.lang.startsWith('en-') && !v.localService) ||
        voices.find((v) => v.lang.startsWith('en'));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        if (!cancelled) options?.onStart?.();
      };
      utterance.onend = () => {
        if (!cancelled) options?.onEnd?.();
      };
      utterance.onerror = (ev) => {
        if (cancelled) return;
        const errCode = (ev as { error?: string })?.error;
        if (errCode === 'canceled' || errCode === 'interrupted') {
          options?.onEnd?.();
          return;
        }
        options?.onError?.('Could not play coach audio. Check your system sound or browser audio settings.');
      };

      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    } catch {
      if (!cancelled) {
        options?.onError?.('Voice playback could not start in this browser.');
      }
    }
  }, 60);

  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
    stopSpeaking();
  };
}
