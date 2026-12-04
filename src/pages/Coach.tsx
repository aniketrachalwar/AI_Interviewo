import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Upload,
  FileText,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Loader2,
  MessageSquare,
  ChevronDown,
  Video
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  CoachEvaluation,
  CoachFocusArea,
  CoachQuestion,
  FollowUpResponse,
  InterviewSession,
  TranscriptItem
} from '../types/database';
import {
  evaluateCoachingSession,
  generateCoachingQuestions,
  generateDynamicFollowUp,
  getUserCoachingSessions
} from '../lib/coachService';
import { CameraPresenceMirror } from '../components/coach/CameraPresenceMirror';
import { ReadinessReport } from '../components/coach/ReadinessReport';
import { SAMPLE_PROFILE } from '../lib/mockData';
import { Card, Button, Input, Select, Textarea, Chip, EmptyState } from '../components/ui';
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
  stopSpeaking
} from '../lib/speechHelper';

type Stage = 'setup' | 'interview' | 'evaluating' | 'report';

const FOCUS_OPTIONS: Array<{ id: CoachFocusArea; title: string; desc: string }> = [
  {
    id: 'balanced',
    title: 'Balanced 5-Pillar Coaching',
    desc: 'Evaluates intelligence, poise, clarity, confidence & behavior evenly.'
  },
  {
    id: 'confidence',
    title: 'Confidence & Self-Advocacy',
    desc: 'Practice standing your ground calmly under skepticism or pushback.'
  },
  {
    id: 'communication',
    title: 'Communication & Clarity',
    desc: 'Eliminate rambling and explain complex ideas in plain language.'
  },
  {
    id: 'decisions',
    title: 'Decision-Making & Judgment',
    desc: 'Articulate trade-offs, ownership, and structured reasoning.'
  }
];

function getPillarChipVariant(pillar: string): 'indigo' | 'amber' | 'good' | 'neutral' {
  const normalized = pillar.toLowerCase();
  if (normalized.includes('communication')) return 'amber';
  if (normalized.includes('behavior')) return 'good';
  return 'indigo';
}

export const Coach: React.FC = () => {
  const { profile, syncProfileMetrics } = useAuth();
  const activeProfile = profile || SAMPLE_PROFILE;

  const [stage, setStage] = useState<Stage>('setup');
  const [targetRole, setTargetRole] = useState(
    activeProfile.headline?.split('•')[0]?.trim() || 'Software Engineer'
  );
  const [experienceLevel, setExperienceLevel] = useState('Early Career (1–3 yrs)');
  const [focusArea, setFocusArea] = useState<CoachFocusArea>('balanced');

  // Optional client-side PDF resume context
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [resumeText, setResumeText] = useState<string>('');
  const [parsingPdf, setParsingPdf] = useState(false);

  // Coaching session state
  const [questions, setQuestions] = useState<CoachQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [inputMode, setInputMode] = useState<'voice' | 'text'>('text');
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());

  // Dynamic follow-up probing state
  const [enableFollowUp, setEnableFollowUp] = useState(true);
  const [activeFollowUp, setActiveFollowUp] = useState<FollowUpResponse | null>(null);
  const [primaryAnswerDraft, setPrimaryAnswerDraft] = useState<string>('');
  const [loadingFollowUp, setLoadingFollowUp] = useState(false);

  // Voice capabilities
  const [isListening, setIsListening] = useState(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [voiceTone, setVoiceTone] = useState<VoiceToneId>('calm-mentor');
  const [languageSetting, setLanguageSetting] = useState<VoiceLanguageCode>('auto');
  const [activeLang, setActiveLang] = useState<ConcreteLanguageCode>('en-IN');
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const cancelSpeechRef = useRef<(() => void) | null>(null);

  // Results & history
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<CoachEvaluation | null>(null);
  const [updatedTotalScore, setUpdatedTotalScore] = useState<number>(
    activeProfile.profile_strength_score || 0
  );
  const [pastSessions, setPastSessions] = useState<InterviewSession[]>([]);

  const creditsRemaining = activeProfile.credits_remaining ?? 2;

  useEffect(() => {
    if (activeProfile?.id) {
      getUserCoachingSessions(activeProfile.id).then(setPastSessions);
    }
  }, [activeProfile?.id]);

  // Cleanup speech recognition & synthesis on unmount
  useEffect(() => {
    return () => {
      stopListening();
      cancelSpeechRef.current?.();
      stopSpeaking();
    };
  }, []);

  const speakQuestion = (
    text: string,
    toneOverride?: VoiceToneId,
    langOverride?: ConcreteLanguageCode
  ) => {
    if (!voiceOutputEnabled) return;
    cancelSpeechRef.current?.();
    const resolvedLang =
      langOverride || (languageSetting === 'auto' ? activeLang : languageSetting);
    cancelSpeechRef.current = speakPrompt(text, {
      tone: toneOverride ?? voiceTone,
      lang: resolvedLang
    });
  };

  const stopListening = () => {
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

  const toggleListening = () => {
    if (isListening) {
      stopListening();
      return;
    }

    const SpeechRec = getSpeechRecognitionConstructor();

    if (!SpeechRec) {
      setError('Voice dictation is not supported in this browser. Please type your response below.');
      return;
    }

    setError(null);
    const recognition: BrowserSpeechRecognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = languageSetting === 'auto' ? activeLang : languageSetting;

    const baseText = currentAnswer.trim() ? currentAnswer.trim() + ' ' : '';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += piece + ' ';
        } else {
          interimTranscript += piece;
        }
      }
      setCurrentAnswer((baseText + finalTranscript + interimTranscript).trimStart());
      setInputMode('voice');
    };

    recognition.onerror = (event: any) => {
      const errType = event?.error;
      if (errType === 'not-allowed' || errType === 'service-not-allowed') {
        setError('Microphone permission was blocked. Allow microphone access or type your response below.');
      } else if (errType === 'no-speech') {
        setError('No speech detected. Click Answer by Voice again or type your response below.');
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setParsingPdf(true);
    try {
      const { extractTextFromPDF } = await import('../lib/resumeParser');
      const parsed = await extractTextFromPDF(file);
      setResumeText(parsed.text);
      setResumeFileName(`${parsed.fileName} (${parsed.pageCount} page${parsed.pageCount > 1 ? 's' : ''})`);
    } catch (err: any) {
      setError(err.message || 'Could not parse PDF file.');
      setResumeFileName(null);
      setResumeText('');
    } finally {
      setParsingPdf(false);
    }
  };

  const handleStartSession = async () => {
    if (!targetRole.trim()) {
      setError('Please enter the target role you are preparing for.');
      return;
    }

    if (creditsRemaining <= 0) {
      setError('You have used all free coaching credits. Additional coaching sessions are currently unavailable.');
      return;
    }

    setError(null);
    setLoadingQuestions(true);
    try {
      const res = await generateCoachingQuestions({
        targetRole,
        experienceLevel,
        focusArea,
        resumeText,
        skills: activeProfile.skills
      });

      setQuestions(res.questions);
      setCurrentIndex(0);
      setCurrentAnswer('');
      setActiveFollowUp(null);
      setPrimaryAnswerDraft('');
      setTranscript([]);
      setInputMode('text');
      setQuestionStartTime(Date.now());
      setStage('interview');
      if (res.questions[0]) {
        speakQuestion(res.questions[0].question);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to prepare coaching session.');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const commitQuestionAndAdvance = async (
    mainAnswer: string,
    followUpQ?: string,
    followUpA?: string
  ) => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    const elapsedSeconds = Math.max(1, Math.round((Date.now() - questionStartTime) / 1000));

    const updatedTranscript: TranscriptItem[] = [
      ...transcript,
      {
        questionId: currentQ.id,
        pillar: currentQ.pillar,
        question: currentQ.question,
        answer: mainAnswer.trim(),
        followUpQuestion: followUpQ,
        followUpAnswer: followUpA?.trim(),
        durationSeconds: elapsedSeconds,
        inputMode
      }
    ];
    setTranscript(updatedTranscript);
    setActiveFollowUp(null);
    setPrimaryAnswerDraft('');

    if (currentIndex < questions.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setCurrentAnswer('');
      setInputMode('text');
      setQuestionStartTime(Date.now());
      speakQuestion(questions[nextIdx].question);
      return;
    }

    // Final question completed — evaluate session
    setStage('evaluating');
    try {
      const result = await evaluateCoachingSession({
        profile: activeProfile,
        targetRole,
        focusArea,
        transcript: updatedTranscript
      });

      setEvaluation(result.evaluation);
      setUpdatedTotalScore(result.updatedTotalScore);
      syncProfileMetrics({
        credits_remaining: result.updatedCredits,
        profile_strength_score: result.updatedTotalScore
      });
      setPastSessions((prev) => [result.session, ...prev]);
      setStage('report');
    } catch (err: any) {
      setError(err.message || 'Evaluation failed.');
      setStage('interview');
    }
  };

  const handleNextOrFinish = async () => {
    stopListening();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    if (!currentAnswer.trim() || currentAnswer.trim().length < 8) {
      setError('Please share a brief response in your own words before continuing.');
      return;
    }

    setError(null);

    // Phase A: Answering the primary question -> trigger dynamic follow-up probe
    if (enableFollowUp && !activeFollowUp) {
      const mainText = currentAnswer.trim();
      setPrimaryAnswerDraft(mainText);
      setLoadingFollowUp(true);
      try {
        const recentHistory = transcript.flatMap((item) => {
          const turns: Array<{ role: 'coach' | 'candidate'; text: string }> = [
            { role: 'coach', text: item.question },
            { role: 'candidate', text: item.answer }
          ];
          if (item.followUpQuestion && item.followUpAnswer) {
            turns.push({ role: 'coach', text: item.followUpQuestion });
            turns.push({ role: 'candidate', text: item.followUpAnswer });
          }
          return turns;
        });

        const detectedLang =
          languageSetting === 'auto'
            ? detectLanguageFromText(mainText, activeLang)
            : languageSetting;

        const probe = await generateDynamicFollowUp({
          targetRole,
          pillar: currentQ.pillar,
          question: currentQ.question,
          answer: mainText,
          focusArea,
          voiceTone,
          preferredLanguage: detectedLang,
          conversationHistory: recentHistory
        });

        const resolvedLang = (probe.detectedLanguage || detectedLang) as ConcreteLanguageCode;
        if (VOICE_LANGUAGES[resolvedLang]) {
          setActiveLang(resolvedLang);
          if (languageSetting !== 'auto' && resolvedLang !== languageSetting) {
            setLanguageSetting(resolvedLang);
          }
        }

        setActiveFollowUp(probe);
        setCurrentAnswer('');
        speakQuestion(`${probe.briefObservation} ${probe.followUpQuestion}`, undefined, resolvedLang);
      } catch {
        // If follow-up generation fails, advance seamlessly
        await commitQuestionAndAdvance(mainText);
      } finally {
        setLoadingFollowUp(false);
      }
      return;
    }

    // Phase B: Completing either the follow-up response or non-probed question
    if (activeFollowUp) {
      await commitQuestionAndAdvance(
        primaryAnswerDraft,
        activeFollowUp.followUpQuestion,
        currentAnswer.trim()
      );
    } else {
      await commitQuestionAndAdvance(currentAnswer.trim());
    }
  };

  const handleSkipFollowUp = async () => {
    stopListening();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (!activeFollowUp) return;
    await commitQuestionAndAdvance(primaryAnswerDraft, activeFollowUp.followUpQuestion, '');
  };

  const handleReset = () => {
    stopListening();
    setStage('setup');
    setEvaluation(null);
    setQuestions([]);
    setActiveFollowUp(null);
    setPrimaryAnswerDraft('');
    setTranscript([]);
    setCurrentAnswer('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-paper py-8 sm:py-12">
      <div className="max-w-caliber mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Studio Banner (collapsed visually during live session focus mode except credits) */}
        {stage !== 'interview' ? (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-border">
            <div>
              <p className="text-label uppercase tracking-widest font-semibold text-brand mb-2">
                AI Career &amp; Presence Coach
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
                Authentic Career &amp; Presence Coach
              </h1>
              <p className="text-sm sm:text-base text-ink-muted mt-1.5 max-w-2xl">
                Sharpen your intelligence, poise, communication, confidence, and behavior — in your own voice.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Chip variant={creditsRemaining > 0 ? 'indigo' : 'error'} size="md">
                <ShieldCheck className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Coaching Credits: <strong className="ml-1 font-semibold">{creditsRemaining}</strong>
              </Chip>
            </div>
          </div>
        ) : (
          /* Distraction-Free Header During Live Session */
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
            <div className="flex items-center gap-3">
              <span className="font-serif text-xl font-semibold text-ink">Coaching Studio</span>
              <span className="text-xs text-ink-muted hidden sm:inline">• {targetRole}</span>
            </div>
            <Chip variant={creditsRemaining > 0 ? 'indigo' : 'error'} size="sm">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
              Credits: <strong className="ml-1">{creditsRemaining}</strong>
            </Chip>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3.5 bg-status-errorBg border border-status-error/25 text-status-error text-sm rounded-control flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* STAGE 1: SETUP */}
        {stage === 'setup' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <Card padding="lg" className="lg:col-span-8 space-y-6">
              <div className="pb-4 border-b border-border-subtle">
                <h2 className="text-xl font-semibold text-ink">Configure Your Coaching Session</h2>
                <p className="text-sm text-ink-muted mt-1">
                  Tailor the five questions to your target role and current career stage.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Target Role *"
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Backend Engineer, Product Analyst, Management Trainee"
                />

                <Select
                  label="Career Stage"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                >
                  <option value="Campus / Fresher">Campus Graduate / Fresher</option>
                  <option value="Early Career (1–3 yrs)">Early Career (1–3 years)</option>
                  <option value="Mid-Senior (3–7 yrs)">Mid-Senior (3–7 years)</option>
                  <option value="Lead / Management">Lead / People Manager</option>
                </Select>
              </div>

              {/* Focus Area Selectable Cards */}
              <div className="space-y-2.5">
                <p className="block text-sm font-medium text-ink">Self-Grooming Focus</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FOCUS_OPTIONS.map((opt) => {
                    const selected = focusArea === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setFocusArea(opt.id)}
                        className={`min-h-[76px] text-left p-4 rounded-control border transition-colors flex items-start justify-between gap-3 ${
                          selected
                            ? 'border-brand bg-brand-light/70'
                            : 'border-border bg-white hover:bg-paper'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-ink">{opt.title}</p>
                          <p className="text-xs text-ink-muted mt-1 leading-relaxed">{opt.desc}</p>
                        </div>
                        {selected && (
                          <CheckCircle2 className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Voice Tone & Language Selection */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="block text-sm font-medium text-ink">Coach Voice &amp; Follow-Up Tone</p>
                  <select
                    aria-label="Coaching language"
                    value={languageSetting}
                    onChange={(e) => {
                      const next = e.target.value as VoiceLanguageCode;
                      setLanguageSetting(next);
                      if (next !== 'auto') {
                        setActiveLang(next);
                        speakQuestion(VOICE_LANGUAGES[next].switchConfirm, undefined, next);
                      }
                    }}
                    className="text-xs px-3 py-1.5 rounded-control border border-border bg-paper text-ink focus:outline-none focus:border-brand"
                  >
                    {(Object.keys(VOICE_LANGUAGES) as VoiceLanguageCode[]).map((code) => (
                      <option key={code} value={code}>
                        {VOICE_LANGUAGES[code].nativeLabel}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(Object.keys(VOICE_TONES) as VoiceToneId[]).map((toneId) => {
                    const tone = VOICE_TONES[toneId];
                    const selected = voiceTone === toneId;
                    return (
                      <button
                        key={toneId}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setVoiceTone(toneId);
                          speakQuestion(`${tone.label} voice ready.`, toneId);
                        }}
                        className={`text-left p-3 rounded-control border transition-colors ${
                          selected
                            ? 'border-brand bg-brand-light/70'
                            : 'border-border bg-white hover:bg-paper'
                        }`}
                      >
                        <p className="text-xs font-semibold text-ink">{tone.label}</p>
                        <p className="text-[11px] text-ink-muted mt-0.5 leading-snug">{tone.tagline}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Client-Side PDF Resume Upload */}
              <div className="p-4 sm:p-5 bg-paper border border-border rounded-control space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink flex items-center gap-2">
                      <FileText className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                      Optional: Personalize with Your Resume PDF
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Read privately inside your browser to tailor questions to your actual projects.
                    </p>
                  </div>

                  <label className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-semibold bg-white border border-border hover:border-brand text-ink rounded-control transition-colors shrink-0">
                    <Upload className="w-4 h-4 text-brand" aria-hidden="true" />
                    <span>{parsingPdf ? 'Reading PDF...' : 'Upload PDF'}</span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handleResumeUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                {resumeFileName && (
                  <div className="flex items-center gap-2 text-xs text-status-good font-medium pt-1">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Loaded: {resumeFileName}</span>
                  </div>
                )}
              </div>

              {/* Conversational Dynamic Follow-up Probing Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white border border-border rounded-control">
                <div>
                  <p className="text-sm font-semibold text-ink flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                    Dynamic Follow-Up Probing
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                    The AI Coach listens to your answer and asks 1 sharp follow-up question — testing real thinking under pressure.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3 py-1.5 rounded-control border border-border bg-paper cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={enableFollowUp}
                    onChange={(e) => setEnableFollowUp(e.target.checked)}
                    className="rounded text-brand focus:ring-brand border-border-dark w-4 h-4"
                  />
                  <span className="text-sm font-semibold text-ink">
                    {enableFollowUp ? 'Enabled' : 'Off'}
                  </span>
                </label>
              </div>

              {/* Zero-credit warning & Start CTA */}
              {creditsRemaining <= 0 && (
                <div
                  role="status"
                  className="p-3.5 rounded-control bg-status-errorBg border border-status-error/25 text-status-error text-sm flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    You have 0 coaching credits remaining, so starting a new session is locked for now.
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-ink-muted">
                  Uses 1 coaching credit upon completion ({creditsRemaining} remaining).
                </p>

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={handleStartSession}
                  disabled={loadingQuestions || creditsRemaining <= 0}
                >
                  {loadingQuestions ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      Preparing Session...
                    </>
                  ) : (
                    <>
                      <span>Begin 5-Question Session</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </Button>
              </div>
            </Card>

            {/* Right Sidebar: Why This Works & Recent Sessions */}
            <aside className="lg:col-span-4 space-y-5">
              <Card padding="md" tone="paper" className="space-y-3.5 border-border">
                <h3 className="text-label uppercase tracking-wider font-semibold text-ink-muted pb-2 border-b border-border-subtle">
                  What Makes This Different
                </h3>
                <ul className="space-y-3 text-sm text-ink-muted leading-relaxed">
                  <li>
                    <strong className="text-ink">No puppet answers:</strong> We never tell you to memorize generic scripts. You practice expressing your genuine judgment clearly.
                  </li>
                  <li>
                    <strong className="text-ink">Voice + Posture:</strong> Speak aloud naturally using your microphone and check your posture in the local camera mirror.
                  </li>
                  <li>
                    <strong className="text-ink">Updates Your Dossier:</strong> Your 5-pillar score (up to 45 pts) updates your Readiness Dossier automatically.
                  </li>
                </ul>
              </Card>

              <Card padding="md" className="space-y-3.5">
                <h3 className="text-label uppercase tracking-wider font-semibold text-ink-muted pb-2 border-b border-border-subtle flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand" aria-hidden="true" />
                  Recent Sessions
                </h3>
                {pastSessions.length === 0 ? (
                  <EmptyState
                    title="No sessions yet"
                    description="Start your first 5-question session to benchmark your 5 pillars."
                  />
                ) : (
                  <div className="space-y-2.5">
                    {pastSessions.slice(0, 4).map((sess) => (
                      <div
                        key={sess.id}
                        className="p-3.5 bg-paper border border-border-subtle rounded-control"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-ink truncate">
                            {sess.target_role}
                          </span>
                          <span className="font-serif text-base font-semibold text-brand shrink-0">
                            {sess.overall_score}/45
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted mt-1 capitalize">
                          {new Date(sess.created_at).toLocaleDateString()} • {sess.focus_area}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </aside>
          </div>
        )}

        {/* STAGE 2: ACTIVE INTERVIEW / COACHING ROOM (Distraction-Free Focus Layout) */}
        {stage === 'interview' && questions[currentIndex] && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <Card padding="lg" className="lg:col-span-7 space-y-6">
              {/* Progress Steps & Pillar Badge */}
              <div className="space-y-3 pb-4 border-b border-border-subtle">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Chip variant={getPillarChipVariant(questions[currentIndex].pillar)} size="sm">
                      Pillar: {questions[currentIndex].pillar}
                    </Chip>
                    <span className="text-sm font-medium text-ink-muted">
                      Question {currentIndex + 1} of {questions.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Active voice language"
                      value={languageSetting}
                      onChange={(e) => {
                        const next = e.target.value as VoiceLanguageCode;
                        setLanguageSetting(next);
                        if (next !== 'auto') setActiveLang(next);
                      }}
                      className="min-h-[44px] text-xs px-2.5 rounded-control border border-border bg-paper text-ink focus:outline-none focus:border-brand"
                    >
                      {(Object.keys(VOICE_LANGUAGES) as VoiceLanguageCode[]).map((code) => (
                        <option key={code} value={code}>
                          {VOICE_LANGUAGES[code].nativeLabel}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        const next = !voiceOutputEnabled;
                        setVoiceOutputEnabled(next);
                        if (!next && 'speechSynthesis' in window) {
                          window.speechSynthesis.cancel();
                        } else if (next) {
                          speakQuestion(questions[currentIndex].question);
                        }
                      }}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 rounded-control border border-border text-ink-muted hover:text-brand hover:border-brand transition-colors text-xs font-medium"
                      title={voiceOutputEnabled ? 'Mute question voice' : 'Read question aloud'}
                      aria-label={voiceOutputEnabled ? 'Mute question voice' : 'Read question aloud'}
                    >
                      {voiceOutputEnabled ? (
                        <>
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                          <span className="hidden sm:inline">Voice On</span>
                        </>
                      ) : (
                        <>
                          <VolumeX className="w-4 h-4" aria-hidden="true" />
                          <span className="hidden sm:inline">Muted</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Progress Step Pills */}
                <div className="grid grid-cols-5 gap-2" aria-label="Session progress">
                  {questions.map((q, idx) => {
                    const isCompleted = idx < currentIndex;
                    const isCurrent = idx === currentIndex;
                    return (
                      <div
                        key={q.id || idx}
                        className={`h-2 rounded-full transition-colors duration-200 ${
                          isCompleted
                            ? 'bg-status-good'
                            : isCurrent
                            ? 'bg-brand'
                            : 'bg-border-subtle'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Question Prompt or Dynamic Follow-Up Card */}
              {activeFollowUp ? (
                <div className="space-y-4 transition-all duration-200 motion-reduce:transition-none">
                  <div className="p-3.5 bg-paper border border-border-subtle rounded-control space-y-1">
                    <p className="text-label uppercase tracking-wider font-semibold text-ink-muted">
                      Your Initial Answer
                    </p>
                    <p className="text-sm text-ink-muted line-clamp-2 italic">
                      &ldquo;{primaryAnswerDraft}&rdquo;
                    </p>
                  </div>

                  <div className="p-5 bg-brand-light/70 border border-brand/30 rounded-card space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Chip variant="indigo" size="sm">
                        <MessageSquare className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                        Dynamic Follow-Up Probe
                      </Chip>
                      {activeFollowUp.source && (
                        <Chip
                          variant={activeFollowUp.source === 'live-ai' ? 'good' : 'amber'}
                          size="sm"
                        >
                          {activeFollowUp.source === 'live-ai' ? 'Live AI' : 'Local Coach'}
                        </Chip>
                      )}
                    </div>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {activeFollowUp.briefObservation}
                    </p>
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-ink leading-snug">
                      {activeFollowUp.followUpQuestion}
                    </h2>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-ink leading-snug">
                    {questions[currentIndex].question}
                  </h2>
                  <div className="p-4 bg-paper border border-border-subtle rounded-control text-sm text-ink-muted">
                    <strong className="text-ink">Presence Cue:</strong> {questions[currentIndex].coachTip}
                  </div>
                </div>
              )}

              {/* Answer Input + Voice Dictation */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="coach-answer-box" className="text-sm font-medium text-ink">
                    {activeFollowUp
                      ? 'Your Follow-Up Response (clarify in your own voice)'
                      : 'Your Response (speak naturally or type)'}
                  </label>

                  <Button
                    type="button"
                    size="sm"
                    variant={isListening ? 'danger' : 'outline'}
                    onClick={toggleListening}
                    className={isListening ? 'animate-pulse motion-reduce:animate-none' : ''}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-4 h-4" aria-hidden="true" />
                        Stop Microphone
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" aria-hidden="true" />
                        Answer by Voice
                      </>
                    )}
                  </Button>
                </div>

                {isListening && (
                  <div
                    aria-live="polite"
                    className="px-4 py-2.5 rounded-control bg-brand-light/70 border border-brand/25 flex items-center justify-between gap-3 animate-fade-up"
                  >
                    <span className="text-xs font-semibold text-brand flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-status-error animate-pulse motion-reduce:animate-none" />
                      Listening in your own voice...
                    </span>
                    <div aria-hidden="true" className="h-5 flex items-end gap-1">
                      {[45, 85, 65, 95, 55, 80, 50, 70].map((h, i) => (
                        <span
                          key={i}
                          style={{ height: `${h}%`, animationDelay: `${i * 110}ms` }}
                          className="w-1 rounded-full bg-gradient-to-t from-brand to-pillar-professionalism animate-wave-bar"
                        />
                      ))}
                    </div>
                  </div>
                )}

                <Textarea
                  id="coach-answer-box"
                  rows={5}
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  disabled={loadingFollowUp}
                  placeholder={
                    activeFollowUp
                      ? 'Respond calmly to the follow-up probe in your own words...'
                      : 'Speak using the microphone above or type your authentic response here. Focus on clarity, real context, and your own reasoning...'
                  }
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-ink-muted">
                    {currentAnswer.trim()
                      ? `${currentAnswer.trim().split(/\s+/).length} words`
                      : 'Aim for 3–5 clear sentences'}
                  </span>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {activeFollowUp && (
                      <Button type="button" variant="outline" onClick={handleSkipFollowUp}>
                        Skip Probe
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="primary"
                      onClick={handleNextOrFinish}
                      disabled={loadingFollowUp}
                    >
                      {loadingFollowUp ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          Reviewing Answer...
                        </>
                      ) : (
                        <>
                          <span>
                            {enableFollowUp && !activeFollowUp
                              ? 'Submit & Face Follow-Up'
                              : currentIndex < questions.length - 1
                              ? 'Next Question'
                              : 'Complete & Evaluate'}
                          </span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* Right Column: CameraPresenceMirror (Desktop visible, Mobile collapsible panel) */}
            <div className="lg:col-span-5">
              <div className="hidden lg:block">
                <CameraPresenceMirror />
              </div>

              <details className="lg:hidden group bg-white border border-border rounded-card shadow-soft overflow-hidden">
                <summary className="list-none cursor-pointer min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-sm font-semibold text-ink select-none">
                  <span className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-brand" aria-hidden="true" />
                    Presence &amp; Posture Mirror (Optional)
                  </span>
                  <ChevronDown
                    className="w-4 h-4 text-ink-muted transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="border-t border-border-subtle">
                  <CameraPresenceMirror />
                </div>
              </details>
            </div>
          </div>
        )}

        {/* STAGE 3: EVALUATING */}
        {stage === 'evaluating' && (
          <Card padding="lg" className="relative overflow-hidden py-16 px-6 text-center space-y-4">
            <div
              aria-hidden="true"
              className="animate-orb-slow pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(58,63,209,0.20),rgba(15,118,110,0.14)_55%,transparent_75%)] blur-2xl"
            />
            <div className="relative w-14 h-14 rounded-full bg-white border border-border shadow-soft text-brand flex items-center justify-center mx-auto">
              <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
            </div>
            <h2 className="relative font-serif text-2xl font-semibold text-ink">
              Evaluating Your 5 Pillars of Readiness...
            </h2>
            <p className="relative text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
              Reviewing your reasoning clarity, workplace composure, communication flow, confidence under pressure, and ownership. Take a quiet breath while your coaching report prepares.
            </p>
          </Card>
        )}

        {/* STAGE 4: REPORT */}
        {stage === 'report' && evaluation && (
          <ReadinessReport
            evaluation={evaluation}
            targetRole={targetRole}
            username={activeProfile.username}
            totalProfileScore={updatedTotalScore}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
};
