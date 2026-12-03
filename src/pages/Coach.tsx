import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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
  MessageSquare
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

type Stage = 'setup' | 'interview' | 'evaluating' | 'report';

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const Coach: React.FC = () => {
  const { profile, isAuthenticated, switchToDemoCandidate, syncProfileMetrics } = useAuth();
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
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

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
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakQuestion = (text: string) => {
    if (!voiceOutputEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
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

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRec) {
      setError('Voice dictation is not supported in this browser. Please type your response below.');
      return;
    }

    setError(null);
    const recognition: BrowserSpeechRecognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';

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

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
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
      setError('You have used all free coaching credits. Upgrade options are coming soon.');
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
        const probe = await generateDynamicFollowUp({
          targetRole,
          pillar: currentQ.pillar,
          question: currentQ.question,
          answer: mainText,
          focusArea
        });
        setActiveFollowUp(probe);
        setCurrentAnswer('');
        speakQuestion(`${probe.briefObservation} ${probe.followUpQuestion}`);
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
    <div className="min-h-screen bg-canvas py-6 sm:py-8">
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 space-y-5">
        
        {/* Top Studio Banner */}
        <div className="bg-white border border-border rounded-xl p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-text-primary tracking-tight">
                Authentic AI Career &amp; Presence Coach
              </h1>
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
              Sharpen your intelligence, poise, communication, confidence, and behavior—in your own voice.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-full border border-border bg-[#F9F9F8] text-xs font-medium text-text-primary flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-brand" />
              <span>
                Coaching Credits: <strong className="text-brand">{creditsRemaining}</strong>
              </span>
            </div>

            {!isAuthenticated && (
              <button
                type="button"
                onClick={switchToDemoCandidate}
                className="px-3.5 py-1.5 text-xs font-semibold text-brand bg-white hover:bg-brand-light border border-brand rounded-full transition-colors"
              >
                Use Sample Account
              </button>
            )}
          </div>
        </div>

        {/* Auth Notice if Guest */}
        {!isAuthenticated && stage === 'setup' && (
          <div className="bg-white border border-border rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <p className="text-text-secondary">
              You are previewing the Coaching Studio.{' '}
              <Link to="/register" className="text-brand font-semibold hover:underline">
                Create a free account
              </Link>{' '}
              or{' '}
              <Link to="/login" className="text-brand font-semibold hover:underline">
                sign in
              </Link>{' '}
              to save your 5-pillar score permanently to your Readiness Dossier.
            </p>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STAGE 1: SETUP */}
        {stage === 'setup' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-white border border-border rounded-xl p-6 shadow-card space-y-5">
              <h2 className="text-base font-semibold text-text-primary pb-3 border-b border-border-subtle">
                Configure Your Coaching Session
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-primary mb-1">
                    Target Role *
                  </label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Backend Engineer, Product Analyst, Management Trainee"
                    className="w-full px-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-primary mb-1">
                    Career Stage
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary bg-white"
                  >
                    <option value="Campus / Fresher">Campus Graduate / Fresher</option>
                    <option value="Early Career (1–3 yrs)">Early Career (1–3 years)</option>
                    <option value="Mid-Senior (3–7 yrs)">Mid-Senior (3–7 years)</option>
                    <option value="Lead / Management">Lead / People Manager</option>
                  </select>
                </div>
              </div>

              {/* Focus Area Selector */}
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-2">
                  Self-Grooming Focus
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      id: 'balanced' as CoachFocusArea,
                      title: 'Balanced 5-Pillar Coaching',
                      desc: 'Evaluates intelligence, poise, clarity, confidence & behavior evenly.'
                    },
                    {
                      id: 'confidence' as CoachFocusArea,
                      title: 'Confidence & Self-Advocacy',
                      desc: 'Practice standing your ground calmly under skepticism or pushback.'
                    },
                    {
                      id: 'communication' as CoachFocusArea,
                      title: 'Communication & Clarity',
                      desc: 'Eliminate rambling and explain complex ideas in plain language.'
                    },
                    {
                      id: 'decisions' as CoachFocusArea,
                      title: 'Decision-Making & Judgment',
                      desc: 'Articulate trade-offs, ownership, and structured reasoning.'
                    }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFocusArea(opt.id)}
                      className={`text-left p-3 rounded-lg border transition-colors ${
                        focusArea === opt.id
                          ? 'border-brand bg-brand-light/60'
                          : 'border-border bg-white hover:bg-[#F9F9F8]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-text-primary">{opt.title}</p>
                      <p className="text-[11px] text-text-secondary mt-0.5">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Client-side PDF Resume Upload */}
              <div className="p-4 bg-[#F9F9F8] border border-border rounded-lg space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-brand" />
                      Optional: Personalize with Your Resume PDF
                    </p>
                    <p className="text-[11px] text-text-secondary">
                      Read privately inside your browser to tailor questions to your actual projects.
                    </p>
                  </div>

                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-border hover:border-brand text-text-primary rounded-full transition-colors">
                    <Upload className="w-3.5 h-3.5 text-brand" />
                    <span>{parsingPdf ? 'Reading PDF...' : 'Upload PDF'}</span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handleResumeUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {resumeFileName && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium pt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Loaded: {resumeFileName}</span>
                  </div>
                )}
              </div>

              {/* Conversational Follow-up Probing Toggle */}
              <div className="flex items-center justify-between gap-4 p-3.5 bg-white border border-border rounded-lg">
                <div>
                  <p className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-brand" />
                    Dynamic Follow-Up Probing
                  </p>
                  <p className="text-[11px] text-text-secondary">
                    The AI Coach listens to your answer and asks 1 sharp follow-up challenge—testing real thinking under pressure.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={enableFollowUp}
                    onChange={(e) => setEnableFollowUp(e.target.checked)}
                    className="rounded text-brand focus:ring-brand border-border w-4 h-4"
                  />
                  <span className="text-xs font-semibold text-text-primary">
                    {enableFollowUp ? 'Enabled' : 'Off'}
                  </span>
                </label>
              </div>

              {/* Start Action */}
              <div className="pt-2 flex items-center justify-between gap-4">
                <p className="text-[11px] text-text-muted">
                  Uses 1 coaching credit upon completion ({creditsRemaining} remaining).
                </p>

                <button
                  type="button"
                  onClick={handleStartSession}
                  disabled={loadingQuestions || creditsRemaining <= 0}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-semibold bg-brand hover:bg-brand-hover text-white rounded-full transition-colors shadow-sm disabled:opacity-50"
                >
                  {loadingQuestions ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Preparing Session...
                    </>
                  ) : (
                    <>
                      <span>Begin 5-Question Session</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Sidebar: Session History & Why This Works */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white border border-border rounded-xl p-5 shadow-card space-y-3">
                <h3 className="text-xs font-semibold text-text-primary uppercase tracking-wider pb-2 border-b border-border-subtle">
                  What Makes This Different
                </h3>
                <ul className="space-y-2.5 text-xs text-text-secondary leading-relaxed">
                  <li>
                    <strong className="text-text-primary">No puppet answers:</strong> We never tell you to memorize generic lines. You practice expressing your genuine judgment clearly.
                  </li>
                  <li>
                    <strong className="text-text-primary">Voice + Posture:</strong> Speak aloud naturally using your microphone and check your posture in the local camera mirror.
                  </li>
                  <li>
                    <strong className="text-text-primary">Updates Your Dossier:</strong> Your highest 5-pillar score (up to 45 pts) updates your Readiness Dossier automatically.
                  </li>
                </ul>
              </div>

              <div className="bg-white border border-border rounded-xl p-5 shadow-card space-y-3">
                <h3 className="text-xs font-semibold text-text-primary uppercase tracking-wider pb-2 border-b border-border-subtle flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-brand" />
                  Recent Sessions
                </h3>
                {pastSessions.length === 0 ? (
                  <p className="text-xs text-text-muted">
                    No coaching sessions completed yet. Start your first session to benchmark your 5 pillars.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {pastSessions.slice(0, 4).map((sess) => (
                      <div key={sess.id} className="p-3 bg-[#F9F9F8] border border-border rounded-lg text-xs">
                        <div className="flex items-center justify-between font-semibold text-text-primary">
                          <span className="truncate pr-2">{sess.target_role}</span>
                          <span className="text-brand shrink-0">{sess.overall_score}/45</span>
                        </div>
                        <p className="text-[11px] text-text-muted mt-0.5">
                          {new Date(sess.created_at).toLocaleDateString()} • {sess.focus_area}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STAGE 2: ACTIVE INTERVIEW / COACHING ROOM */}
        {stage === 'interview' && questions[currentIndex] && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white border border-border rounded-xl p-6 shadow-card space-y-5">
              
              {/* Progress & Pillar Tag */}
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-light text-brand text-[11px] font-semibold">
                    Pillar: {questions[currentIndex].pillar}
                  </span>
                  <span className="text-xs text-text-secondary font-medium">
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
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
                    className="p-1.5 rounded-full border border-border text-text-secondary hover:text-brand hover:border-brand transition-colors"
                    title={voiceOutputEnabled ? 'Mute question voice' : 'Read question aloud'}
                  >
                    {voiceOutputEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Progress Line */}
              <div className="w-full h-1.5 bg-[#EAE8E4] rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>

              {/* Question Prompt or Dynamic Follow-Up Probe */}
              {activeFollowUp ? (
                <div className="space-y-3">
                  <div className="p-3 bg-[#F9F9F8] border border-border-subtle rounded-md text-xs text-text-secondary space-y-1">
                    <p className="font-semibold text-text-muted uppercase text-[10px]">Your Initial Answer</p>
                    <p className="text-text-secondary line-clamp-2 italic">&ldquo;{primaryAnswerDraft}&rdquo;</p>
                  </div>

                  <div className="p-4 bg-brand-light/50 border border-brand/30 rounded-lg space-y-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand uppercase tracking-wider">
                      <MessageSquare className="w-3.5 h-3.5" />
                      Live Follow-Up Probe
                    </span>
                    <p className="text-xs text-text-secondary">{activeFollowUp.briefObservation}</p>
                    <h2 className="text-base sm:text-lg font-semibold text-text-primary leading-snug">
                      {activeFollowUp.followUpQuestion}
                    </h2>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <h2 className="text-base sm:text-lg font-semibold text-text-primary leading-snug">
                    {questions[currentIndex].question}
                  </h2>
                  <div className="p-3 bg-[#F9F9F8] border border-border-subtle rounded-md text-xs text-text-secondary">
                    <strong className="text-text-primary">Presence Cue:</strong> {questions[currentIndex].coachTip}
                  </div>
                </div>
              )}

              {/* Answer Box + Voice Input */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-text-primary">
                    {activeFollowUp
                      ? 'Your Follow-Up Response (Defend or clarify in your own voice)'
                      : 'Your Response (Speak naturally or type)'}
                  </label>
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      isListening
                        ? 'bg-red-50 text-red-700 border-red-300 animate-pulse'
                        : 'bg-white text-brand border-brand hover:bg-brand-light'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-3.5 h-3.5" />
                        Stop Microphone
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        Answer by Voice
                      </>
                    )}
                  </button>
                </div>

                <textarea
                  rows={5}
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  disabled={loadingFollowUp}
                  placeholder={
                    activeFollowUp
                      ? 'Respond calmly to the follow-up probe in your own words...'
                      : 'Speak using the microphone above or type your authentic response here. Focus on clarity, real context, and your own reasoning...'
                  }
                  className="w-full p-3 text-xs sm:text-sm border border-border rounded-lg focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary leading-relaxed disabled:bg-[#F9F9F8]"
                />

                <div className="flex items-center justify-between pt-1 gap-2">
                  <span className="text-[11px] text-text-muted">
                    {currentAnswer.trim() ? `${currentAnswer.trim().split(/\s+/).length} words` : 'Aim for 3–5 clear sentences'}
                  </span>

                  <div className="flex items-center gap-2">
                    {activeFollowUp && (
                      <button
                        type="button"
                        onClick={handleSkipFollowUp}
                        className="px-3.5 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary border border-border rounded-full bg-white hover:bg-[#F3F6F8] transition-colors"
                      >
                        Skip Probe
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleNextOrFinish}
                      disabled={loadingFollowUp}
                      className="inline-flex items-center gap-1.5 px-5 py-2 text-xs sm:text-sm font-semibold bg-brand hover:bg-brand-hover text-white rounded-full transition-colors shadow-sm disabled:opacity-50"
                    >
                      {loadingFollowUp ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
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
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Optional Local Presence Mirror */}
            <div className="lg:col-span-5">
              <CameraPresenceMirror />
            </div>
          </div>
        )}

        {/* STAGE 3: EVALUATING */}
        {stage === 'evaluating' && (
          <div className="bg-white border border-border rounded-xl p-12 shadow-card text-center space-y-3">
            <Loader2 className="w-8 h-8 text-brand animate-spin mx-auto" />
            <h2 className="text-base font-semibold text-text-primary">
              Evaluating Your 5 Pillars of Readiness...
            </h2>
            <p className="text-xs text-text-secondary max-w-md mx-auto">
              Reviewing your reasoning clarity, workplace composure, communication flow, confidence under pressure, and ownership.
            </p>
          </div>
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
