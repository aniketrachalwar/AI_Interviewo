import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Mic,
  Square,
  Video,
  FileCheck2,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  Send,
  Volume2,
  Loader2
} from 'lucide-react';
import { SAMPLE_PROFILE } from '../../lib/mockData';
import { getAvatarUrl } from '../../lib/avatarHelper';
import { DEFAULT_INTRO_VIDEO_URL, parseVideoUrl } from '../../lib/videoHelper';
import { CoachFocusArea, CoachQuestion } from '../../types/database';
import { generateDynamicFollowUp } from '../../lib/coachService';
import { Button, Chip } from '../ui';
import { ScoreRing } from '../common/ScoreRing';
import {
  BrowserSpeechRecognition,
  ConcreteLanguageCode,
  VOICE_LANGUAGES,
  VOICE_TONES,
  VoiceLanguageCode,
  VoiceToneId,
  detectLanguageFromText,
  getSpeechRecognitionConstructor,
  speakPrompt,
  stopSpeaking,
  subscribeToVoices
} from '../../lib/speechHelper';

type ShowcaseTab = 'coach' | 'presence' | 'dossier';

interface DialogueMessage {
  id: string;
  role: 'coach' | 'candidate';
  text: string;
  observation?: string;
}

const WAVE_BARS = [
  { height: 28, delay: '0ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 42, delay: '120ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 58, delay: '240ms', tone: 'from-brand to-pillar-communication' },
  { height: 46, delay: '90ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 74, delay: '310ms', tone: 'from-brand to-amber-warm' },
  { height: 92, delay: '160ms', tone: 'from-brand to-amber-warm' },
  { height: 64, delay: '40ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 86, delay: '220ms', tone: 'from-brand to-pillar-communication' },
  { height: 54, delay: '360ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 68, delay: '140ms', tone: 'from-brand to-amber-warm' },
  { height: 48, delay: '280ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 76, delay: '80ms', tone: 'from-brand to-pillar-communication' },
  { height: 52, delay: '200ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 38, delay: '320ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 60, delay: '110ms', tone: 'from-brand to-amber-warm' },
  { height: 34, delay: '250ms', tone: 'from-brand to-pillar-professionalism' }
];

const FOCUS_PREVIEWS: Record<
  CoachFocusArea,
  {
    label: string;
    pillar: CoachQuestion['pillar'];
    prompt: string;
    clarity: string;
    pacing: string;
    composure: string;
  }
> = {
  balanced: {
    label: 'Balanced Coaching',
    pillar: 'Intelligence',
    prompt: 'Tell me about a trade-off you defended when timelines got tight.',
    clarity: 'Crisp',
    pacing: '132 wpm',
    composure: 'Steady'
  },
  confidence: {
    label: 'Confidence',
    pillar: 'Confidence',
    prompt: 'If a senior stakeholder questioned your approach, how would you respond?',
    clarity: 'Direct',
    pacing: '124 wpm',
    composure: 'Grounded'
  },
  communication: {
    label: 'Clarity',
    pillar: 'Communication',
    prompt: 'Explain the hardest system bug you solved in plain English in 45 seconds.',
    clarity: 'Structured',
    pacing: '136 wpm',
    composure: 'Calm'
  },
  decisions: {
    label: 'Judgment',
    pillar: 'Behavior',
    prompt: 'What signal told you it was time to change direction on that project?',
    clarity: 'Focused',
    pacing: '128 wpm',
    composure: 'Measured'
  }
};

export const StudioShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('coach');
  const [activeFocus, setActiveFocus] = useState<CoachFocusArea>('balanced');
  const [voiceTone, setVoiceTone] = useState<VoiceToneId>('calm-mentor');
  const [languageSetting, setLanguageSetting] = useState<VoiceLanguageCode>('auto');
  const [activeLang, setActiveLang] = useState<ConcreteLanguageCode>('en-IN');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [autoListen, setAutoListen] = useState<boolean>(true);

  const [messages, setMessages] = useState<DialogueMessage[]>([
    {
      id: 'init-1',
      role: 'coach',
      text: FOCUS_PREVIEWS.balanced.prompt
    }
  ]);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [typedReply, setTypedReply] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [totalSpokenWords, setTotalSpokenWords] = useState<number>(0);
  const [totalSpeakSeconds, setTotalSpeakSeconds] = useState<number>(0);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [assistantSource, setAssistantSource] = useState<'live-ai' | 'local-studio' | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const [presenceVideoFailed, setPresenceVideoFailed] = useState<boolean>(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const cancelSpeechRef = useRef<(() => void) | null>(null);
  const silenceTimerRef = useRef<number | null>(null);
  const manualStopRef = useRef<boolean>(false);
  const liveTranscriptRef = useRef<string>('');
  const turnStartTimeRef = useRef<number>(0);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const autoListenRef = useRef<boolean>(autoListen);
  const voiceToneRef = useRef<VoiceToneId>(voiceTone);
  const languageSettingRef = useRef<VoiceLanguageCode>(languageSetting);
  const activeLangRef = useRef<ConcreteLanguageCode>(activeLang);
  const selectedVoiceURIRef = useRef<string>(selectedVoiceURI);
  const activeFocusRef = useRef<CoachFocusArea>(activeFocus);
  const messagesRef = useRef<DialogueMessage[]>(messages);

  autoListenRef.current = autoListen;
  voiceToneRef.current = voiceTone;
  languageSettingRef.current = languageSetting;
  activeLangRef.current = activeLang;
  selectedVoiceURIRef.current = selectedVoiceURI;
  activeFocusRef.current = activeFocus;
  messagesRef.current = messages;

  const avatar = getAvatarUrl(SAMPLE_PROFILE.avatar_url, SAMPLE_PROFILE.full_name);
  const focusData = FOCUS_PREVIEWS[activeFocus];
  const isActive = isSpeaking || isListening;
  const presenceVideo = parseVideoUrl(DEFAULT_INTRO_VIDEO_URL);

  useEffect(() => {
    const unsubscribe = subscribeToVoices((voices) => {
      setAvailableVoices(voices);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, liveTranscript, isThinking]);

  useEffect(() => {
    if (!isActive || activeTab !== 'coach') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => (prev >= 60 ? 60 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isActive, activeTab]);

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const stopMicCapture = () => {
    manualStopRef.current = true;
    clearSilenceTimer();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already stopped error
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const stopCoachSpeech = () => {
    cancelSpeechRef.current?.();
    cancelSpeechRef.current = null;
    stopSpeaking();
    setIsSpeaking(false);
  };

  useEffect(() => {
    return () => {
      stopMicCapture();
      stopCoachSpeech();
    };
  }, []);

  useEffect(() => {
    if (activeTab !== 'coach') {
      stopMicCapture();
      stopCoachSpeech();
    }
  }, [activeTab]);

  const submitCandidateReply = async (rawText: string, viaVoice: boolean) => {
    const cleaned = rawText.trim();
    if (!cleaned || isThinking) return;

    stopMicCapture();
    stopCoachSpeech();
    setVoiceError(null);
    setLiveTranscript('');
    liveTranscriptRef.current = '';
    if (!viaVoice) {
      setTypedReply('');
    }

    const wordsInTurn = cleaned.split(/\s+/).filter(Boolean).length;
    const turnSeconds = viaVoice
      ? Math.max(2, Math.round((Date.now() - (turnStartTimeRef.current || Date.now())) / 1000))
      : Math.max(3, Math.round(wordsInTurn / 2.2));

    setTotalSpokenWords((prev) => prev + wordsInTurn);
    setTotalSpeakSeconds((prev) => prev + turnSeconds);

    const priorMessages = messagesRef.current;
    const latestCoachQuestion =
      [...priorMessages].reverse().find((m) => m.role === 'coach')?.text ||
      FOCUS_PREVIEWS[activeFocusRef.current].prompt;

    const userMsg: DialogueMessage = {
      id: `user-${Date.now()}`,
      role: 'candidate',
      text: cleaned
    };
    const nextHistory = [...priorMessages, userMsg];
    setMessages(nextHistory);
    setIsThinking(true);

    try {
      const currentFocusMeta = FOCUS_PREVIEWS[activeFocusRef.current];
      const detectedBeforeCall =
        languageSettingRef.current === 'auto'
          ? detectLanguageFromText(cleaned, activeLangRef.current)
          : languageSettingRef.current;

      const followUp = await generateDynamicFollowUp({
        targetRole: 'Software Engineer',
        pillar: currentFocusMeta.pillar,
        question: latestCoachQuestion,
        answer: cleaned,
        focusArea: activeFocusRef.current,
        voiceTone: voiceToneRef.current,
        preferredLanguage:
          languageSettingRef.current === 'auto'
            ? detectedBeforeCall
            : languageSettingRef.current,
        conversationHistory: priorMessages.map((m) => ({
          role: m.role === 'coach' ? 'coach' : 'candidate',
          text: m.observation ? `${m.observation} ${m.text}` : m.text
        }))
      });

      const resolvedLang = (followUp.detectedLanguage || detectedBeforeCall) as ConcreteLanguageCode;
      if (VOICE_LANGUAGES[resolvedLang]) {
        activeLangRef.current = resolvedLang;
        setActiveLang(resolvedLang);
        if (languageSettingRef.current !== 'auto' && resolvedLang !== languageSettingRef.current) {
          languageSettingRef.current = resolvedLang;
          setLanguageSetting(resolvedLang);
        }
      }

      setAssistantSource(followUp.source || 'local-studio');
      setFallbackReason(followUp.fallbackReason || null);

      const spokenReply = `${followUp.briefObservation} ${followUp.followUpQuestion}`.trim();
      const coachMsg: DialogueMessage = {
        id: `coach-${Date.now()}`,
        role: 'coach',
        observation: followUp.briefObservation,
        text: followUp.followUpQuestion
      };
      setMessages((prev) => [...prev, coachMsg]);
      setIsThinking(false);

      // Speak the follow-up message aloud in the active/detected language, then resume mic
      speakTextWithTone(spokenReply, autoListenRef.current && viaVoice, resolvedLang);
    } catch {
      setIsThinking(false);
      setVoiceError('Could not generate a follow-up right now. Please try again.');
    }
  };

  const startMicCapture = () => {
    const SpeechRec = getSpeechRecognitionConstructor();
    if (!SpeechRec) {
      setVoiceError(
        'Voice capture works in Chrome, Edge, or Safari. You can still type your reply below to hear follow-ups.'
      );
      return;
    }

    stopCoachSpeech();
    clearSilenceTimer();
    manualStopRef.current = false;
    setVoiceError(null);
    setLiveTranscript('');
    liveTranscriptRef.current = '';
    turnStartTimeRef.current = Date.now();

    try {
      const recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang =
        languageSettingRef.current === 'auto'
          ? activeLangRef.current
          : languageSettingRef.current;

      recognition.onresult = (event: any) => {
        let finalText = '';
        let interimText = '';
        for (let i = 0; i < event.results.length; i++) {
          const chunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += chunk + ' ';
          } else {
            interimText += chunk;
          }
        }
        const combined = (finalText + interimText).trim();
        liveTranscriptRef.current = combined;
        setLiveTranscript(combined);

        // Auto-submit after ~1.6s natural pause once speech is captured
        clearSilenceTimer();
        if (combined.length > 0 && autoListenRef.current) {
          silenceTimerRef.current = window.setTimeout(() => {
            const snapshot = liveTranscriptRef.current.trim();
            if (snapshot) {
              void submitCandidateReply(snapshot, true);
            }
          }, 1600);
        }
      };

      recognition.onerror = (event: any) => {
        const errType = event?.error;
        if (errType === 'not-allowed' || errType === 'service-not-allowed') {
          setVoiceError('Microphone access was blocked. Allow mic permission or type your answer below.');
        } else if (errType !== 'aborted' && errType !== 'no-speech') {
          setVoiceError('Microphone paused. Click Speak to continue or type your reply below.');
        }
        clearSilenceTimer();
        setIsListening(false);
      };

      recognition.onend = () => {
        clearSilenceTimer();
        recognitionRef.current = null;
        setIsListening(false);
        const pending = liveTranscriptRef.current.trim();
        if (!manualStopRef.current && autoListenRef.current && pending) {
          void submitCandidateReply(pending, true);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setVoiceError('Unable to access microphone. Check browser permissions or type below.');
      setIsListening(false);
    }
  };

  const speakTextWithTone = (
    text: string,
    resumeMicAfter: boolean,
    langOverride?: ConcreteLanguageCode
  ) => {
    stopMicCapture();
    stopCoachSpeech();
    setVoiceError(null);
    setIsSpeaking(true);

    const targetLang =
      langOverride ||
      (languageSettingRef.current === 'auto'
        ? activeLangRef.current
        : languageSettingRef.current);

    cancelSpeechRef.current = speakPrompt(text, {
      tone: voiceToneRef.current,
      lang: targetLang,
      voiceURI: selectedVoiceURIRef.current || undefined,
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);
        if (resumeMicAfter && getSpeechRecognitionConstructor()) {
          startMicCapture();
        }
      },
      onError: (msg) => {
        setIsSpeaking(false);
        setVoiceError(msg);
      }
    });
  };

  const handleSelectLanguage = (nextSetting: VoiceLanguageCode) => {
    setLanguageSetting(nextSetting);
    languageSettingRef.current = nextSetting;
    const concrete: ConcreteLanguageCode =
      nextSetting === 'auto' ? activeLangRef.current : nextSetting;
    if (nextSetting !== 'auto') {
      setActiveLang(nextSetting);
      activeLangRef.current = nextSetting;
    }

    const cfg = VOICE_LANGUAGES[nextSetting];
    const replyText =
      nextSetting === 'auto'
        ? cfg.switchConfirm
        : `${cfg.switchConfirm} ${cfg.openingPrompt}`;

    setMessages((prev) => [
      ...prev,
      {
        id: `lang-${Date.now()}`,
        role: 'coach',
        observation: cfg.switchConfirm,
        text: nextSetting === 'auto' ? 'Speak or type in any language anytime.' : cfg.openingPrompt
      }
    ]);
    speakTextWithTone(replyText, false, concrete);
  };

  const handleStartOrToggleVoiceSession = () => {
    if (isSpeaking) {
      stopCoachSpeech();
      return;
    }
    if (isListening) {
      const pending = liveTranscriptRef.current.trim();
      if (pending) {
        void submitCandidateReply(pending, true);
      } else {
        stopMicCapture();
      }
      return;
    }

    const latestCoachMsg =
      [...messages].reverse().find((m) => m.role === 'coach')?.text || focusData.prompt;
    speakTextWithTone(latestCoachMsg, autoListen);
  };

  const handleToggleMic = () => {
    if (isListening) {
      const pending = liveTranscriptRef.current.trim();
      if (pending) {
        void submitCandidateReply(pending, true);
      } else {
        stopMicCapture();
      }
      return;
    }
    startMicCapture();
  };

  const selectFocusPreview = (nextKey: CoachFocusArea, autoSpeak = false) => {
    stopMicCapture();
    stopCoachSpeech();
    setActiveTab('coach');
    setActiveFocus(nextKey);
    setElapsedSec(0);
    setTotalSpokenWords(0);
    setTotalSpeakSeconds(0);
    setLiveTranscript('');
    liveTranscriptRef.current = '';
    setTypedReply('');
    setVoiceError(null);
    setAssistantSource(null);
    setFallbackReason(null);
    setMessages([
      {
        id: `init-${nextKey}-${Date.now()}`,
        role: 'coach',
        text: FOCUS_PREVIEWS[nextKey].prompt
      }
    ]);
    if (autoSpeak) {
      speakTextWithTone(FOCUS_PREVIEWS[nextKey].prompt, false);
    }
  };

  const handleSelectVoiceTone = (nextTone: VoiceToneId) => {
    setVoiceTone(nextTone);
    voiceToneRef.current = nextTone;
    setVoiceError(null);
    const previewLine = `${VOICE_TONES[nextTone].label} voice ready. ${
      [...messages].reverse().find((m) => m.role === 'coach')?.text || focusData.prompt
    }`;
    speakTextWithTone(previewLine, false);
  };

  const liveWpm =
    totalSpokenWords > 0 && totalSpeakSeconds >= 2
      ? Math.round((totalSpokenWords / totalSpeakSeconds) * 60)
      : null;

  const displayClarity =
    totalSpokenWords > 0
      ? totalSpokenWords >= 22
        ? 'Structured'
        : totalSpokenWords >= 8
        ? 'Clear'
        : 'Concise'
      : focusData.clarity;
  const displayPacing = liveWpm !== null ? `${liveWpm} wpm` : focusData.pacing;
  const displayComposure =
    liveWpm !== null
      ? liveWpm >= 105 && liveWpm <= 155
        ? 'Steady'
        : liveWpm > 155
        ? 'Fast'
        : 'Measured'
      : focusData.composure;

  const formatTime = (sec: number) => `00:${sec.toString().padStart(2, '0')}`;
  const currentToneMeta = VOICE_TONES[voiceTone];

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* Interactive Atmospheric Studio Stage */}
      <div className="relative rounded-[28px] border border-border bg-white/85 shadow-soft overflow-hidden p-4 sm:p-6 lg:p-8">
        {/* Soft Animated Gradient Orbs */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-orb-slow absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[480px] sm:h-[480px] rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(58,63,209,0.28),rgba(15,118,110,0.20)_45%,rgba(242,169,59,0.22)_78%,transparent_100%)] blur-3xl opacity-80" />
          <div className="animate-orb-reverse absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(58,63,209,0.16),transparent_70%)] blur-2xl" />
          <div className="animate-orb-slow absolute -left-24 bottom-0 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(242,169,59,0.16),transparent_70%)] blur-2xl" />
        </div>

        {/* Top Bar: Mode Switcher + Status Chip */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="AI Interviewo Studio previews"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-white/90 border border-border shadow-sm backdrop-blur"
          >
            {[
              { id: 'coach' as ShowcaseTab, label: 'AI Voice Assistant', icon: Mic },
              { id: 'presence' as ShowcaseTab, label: '60s Video Presence', icon: Video },
              { id: 'dossier' as ShowcaseTab, label: 'Readiness Dossier', icon: FileCheck2 }
            ].map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-all ${
                    selected
                      ? 'bg-ink text-white shadow-sm'
                      : 'text-ink-muted hover:text-ink hover:bg-paper'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/90 border border-border text-xs font-medium text-ink shadow-sm backdrop-blur">
            <span
              className={`w-2 h-2 rounded-full ${
                isListening
                  ? 'bg-status-good animate-pulse'
                  : isSpeaking
                  ? 'bg-brand animate-pulse'
                  : 'bg-status-good'
              }`}
            />
            <span>
              {activeTab === 'coach'
                ? isListening
                  ? 'Listening to You'
                  : isSpeaking
                  ? `${currentToneMeta.label} Speaking`
                  : 'Live Voice Assistant'
                : activeTab === 'presence'
                ? 'On-Device Camera Guide'
                : 'Verified Merit Profile'}
            </span>
          </div>
        </div>

        {/* Center Floating Interactive Canvas */}
        <div className="relative z-10 py-8 sm:py-10 flex items-center justify-center min-h-[380px]">
          {activeTab === 'coach' && (
            <div className="animate-fade-up w-full max-w-xl bg-white/95 backdrop-blur border border-border rounded-card p-5 sm:p-6 shadow-popover space-y-4">
              {/* Header & Voice Tone Selector */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    {focusData.label} • {currentToneMeta.label}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">{currentToneMeta.tagline}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                  <Chip variant="indigo" size="sm">
                    {VOICE_LANGUAGES[activeLang]?.nativeLabel || 'English'}
                  </Chip>

                  {assistantSource && (
                    <span
                      title={
                        assistantSource === 'live-ai'
                          ? 'Powered by Gemini Live AI'
                          : fallbackReason === 'missing-api-key'
                          ? 'Add GEMINI_API_KEY in .env for full Gemini responses'
                          : 'Running with adaptive local studio coach'
                      }
                    >
                      <Chip
                        variant={assistantSource === 'live-ai' ? 'good' : 'amber'}
                        size="sm"
                      >
                        {assistantSource === 'live-ai' ? 'Live AI' : 'Local Coach'}
                      </Chip>
                    </span>
                  )}

                  <Chip
                    variant={isListening ? 'good' : isSpeaking || isThinking ? 'indigo' : 'neutral'}
                    size="sm"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                        isListening
                          ? 'bg-status-good animate-pulse'
                          : isSpeaking || isThinking
                          ? 'bg-brand animate-pulse'
                          : 'bg-ink-muted'
                      }`}
                    />
                    {isThinking
                      ? 'Thinking...'
                      : isListening
                      ? 'Listening Live'
                      : isSpeaking
                      ? 'Coach Speaking'
                      : 'Ready'}
                  </Chip>
                </div>
              </div>

              {/* Voice Tone, Language & System Voice Selector */}
              <div className="space-y-2.5 pb-3 border-b border-border-subtle">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted inline-flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
                    Coach Voice &amp; Language
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      aria-label="Select conversation language"
                      value={languageSetting}
                      onChange={(e) => handleSelectLanguage(e.target.value as VoiceLanguageCode)}
                      className="text-[11px] px-2.5 py-1 rounded-control border border-border bg-paper text-ink focus:outline-none focus:border-brand"
                    >
                      {(Object.keys(VOICE_LANGUAGES) as VoiceLanguageCode[]).map((code) => (
                        <option key={code} value={code}>
                          {VOICE_LANGUAGES[code].nativeLabel}
                        </option>
                      ))}
                    </select>

                    {availableVoices.length > 0 && (
                      <select
                        aria-label="Select device voice"
                        value={selectedVoiceURI}
                        onChange={(e) => setSelectedVoiceURI(e.target.value)}
                        className="max-w-[180px] text-[11px] px-2.5 py-1 rounded-control border border-border bg-paper text-ink focus:outline-none focus:border-brand"
                      >
                        <option value="">Auto Best Voice</option>
                        {availableVoices.slice(0, 16).map((v) => (
                          <option key={v.voiceURI} value={v.voiceURI}>
                            {v.name.replace(/Microsoft |Google /g, '')} ({v.lang})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(VOICE_TONES) as VoiceToneId[]).map((toneId) => {
                      const tone = VOICE_TONES[toneId];
                      const selected = voiceTone === toneId;
                      return (
                        <button
                          key={toneId}
                          type="button"
                          onClick={() => handleSelectVoiceTone(toneId)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                            selected
                              ? 'bg-ink text-white border-ink shadow-sm'
                              : 'bg-paper text-ink-muted border-border-subtle hover:text-ink hover:border-border'
                          }`}
                        >
                          {tone.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {(['auto', 'en-IN', 'hi-IN', 'mr-IN', 'te-IN'] as VoiceLanguageCode[]).map(
                      (code) => {
                        const isLangSelected = languageSetting === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => handleSelectLanguage(code)}
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${
                              isLangSelected
                                ? 'bg-brand text-white border-brand'
                                : 'bg-white text-ink-muted border-border-subtle hover:text-ink'
                            }`}
                          >
                            {code === 'auto' ? 'Auto' : VOICE_LANGUAGES[code].nativeLabel}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>

              {/* Live Follow-Up Conversation Thread */}
              <div className="max-h-52 overflow-y-auto space-y-2.5 pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'candidate' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                        msg.role === 'candidate'
                          ? 'bg-ink text-white rounded-tr-sm'
                          : 'bg-paper border border-border-subtle text-ink rounded-tl-sm'
                      }`}
                    >
                      {msg.observation && (
                        <p className="text-[11px] text-brand font-medium mb-1">
                          {msg.observation}
                        </p>
                      )}
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}

                {liveTranscript && (
                  <div className="flex justify-end">
                    <div className="max-w-[88%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-xs sm:text-sm bg-brand-light border border-brand/25 text-ink">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-brand mb-0.5">
                        Speaking live...
                      </span>
                      {liveTranscript}
                    </div>
                  </div>
                )}

                {isThinking && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl rounded-tl-sm px-3.5 py-2 text-xs bg-paper border border-border-subtle text-ink-muted inline-flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-brand" />
                      <span>Preparing follow-up in {currentToneMeta.label} tone...</span>
                    </div>
                  </div>
                )}
                <div ref={threadEndRef} />
              </div>

              {/* Animated Voice Waveform Visualizer */}
              <div
                aria-hidden="true"
                className="h-14 px-3 flex items-end justify-between gap-1.5 rounded-control bg-paper border border-border-subtle py-2.5"
              >
                {WAVE_BARS.map((bar, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: `${bar.height}%`,
                      animationDelay: bar.delay,
                      animationPlayState: isActive ? 'running' : 'paused'
                    }}
                    className={`flex-1 rounded-full bg-gradient-to-t ${bar.tone} ${
                      isActive ? 'animate-wave-bar' : 'opacity-45 transition-opacity'
                    }`}
                  />
                ))}
              </div>

              {voiceError && (
                <div
                  role="alert"
                  className="p-2.5 rounded-control bg-status-errorBg border border-status-error/30 text-status-error text-xs flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{voiceError}</span>
                </div>
              )}

              {/* Quick Text Fallback + Follow-Up Reply */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitCandidateReply(typedReply, false);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={typedReply}
                  onChange={(e) => setTypedReply(e.target.value)}
                  placeholder="Speak in English, Hindi, Marathi, Telugu or say 'speak in Hindi'..."
                  className="flex-1 min-h-[40px] px-3.5 py-2 text-xs sm:text-sm bg-paper border border-border rounded-full text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-brand focus:bg-white transition-colors"
                />
                <button
                  type="submit"
                  disabled={!typedReply.trim() || isThinking}
                  aria-label="Send reply to voice assistant"
                  className="w-10 h-10 rounded-full bg-ink text-white hover:bg-brand disabled:opacity-40 flex items-center justify-center shrink-0 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              {/* Calm Presence Readouts */}
              <div className="grid grid-cols-3 gap-3 py-2 border-y border-border-subtle">
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted">
                    Clarity
                  </p>
                  <p className="font-serif text-base sm:text-lg font-semibold text-ink mt-0.5">
                    {displayClarity}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted">
                    Pacing
                  </p>
                  <p className="font-serif text-base sm:text-lg font-semibold text-ink mt-0.5">
                    {displayPacing}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted">
                    Composure
                  </p>
                  <p className="font-serif text-base sm:text-lg font-semibold text-status-good mt-0.5">
                    {displayComposure}
                  </p>
                </div>
              </div>

              {/* Voice Assistant Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => selectFocusPreview(activeFocus, false)}
                    aria-label="Reset conversation"
                    title="Reset conversation"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-paper transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleStartOrToggleVoiceSession}
                    disabled={isThinking}
                    aria-label={isSpeaking ? 'Stop coach voice' : 'Start live voice coach'}
                    title={isSpeaking ? 'Stop coach voice' : 'Listen & converse'}
                    className="w-11 h-11 rounded-full bg-ink text-white hover:bg-brand flex items-center justify-center shadow-sm transition-colors disabled:opacity-50"
                  >
                    {isSpeaking ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleMic}
                    disabled={isThinking}
                    aria-label={isListening ? 'Send spoken answer' : 'Speak answer'}
                    className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                      isListening
                        ? 'bg-status-errorBg text-status-error border-status-error/30 hover:bg-[#FADCDC]'
                        : 'bg-brand-light text-brand border-brand/25 hover:bg-[#DFE1F9]'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>Done Speaking</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        <span>Speak Reply</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const keys = Object.keys(FOCUS_PREVIEWS) as CoachFocusArea[];
                      const nextKey = keys[(keys.indexOf(activeFocus) + 1) % keys.length];
                      selectFocusPreview(nextKey, isSpeaking);
                    }}
                    aria-label="Next coaching topic"
                    title="Next topic"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-paper transition-colors"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoListen}
                      onChange={(e) => setAutoListen(e.target.checked)}
                      className="rounded border-border text-brand focus:ring-brand"
                    />
                    Auto-mic
                  </label>

                  <div className="text-right">
                    <span className="inline-block font-mono text-xs font-medium text-ink bg-paper border border-border-subtle px-2.5 py-1 rounded-control">
                      {formatTime(elapsedSec)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'presence' && (
            <div className="animate-fade-up w-full max-w-xl bg-white/95 backdrop-blur border border-border rounded-card p-5 sm:p-6 shadow-popover space-y-4 text-center">
              <div className="relative aspect-video rounded-control bg-ink overflow-hidden flex items-center justify-center">
                {presenceVideo && !presenceVideo.isDirectVideo ? (
                  <iframe
                    src={
                      presenceVideo.type === 'youtube'
                        ? `${presenceVideo.embedUrl}&autoplay=1&mute=1&playsinline=1`
                        : presenceVideo.embedUrl
                    }
                    title="Stand Out in Your Interview Presence"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : presenceVideo && !presenceVideoFailed ? (
                  <video
                    src={`${presenceVideo.embedUrl}#t=2`}
                    controls
                    autoPlay
                    muted
                    loop
                    preload="auto"
                    playsInline
                    onError={() => setPresenceVideoFailed(true)}
                    className="w-full h-full object-cover"
                  >
                    Your browser does not support HTML5 video.
                  </video>
                ) : (
                  <div className="p-6 text-center space-y-2 text-white/90">
                    <Video className="w-8 h-8 mx-auto text-amber-warm" aria-hidden="true" />
                    <p className="text-sm font-semibold">Interview Presence Video Unavailable</p>
                    <a
                      href={DEFAULT_INTRO_VIDEO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs text-amber-warm underline"
                    >
                      Watch Interview Presence Guide
                    </a>
                  </div>
                )}
                {presenceVideo?.isDirectVideo && (
                  <span className="pointer-events-none absolute top-3 left-3 text-[11px] text-white/90 bg-ink/70 backdrop-blur px-2.5 py-1 rounded-full">
                    Interview Presence Guide
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <h3 className="font-serif text-xl font-semibold text-ink">
                  Stand Out in Your Interview Presence
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Watch practical posture, eye-level framing, and clear vocal delivery in action before recording your 60-second introduction.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'dossier' && (
            <div className="animate-fade-up w-full max-w-md bg-white/95 backdrop-blur border border-border rounded-card p-6 shadow-popover space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={avatar}
                    alt={SAMPLE_PROFILE.full_name}
                    className="w-14 h-14 rounded-full object-cover border border-border shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-semibold text-ink truncate">
                      {SAMPLE_PROFILE.full_name}
                    </h3>
                    <p className="text-xs font-mono text-brand">@{SAMPLE_PROFILE.username}</p>
                    <p className="text-xs text-ink-muted truncate">{SAMPLE_PROFILE.location}</p>
                  </div>
                </div>
                <ScoreRing score={SAMPLE_PROFILE.profile_strength_score} size="sm" />
              </div>

              <div className="p-3.5 rounded-control bg-paper border border-border-subtle space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-ink">
                  <span>Verified Readiness Proof</span>
                  <span className="text-status-good inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Merit Endorsed
                  </span>
                </div>
                <p className="text-ink-muted leading-relaxed">
                  Includes 60s intro video, documented engineering outcomes, and exportable print dossier.
                </p>
              </div>

              <Link to="/u/rohankulkarni" className="block">
                <Button variant="secondary" fullWidth size="sm">
                  Open Sample Dossier
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Bottom Floating Mode Strip */}
        <div className="relative z-10 rounded-control sm:rounded-full bg-white/90 backdrop-blur border border-border p-2 sm:px-4 sm:py-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 shadow-sm">
          <div className="flex flex-wrap items-center gap-1">
            {(Object.keys(FOCUS_PREVIEWS) as CoachFocusArea[]).map((key) => {
              const item = FOCUS_PREVIEWS[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectFocusPreview(key, false)}
                  className={`min-h-[38px] px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    activeFocus === key && activeTab === 'coach'
                      ? 'text-ink font-semibold bg-paper'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <Link to="/coach" className="inline-flex">
            <Button variant="primary" size="sm" className="w-full sm:w-auto !rounded-full">
              Full AI Coach Session
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Two-Column Soft Pastel Bento Feature Showcase */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
            Inside Every Session
          </p>
          <h2 className="font-serif text-3xl sm:text-[40px] sm:leading-[48px] font-semibold text-ink tracking-tight">
            Two quiet tools, one honest readiness signal
          </h2>
          <p className="text-base text-ink-muted leading-[26px]">
            Practice defending real decisions aloud, then turn every coaching insight into clear self-grooming habits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Bento Card: Dynamic Follow-Up Dialogue */}
          <div className="group rounded-card border border-border bg-gradient-to-br from-pillar-intelligenceBg/80 via-white to-paper p-6 sm:p-8 flex flex-col justify-between gap-8 shadow-soft transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none">
            <div className="relative rounded-control bg-white/85 backdrop-blur border border-border-subtle p-5 shadow-soft space-y-3 overflow-hidden">
              <div
                aria-hidden="true"
                className="animate-orb-slow pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-56 h-40 rounded-full bg-[radial-gradient(circle,rgba(58,63,209,0.22),rgba(242,169,59,0.16),transparent_70%)] blur-2xl"
              />
              <div className="relative flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="bg-paper border border-border-subtle rounded-2xl rounded-tl-sm px-4 py-2.5 text-xs sm:text-sm text-ink shadow-sm">
                  You mentioned rebuilding the settlement queue. Which trade-off felt hardest?
                </div>
              </div>

              <div className="relative flex items-start justify-end gap-2.5 pt-1">
                <div className="bg-ink text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-xs sm:text-sm shadow-sm max-w-[85%]">
                  Giving up quick fixes for audit logs — it took two extra days, and stopped silent drops.
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl font-semibold text-ink">
                Dynamic Follow-Up Probes
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                The coach listens to your answer and asks one thoughtful follow-up — helping you stay composed when pressed on details.
              </p>
            </div>
          </div>

          {/* Right Bento Card: Self-Grooming & Notes */}
          <div className="group rounded-card border border-border bg-gradient-to-br from-pillar-professionalismBg/80 via-paper to-amber-soft/50 p-6 sm:p-8 flex flex-col justify-between gap-8 shadow-soft transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none">
            <div className="relative rounded-control bg-white/90 backdrop-blur border border-border-subtle p-5 shadow-soft space-y-3 overflow-hidden">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-warm" aria-hidden="true" />
                  Personal Grooming Notes
                </span>
                <Chip variant="good" size="sm">
                  Actionable
                </Chip>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="p-2.5 rounded-control bg-status-goodBg/70 text-ink flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-status-good shrink-0" aria-hidden="true" />
                  <span>Clear cause-and-effect framing without rushing.</span>
                </div>
                <div className="p-2.5 rounded-control bg-paper border border-border-subtle text-ink-muted flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-warm shrink-0" />
                  <span>Pause one steady breath before answering pushback.</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl font-semibold text-ink">
                Private Grooming Checklist
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Every session ends with plain-English notes on what landed well and an interactive checklist to sharpen your delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
