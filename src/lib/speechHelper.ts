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

export type ConcreteLanguageCode =
  | 'en-IN'
  | 'hi-IN'
  | 'mr-IN'
  | 'te-IN'
  | 'ta-IN'
  | 'kn-IN'
  | 'bn-IN'
  | 'gu-IN';

export type VoiceLanguageCode = 'auto' | ConcreteLanguageCode;

export interface VoiceLanguageConfig {
  code: VoiceLanguageCode;
  label: string;
  nativeLabel: string;
  recognitionLang: ConcreteLanguageCode;
  switchConfirm: string;
  openingPrompt: string;
}

export const VOICE_LANGUAGES: Record<VoiceLanguageCode, VoiceLanguageConfig> = {
  auto: {
    code: 'auto',
    label: 'Auto Detect',
    nativeLabel: 'Auto (EN / हिं / मर / తె)',
    recognitionLang: 'en-IN',
    switchConfirm: 'Auto language mode active. Speak in English, Hindi, Marathi, or Telugu anytime.',
    openingPrompt: 'Tell me about a trade-off you defended when timelines got tight.'
  },
  'en-IN': {
    code: 'en-IN',
    label: 'English',
    nativeLabel: 'English',
    recognitionLang: 'en-IN',
    switchConfirm: 'Sure! Let us continue in English.',
    openingPrompt: 'Tell me about a trade-off you defended when timelines got tight.'
  },
  'hi-IN': {
    code: 'hi-IN',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    recognitionLang: 'hi-IN',
    switchConfirm: 'ज़रूर! अब हम हिन्दी में बात करते हैं।',
    openingPrompt: 'अपने किसी प्रोजेक्ट के बारे में बताइए जहाँ आपको कोई मुश्किल फैसला लेना पड़ा।'
  },
  'mr-IN': {
    code: 'mr-IN',
    label: 'Marathi',
    nativeLabel: 'मराठी',
    recognitionLang: 'mr-IN',
    switchConfirm: 'नक्कीच! आता आपण मराठीत बोलूया.',
    openingPrompt: 'तुमच्या कामातील किंवा प्रोजेक्टमधील एखाद्या महत्त्वाच्या निर्णयाबद्दल मला सांगा.'
  },
  'te-IN': {
    code: 'te-IN',
    label: 'Telugu',
    nativeLabel: 'తెలుగు',
    recognitionLang: 'te-IN',
    switchConfirm: 'ఖచ్చితంగా! ఇప్పుడు మనం తెలుగులో మాట్లాడుకుందాం.',
    openingPrompt: 'మీ ప్రాజెక్ట్‌లో మీరు తీసుకున్న ఒక ముఖ్యమైన నిర్ణయం గురించి చెప్పండి.'
  },
  'ta-IN': {
    code: 'ta-IN',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    recognitionLang: 'ta-IN',
    switchConfirm: 'நிச்சயமாக! இனி நாம் தமிழில் பேசலாம்.',
    openingPrompt: 'உங்கள் திட்டத்தில் நீங்கள் எடுத்த ஒரு முக்கியமான முடிவைப் பற்றி சொல்லுங்கள்.'
  },
  'kn-IN': {
    code: 'kn-IN',
    label: 'Kannada',
    nativeLabel: 'ಕನ್ನಡ',
    recognitionLang: 'kn-IN',
    switchConfirm: 'ಖಂಡಿತ! ಈಗ ನಾವು ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡೋಣ.',
    openingPrompt: 'ನಿಮ್ಮ ಪ್ರಾಜೆಕ್ಟ್‌ನಲ್ಲಿ ನೀವು ತೆಗೆದುಕೊಂಡ ಪ್ರಮುಖ ನಿರ್ಧಾರದ ಬಗ್ಗೆ ಹೇಳಿ.'
  },
  'bn-IN': {
    code: 'bn-IN',
    label: 'Bengali',
    nativeLabel: 'বাংলা',
    recognitionLang: 'bn-IN',
    switchConfirm: 'অবশ্যই! এখন আমরা বাংলায় কথা বলব।',
    openingPrompt: 'আপনার কোনো প্রজেক্টে নেওয়া একটি কঠিন সিদ্ধান্তের কথা বলুন।'
  },
  'gu-IN': {
    code: 'gu-IN',
    label: 'Gujarati',
    nativeLabel: 'ગુજરાતી',
    recognitionLang: 'gu-IN',
    switchConfirm: 'ચોક્કસ! હવે આપણે ગુજરાતીમાં વાત કરીએ.',
    openingPrompt: 'તમારા પ્રોજેક્ટમાં તમે લીધેલા કોઈ મહત્વના નિર્ણય વિશે જણાવો.'
  }
};

const MARATHI_DEVANAGARI_RE =
  /(मी|माझा|माझी|माझे|तुम्ही|आपण|आहे|आहेत|नाही|होतो|होते|केली|केले|सांगा|कसे|कसा|कशी|काय|मला|तुला|आमच्या|मध्ये|पण|आणि|बोलू|मराठी|ळ)/;

const ROMAN_MARATHI_WORDS = new Set([
  'majha', 'majhi', 'majhe', 'maza', 'mazi', 'ahe', 'ahet', 'aahe', 'aahet', 'kasa',
  'kashi', 'kase', 'kay', 'mala', 'tula', 'tumhi', 'apan', 'aapan', 'madhe', 'sanga',
  'bola', 'karaycha', 'zala', 'jhala', 'jhale', 'nahi', 'naahi', 'pan', 'aani', 'ani',
  'marathi', 'chhan', 'ho', 'tar', 'mhanje'
]);

const ROMAN_HINDI_WORDS = new Set([
  'mera', 'meri', 'mere', 'kya', 'kaise', 'kaisa', 'kaisi', 'hai', 'hain', 'hoon', 'hun',
  'main', 'mein', 'aap', 'tum', 'mujhe', 'batao', 'bataiye', 'bolo', 'boliye', 'samjhao',
  'kaam', 'kiya', 'karta', 'karti', 'nahi', 'nahin', 'haan', 'han', 'accha', 'achha',
  'bhai', 'yaar', 'chahiye', 'kyunki', 'lekin', 'bahut', 'theek', 'thik', 'namaste', 'hindi'
]);

const ROMAN_TELUGU_WORDS = new Set([
  'nenu', 'meeru', 'ela', 'undi', 'unnaru', 'unna', 'cheppandi', 'cheppu', 'telusu',
  'ledu', 'avunu', 'manchi', 'gurinchi', 'matladu', 'matladandi', 'telugu', 'namaskaram'
]);

export function detectExplicitLanguageCommand(text: string): ConcreteLanguageCode | null {
  const lower = text.toLowerCase();
  const hasSwitchIntent =
    /\b(speak|talk|switch|change|reply|answer|chat|converse|bol|bolo|boliye|bola|baat|sanga|matladu|matladandi|pesu|katha|translate)\b/i.test(
      lower
    ) ||
    /(बोल|बोलो|बात|मराठीत|हिंदी|हिन्दी|తెలుగు|தமிழ்|ಕನ್ನಡ|বাংলা|ગુજરાતી|english)/i.test(text);

  if (!hasSwitchIntent && text.trim().split(/\s+/).length > 4) {
    return null;
  }

  if (/\b(hindi|hinglish)\b/i.test(lower) || /(हिंदी|हिन्दी)/.test(text)) return 'hi-IN';
  if (/\bmarathi\b/i.test(lower) || /मराठी/.test(text)) return 'mr-IN';
  if (/\btelugu\b/i.test(lower) || /తెలుగు/.test(text)) return 'te-IN';
  if (/\btamil\b/i.test(lower) || /தமிழ்/.test(text)) return 'ta-IN';
  if (/\bkannada\b/i.test(lower) || /ಕನ್ನಡ/.test(text)) return 'kn-IN';
  if (/\b(bengali|bangla)\b/i.test(lower) || /বাংলা/.test(text)) return 'bn-IN';
  if (/\bgujarati\b/i.test(lower) || /ગુજરાતી/.test(text)) return 'gu-IN';
  if (/\benglish\b/i.test(lower) || /(अंग्रेजी|इंग्लिश|इंग्रजी)/.test(text)) return 'en-IN';
  return null;
}

export function isPureLanguageSwitchCommand(text: string): boolean {
  const cmd = detectExplicitLanguageCommand(text);
  if (!cmd) return false;
  return text.trim().split(/\s+/).length <= 8;
}

export function detectLanguageFromText(
  text: string,
  fallbackLang: ConcreteLanguageCode = 'en-IN'
): ConcreteLanguageCode {
  const explicit = detectExplicitLanguageCommand(text);
  if (explicit) return explicit;

  if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn-IN';
  if (/[\u0980-\u09FF]/.test(text)) return 'bn-IN';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu-IN';

  if (/[\u0900-\u097F]/.test(text)) {
    return MARATHI_DEVANAGARI_RE.test(text) ? 'mr-IN' : 'hi-IN';
  }

  const words = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  let marathiHits = 0;
  let hindiHits = 0;
  let teluguHits = 0;
  for (const w of words) {
    if (ROMAN_MARATHI_WORDS.has(w)) marathiHits += 1;
    if (ROMAN_HINDI_WORDS.has(w)) hindiHits += 1;
    if (ROMAN_TELUGU_WORDS.has(w)) teluguHits += 1;
  }

  if (marathiHits >= 2 && marathiHits >= hindiHits) return 'mr-IN';
  if (hindiHits >= 2) return 'hi-IN';
  if (teluguHits >= 2) return 'te-IN';

  // If user typed clear ASCII English (at least 2 standard words and no regional script), switch back to English when in regional mode
  if (
    words.length >= 3 &&
    fallbackLang !== 'en-IN' &&
    marathiHits === 0 &&
    hindiHits === 0 &&
    teluguHits === 0 &&
    /^[a-z0-9\s.,?!'"-]+$/i.test(text.trim())
  ) {
    return 'en-IN';
  }

  return fallbackLang;
}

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

export function getAvailableVoicesForDisplay(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  const preferredLangs = ['en', 'hi', 'mr', 'te', 'ta', 'kn', 'bn', 'gu'];
  const filtered = voices.filter((v) =>
    preferredLangs.some((prefix) => v.lang.toLowerCase().startsWith(prefix))
  );
  return filtered.length > 0 ? filtered : voices;
}

export function getAvailableEnglishVoices(): SpeechSynthesisVoice[] {
  return getAvailableVoicesForDisplay();
}

export function subscribeToVoices(onChange: (voices: SpeechSynthesisVoice[]) => void): () => void {
  if (!isSpeechSynthesisSupported()) return () => {};
  const update = () => onChange(getAvailableVoicesForDisplay());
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

function pickVoiceForLanguage(
  voices: SpeechSynthesisVoice[],
  targetLang: ConcreteLanguageCode,
  explicitVoiceURI?: string
): SpeechSynthesisVoice | undefined {
  if (explicitVoiceURI) {
    const explicit = voices.find((v) => v.voiceURI === explicitVoiceURI);
    if (explicit && explicit.lang.toLowerCase().startsWith(targetLang.split('-')[0])) {
      return explicit;
    }
    if (explicit && targetLang === 'en-IN') {
      return explicit;
    }
  }

  const base = targetLang.split('-')[0].toLowerCase();
  const exactRemote = voices.find(
    (v) => v.lang.toLowerCase() === targetLang.toLowerCase() && !v.localService
  );
  const exactAny = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
  const prefixRemote = voices.find(
    (v) => v.lang.toLowerCase().startsWith(base) && !v.localService
  );
  const prefixAny = voices.find((v) => v.lang.toLowerCase().startsWith(base));

  if (exactRemote || exactAny || prefixRemote || prefixAny) {
    return exactRemote || exactAny || prefixRemote || prefixAny;
  }

  // Marathi uses Devanagari script — if device lacks a dedicated mr-IN voice, hi-IN reads Devanagari clearly
  if (base === 'mr') {
    const hindiVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('hi') && !v.localService) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (hindiVoice) return hindiVoice;
  }

  return (
    voices.find((v) => v.lang.startsWith('en-IN') && !v.localService) ||
    voices.find((v) => v.lang.startsWith('en-IN')) ||
    voices.find((v) => v.lang.startsWith('en-') && !v.localService) ||
    voices.find((v) => v.lang.startsWith('en'))
  );
}

/**
 * Speaks text via Web SpeechSynthesis with a brief post-cancel delay, multilingual voice
 * matching, and a safety watchdog timer so Chrome never leaves the assistant stuck speaking.
 */
export function speakPrompt(
  text: string,
  options?: {
    tone?: VoiceToneId;
    lang?: ConcreteLanguageCode;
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
  const targetLang: ConcreteLanguageCode = options?.lang || 'en-IN';
  let cancelled = false;
  let finished = false;
  let watchdogId: number | null = null;

  const finishOnce = () => {
    if (finished || cancelled) return;
    finished = true;
    if (watchdogId !== null) {
      window.clearTimeout(watchdogId);
      watchdogId = null;
    }
    options?.onEnd?.();
  };

  window.speechSynthesis.cancel();

  const timerId = window.setTimeout(() => {
    if (cancelled) return;
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = targetLang;
      utterance.rate = options?.rate ?? toneConfig.rate;
      utterance.pitch = options?.pitch ?? toneConfig.pitch;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = pickVoiceForLanguage(voices, targetLang, options?.voiceURI);

      if (preferredVoice) {
        utterance.voice = preferredVoice;
        utterance.lang = preferredVoice.lang || targetLang;
      }

      utterance.onstart = () => {
        if (!cancelled) options?.onStart?.();
      };
      utterance.onend = () => {
        finishOnce();
      };
      utterance.onerror = (ev) => {
        if (cancelled) return;
        const errCode = (ev as { error?: string })?.error;
        if (errCode === 'canceled' || errCode === 'interrupted') {
          finishOnce();
          return;
        }
        if (watchdogId !== null) {
          window.clearTimeout(watchdogId);
          watchdogId = null;
        }
        finished = true;
        options?.onError?.('Could not play coach audio. Check your system sound or browser audio settings.');
      };

      // Safety watchdog in case browser speechSynthesis drops onend
      const estimatedMs = Math.max(4500, Math.min(28000, text.length * 95));
      watchdogId = window.setTimeout(() => {
        finishOnce();
      }, estimatedMs);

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
    if (watchdogId !== null) {
      window.clearTimeout(watchdogId);
    }
    stopSpeaking();
  };
}
