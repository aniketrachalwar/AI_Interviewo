import {
  CoachEvaluation,
  CoachFocusArea,
  CoachQuestion,
  FollowUpResponse,
  InterviewSession,
  Profile,
  TranscriptItem
} from '../types/database';
import { calculateProfileScore } from './scoreCalculator';
import { isSupabaseConfigured, supabase, upsertUserProfile } from './supabaseClient';

const LOCAL_SESSIONS_KEY = 'caliber_coaching_sessions';

function getLocalSessions(): InterviewSession[] {
  try {
    const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
    return raw ? (JSON.parse(raw) as InterviewSession[]) : [];
  } catch {
    return [];
  }
}

function saveLocalSession(session: InterviewSession): void {
  try {
    const existing = getLocalSessions();
    const updated = [session, ...existing].slice(0, 25);
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Unable to store local coaching session', err);
  }
}

export async function getUserCoachingSessions(userId: string): Promise<InterviewSession[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('interview_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(15);

    if (!error && Array.isArray(data)) {
      return data as InterviewSession[];
    }
  }

  return getLocalSessions().filter((s) => s.user_id === userId);
}

/**
 * Generates 5 role-specific, non-robotic questions covering all 5 Pillars.
 */
export async function generateCoachingQuestions(params: {
  targetRole: string;
  experienceLevel: string;
  focusArea: CoachFocusArea;
  resumeText?: string;
  skills?: string[];
}): Promise<{ questions: CoachQuestion[]; source: 'live-ai' | 'local-studio' }> {
  try {
    const response = await fetch('/api/generate-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = (await response.json()) as { questions?: CoachQuestion[] };
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        return { questions: data.questions, source: 'live-ai' };
      }
    }
  } catch {
    // Fall back gracefully when running Vite without Cloudflare Pages Functions
  }

  return {
    questions: buildLocalQuestions(params.targetRole, params.focusArea, params.skills),
    source: 'local-studio'
  };
}

function buildLocalQuestions(
  targetRole: string,
  focusArea: CoachFocusArea,
  skills: string[] = []
): CoachQuestion[] {
  const roleLabel = targetRole.trim() || 'Software Engineer';
  const topSkill = skills[0] || 'your core domain';

  const baseQuestions: CoachQuestion[] = [
    {
      id: 'q1',
      pillar: 'Intelligence',
      question: `In a ${roleLabel} role, walk me through a difficult technical or analytical decision you made recently using ${topSkill}. What trade-offs did you reject, and why?`,
      coachTip: 'Pause 2 seconds before answering. State the context, the options you weighed, and your final decision cleanly.'
    },
    {
      id: 'q2',
      pillar: 'Communication',
      question: `Imagine a non-technical stakeholder asks why a critical ${roleLabel} task is taking longer than expected. Explain it clearly in your own natural words without hiding behind jargon.`,
      coachTip: 'Keep your shoulders relaxed and speak at a steady, unhurried pace—clarity beats speed.'
    },
    {
      id: 'q3',
      pillar: 'Professionalism',
      question: `You join a meeting where two senior team members disagree sharply and the discussion is drifting off track. How do you compose yourself, intervene professionally, and help move the room forward?`,
      coachTip: 'Keep an upright, grounded posture and calm tone—executive poise shows through steadiness, not volume.'
    },
    {
      id: 'q4',
      pillar: 'Confidence',
      question: `Suppose an interviewer or manager challenges a strong opinion you hold—or questions whether you are ready for this ${roleLabel} level. How do you stand up for your capability without becoming defensive?`,
      coachTip: 'Hold steady eye contact with the camera, own what you know with quiet conviction, and acknowledge gaps honestly.'
    },
    {
      id: 'q5',
      pillar: 'Behavior',
      question: `Tell me about a mistake or missed commitment from your past work or academic projects. How did you take ownership, repair trust, and change your habits afterward?`,
      coachTip: 'Avoid blaming circumstances or teammates; own your part directly and focus on what changed in your behavior.'
    }
  ];

  if (focusArea === 'confidence') {
    baseQuestions[3].question = `Hundreds of applicants have similar technical degrees for this ${roleLabel} position. Without reciting a memorized pitch, tell me honestly why you back yourself to deliver in this role.`;
  } else if (focusArea === 'communication') {
    baseQuestions[1].question = `Explain a complex system or project you built to a busy hiring manager who only has 45 seconds. Start with the outcome, then how it works.`;
  } else if (focusArea === 'decisions') {
    baseQuestions[0].question = `You are given half the time you ideally need to ship a ${roleLabel} deliverable. Walk me through how you decide what to cut, what to protect, and how you communicate that risk.`;
  }

  return baseQuestions;
}

/**
 * Generates 1 adaptive follow-up probe reacting to the candidate's actual answer.
 */
export async function generateDynamicFollowUp(params: {
  targetRole: string;
  pillar: CoachQuestion['pillar'];
  question: string;
  answer: string;
  focusArea: CoachFocusArea;
  voiceTone?: string;
  conversationHistory?: Array<{ role: 'coach' | 'candidate'; text: string }>;
}): Promise<FollowUpResponse> {
  try {
    const response = await fetch('/api/follow-up', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = (await response.json()) as Partial<FollowUpResponse>;
      if (data.followUpQuestion) {
        return {
          briefObservation: data.briefObservation || 'Let us dig one level deeper on that point.',
          followUpQuestion: data.followUpQuestion
        };
      }
    }
  } catch {
    // Graceful local-studio fallback
  }

  return buildLocalFollowUp(params);
}

function extractAnswerFocusPhrase(answer: string): string | null {
  const cleaned = answer
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 5);
  const stopWords = new Set([
    'about',
    'there',
    'their',
    'would',
    'could',
    'should',
    'because',
    'think',
    'really',
    'actually',
    'where',
    'which',
    'while',
    'before',
    'after',
    'first',
    'things'
  ]);
  const keyword = cleaned.find((w) => !stopWords.has(w.toLowerCase()));
  return keyword ? keyword.toLowerCase() : null;
}

function buildLocalFollowUp(params: {
  targetRole: string;
  pillar: CoachQuestion['pillar'];
  answer: string;
  voiceTone?: string;
  conversationHistory?: Array<{ role: 'coach' | 'candidate'; text: string }>;
}): FollowUpResponse {
  const words = params.answer.trim().split(/\s+/).filter(Boolean).length;
  const tone = params.voiceTone || 'calm-mentor';
  const focusWord = extractAnswerFocusPhrase(params.answer);
  const turnCount = (params.conversationHistory?.filter((m) => m.role === 'candidate').length || 0) + 1;

  if (words < 18) {
    if (tone === 'executive-challenger') {
      return {
        briefObservation: 'That was brief—at a leadership table, high-level answers invite skepticism.',
        followUpQuestion:
          'Give me the concrete constraint, the trade-off you rejected, and the exact outcome you owned.'
      };
    }
    if (tone === 'warm-encourager') {
      return {
        briefObservation: 'Good start—you set the direction cleanly, and adding one real example will make it memorable.',
        followUpQuestion:
          'Walk me through one specific moment from your own work where you had to make that call—what happened?'
      };
    }
    return {
      briefObservation: 'Your summary was concise, though an interviewer will want proof of how you handled the details.',
      followUpQuestion:
        'Give me one concrete example from your own experience—what specific constraint did you face, and how did you resolve it?'
    };
  }

  if (turnCount >= 2) {
    if (tone === 'executive-challenger') {
      return {
        briefObservation: focusWord
          ? `You anchored your defense around ${focusWord}.`
          : 'You held your position on the follow-up.',
        followUpQuestion:
          'If we measured whether that decision actually succeeded 90 days later, what single metric would convince a skeptical VP?'
      };
    }
    if (tone === 'warm-encourager') {
      return {
        briefObservation: focusWord
          ? `Your point on ${focusWord} came across clearly and naturally.`
          : 'Your clarity and ownership improved noticeably in that follow-up.',
        followUpQuestion:
          'To wrap this thread up cleanly: what is the one lesson from that experience you now bring into every new team?'
      };
    }
    return {
      briefObservation: focusWord
        ? `You grounded your reasoning around ${focusWord}.`
        : 'You stayed composed while unpacking the details.',
      followUpQuestion:
        'Looking back, what would you communicate differently to stakeholders before taking that same action again?'
    };
  }

  const toneLead: Record<string, string> = {
    'calm-mentor': focusWord
      ? `You highlighted ${focusWord} thoughtfully.`
      : 'You laid out a steady, logical progression.',
    'executive-challenger': focusWord
      ? `You leaned heavily on ${focusWord}, so let us stress-test it.`
      : 'You stated your case—now let us test the weak spots.',
    'warm-encourager': focusWord
      ? `I liked how clearly you brought up ${focusWord}.`
      : 'You shared a clear, authentic perspective there.',
    'crisp-interviewer': focusWord
      ? `Noted on ${focusWord}—let us examine the decision boundary.`
      : 'Thank you—let us probe one level deeper on your reasoning.'
  };

  const probes: Record<CoachQuestion['pillar'], string> = {
    Intelligence:
      tone === 'executive-challenger'
        ? 'What was the strongest counter-argument against your choice, and why did you still bet against it?'
        : 'If your primary assumption failed two weeks into execution, how would you catch it early and change course?',
    Communication:
      tone === 'executive-challenger'
        ? 'An impatient director interrupts right now and asks for the bottom line in one sentence—give it to me.'
        : 'How would you explain that exact trade-off in two plain sentences to a non-technical stakeholder?',
    Professionalism:
      'What if a senior colleague disagreed strongly in the meeting—how do you hold your composure and still keep alignment?',
    Confidence:
      'Suppose the hiring panel pushes back and says another approach is safer. Calmly defend why yours holds up.',
    Behavior:
      'What was the hardest honest conversation you had to initiate there, and what habit changed afterward?'
  };

  return {
    briefObservation: toneLead[tone] || toneLead['calm-mentor'],
    followUpQuestion: probes[params.pillar] || probes.Intelligence
  };
}

/**
 * Evaluates a completed coaching session via /api/evaluate-interview or local 5-pillar rubric,
 * updates credits & profile score, and persists session history.
 */
export async function evaluateCoachingSession(params: {
  profile: Profile;
  targetRole: string;
  focusArea: CoachFocusArea;
  transcript: TranscriptItem[];
}): Promise<{
  evaluation: CoachEvaluation;
  updatedCredits: number;
  updatedTotalScore: number;
  session: InterviewSession;
  source: 'live-ai' | 'local-studio';
}> {
  const phase1Score = calculateProfileScore(params.profile, 0).phase1Total;

  let accessToken: string | null = null;
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    accessToken = data.session?.access_token || null;
  }

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const response = await fetch('/api/evaluate-interview', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        targetRole: params.targetRole,
        focusArea: params.focusArea,
        transcript: params.transcript,
        phase1Score
      })
    });

    const contentType = response.headers.get('content-type') || '';
    if (response.status === 402) {
      const errData = (await response.json()) as { error?: string };
      throw new Error(errData.error || 'No coaching credits remaining.');
    }

    if (response.ok && contentType.includes('application/json')) {
      const data = (await response.json()) as {
        evaluation: CoachEvaluation;
        credits_remaining: number;
        profile_strength_score: number;
      };

      const session: InterviewSession = {
        id: 'sess_' + Date.now(),
        user_id: params.profile.id,
        target_role: params.targetRole,
        focus_area: params.focusArea,
        transcript: params.transcript,
        pillar_scores: data.evaluation.pillar_scores,
        overall_score: data.evaluation.overall_score,
        strengths: data.evaluation.authentic_strengths,
        growth_plan: data.evaluation.grooming_action_plan,
        question_notes: data.evaluation.question_notes,
        created_at: new Date().toISOString()
      };

      saveLocalSession(session);

      return {
        evaluation: data.evaluation,
        updatedCredits: data.credits_remaining,
        updatedTotalScore: data.profile_strength_score,
        session,
        source: 'live-ai'
      };
    }
  } catch (err: any) {
    if (err?.message?.includes('credits')) {
      throw err;
    }
    // Fall back gracefully when /api/evaluate-interview is unavailable in pure local Vite mode
  }

  // Local Studio 5-Pillar Evaluation
  if ((params.profile.credits_remaining ?? 2) <= 0) {
    throw new Error('No coaching credits remaining. Please upgrade to unlock additional coaching sessions.');
  }

  const evaluation = evaluateLocally(params.targetRole, params.transcript);
  const updatedCredits = Math.max(0, (params.profile.credits_remaining ?? 2) - 1);
  const updatedTotalScore = Math.max(
    params.profile.profile_strength_score || 0,
    Math.min(100, phase1Score + evaluation.overall_score)
  );

  const session: InterviewSession = {
    id: 'sess_' + Date.now(),
    user_id: params.profile.id,
    target_role: params.targetRole,
    focus_area: params.focusArea,
    transcript: params.transcript,
    pillar_scores: evaluation.pillar_scores,
    overall_score: evaluation.overall_score,
    strengths: evaluation.authentic_strengths,
    growth_plan: evaluation.grooming_action_plan,
    question_notes: evaluation.question_notes,
    created_at: new Date().toISOString()
  };

  saveLocalSession(session);

  // Sync updated score & credits to Supabase/local profile
  await upsertUserProfile({
    ...params.profile,
    credits_remaining: updatedCredits,
    profile_strength_score: updatedTotalScore
  });

  // Also best-effort persist session in Supabase if configured
  if (isSupabaseConfigured && supabase) {
    await supabase.from('interview_sessions').insert({
      user_id: params.profile.id,
      target_role: params.targetRole,
      focus_area: params.focusArea,
      transcript: params.transcript,
      pillar_scores: evaluation.pillar_scores,
      overall_score: evaluation.overall_score,
      strengths: evaluation.authentic_strengths,
      growth_plan: evaluation.grooming_action_plan,
      question_notes: evaluation.question_notes
    });
  }

  return {
    evaluation,
    updatedCredits,
    updatedTotalScore,
    session,
    source: 'local-studio'
  };
}

function scoreAnswerQuality(answer: string, keywords: string[]): number {
  const clean = answer.trim();
  if (!clean || clean.length < 15) return 2;

  const wordCount = clean.split(/\s+/).length;
  let score = 4;
  if (wordCount >= 25) score += 1;
  if (wordCount >= 55) score += 2;

  const lower = clean.toLowerCase();
  const matchedKeywords = keywords.filter((kw) => lower.includes(kw)).length;
  if (matchedKeywords >= 1) score += 1;
  if (matchedKeywords >= 3) score += 1;

  // Penalize overly generic filler clichés slightly if super short
  if (lower.includes('hardworking') && wordCount < 25) score -= 1;

  return Math.max(1, Math.min(9, score));
}

function evaluateLocally(targetRole: string, transcript: TranscriptItem[]): CoachEvaluation {
  const findByPillar = (pillar: string) => {
    const item = transcript.find((t) => t.pillar.toLowerCase() === pillar.toLowerCase());
    if (!item) return '';
    return [item.answer, item.followUpAnswer || ''].filter(Boolean).join(' ');
  };

  const intelligence = scoreAnswerQuality(findByPillar('Intelligence'), [
    'because', 'trade-off', 'decided', 'option', 'impact', 'latency', 'cost', 'data', 'reason'
  ]);
  const professionalism = scoreAnswerQuality(findByPillar('Professionalism'), [
    'listen', 'align', 'calm', 'agenda', 'respect', 'clarify', 'team', 'stakeholder', 'next step'
  ]);
  const communication = scoreAnswerQuality(findByPillar('Communication'), [
    'first', 'outcome', 'simply', 'means', 'result', 'timeline', 'example', 'summary'
  ]);
  const confidence = scoreAnswerQuality(findByPillar('Confidence'), [
    'believe', 'built', 'delivered', 'evidence', 'perspective', 'stand', 'learn', 'confident'
  ]);
  const behavior = scoreAnswerQuality(findByPillar('Behavior'), [
    'mistake', 'owned', 'responsibility', 'apologized', 'fixed', 'process', 'changed', 'feedback'
  ]);

  const overall_score = intelligence + professionalism + communication + confidence + behavior;

  const avgWords = Math.round(
    transcript.reduce((acc, item) => acc + item.answer.trim().split(/\s+/).filter(Boolean).length, 0) /
      Math.max(1, transcript.length)
  );

  const authentic_strengths: string[] = [];
  if (avgWords >= 35) {
    authentic_strengths.push('You provide substantive, thoughtful explanations instead of one-line textbook answers.');
  } else {
    authentic_strengths.push('You keep your answers concise—building concrete real-world examples on top will make them memorable.');
  }
  if (intelligence >= 7 || behavior >= 7) {
    authentic_strengths.push('Strong personal accountability and practical reasoning come through naturally in your responses.');
  } else {
    authentic_strengths.push('Your willingness to tackle real-world scenarios directly gives you a solid base to build executive presence.');
  }

  const grooming_action_plan: string[] = [
    'Posture & Framing Drill: Practice sitting upright with shoulders back and eyes aligned to the webcam lens while delivering your first 2 sentences without rushing.',
    'Structured Thinking Habit: Frame every decision answer in 3 beats—Context (1 sentence), Trade-off You Chose (2 sentences), and Measurable Result (1 sentence).',
    'Confidence Under Pushback: Replace hedging phrases ("maybe", "actually I think") with grounded statements ("Here is how I approached it, and here is what I learned").',
    `Voice & Clarity Check: Record one 60-second response on ${targetRole} trade-offs daily and listen back solely to eliminate rushed transitions.`
  ];

  const question_notes = transcript.map((item) => {
    const totalWords = [item.answer, item.followUpAnswer || '']
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    const handledFollowUp = Boolean(item.followUpAnswer && item.followUpAnswer.trim().length > 15);
    return {
      question: item.question,
      pillar: item.pillar,
      whatWorked: handledFollowUp
        ? 'You adapted calmly to the live follow-up probe and backed up your stance in your own words.'
        : totalWords >= 30
          ? 'You engaged directly with the scenario and shared real reasoning in your own words.'
          : 'You stayed direct and avoided rambling filler.',
      howToSharpen:
        totalWords < 30
          ? 'Expand with one concrete personal example—what specific action did YOU take, and what changed as a result?'
          : 'Lead with your core conclusion in the very first sentence before walking through supporting details.'
    };
  });

  return {
    pillar_scores: {
      intelligence,
      professionalism,
      communication,
      confidence,
      behavior
    },
    overall_score,
    executive_summary: `You achieved ${overall_score}/45 on the 5-Pillar AI Interviewo Readiness evaluation for ${targetRole}. Your natural reasoning is evident; focusing on structured first-sentence framing, calm vocal pacing, and steady camera presence will elevate you ahead of standard applicants.`,
    authentic_strengths,
    grooming_action_plan,
    question_notes
  };
}
