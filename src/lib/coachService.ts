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
import {
  ConcreteLanguageCode,
  VOICE_LANGUAGES,
  VoiceLanguageCode,
  detectLanguageFromText,
  isPureLanguageSwitchCommand
} from './speechHelper';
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
  preferredLanguage?: VoiceLanguageCode;
  conversationHistory?: Array<{ role: 'coach' | 'candidate'; text: string }>;
}): Promise<FollowUpResponse> {
  let fallbackReason: FollowUpResponse['fallbackReason'] = 'api-unavailable';
  const currentConcrete: ConcreteLanguageCode =
    params.preferredLanguage && params.preferredLanguage !== 'auto'
      ? params.preferredLanguage
      : 'en-IN';
  const inferredLang = detectLanguageFromText(params.answer, currentConcrete);

  try {
    const response = await fetch('/api/follow-up', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...params,
        preferredLanguage: params.preferredLanguage === 'auto' ? inferredLang : params.preferredLanguage
      })
    });

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = (await response.json()) as Partial<FollowUpResponse>;
      if (data.followUpQuestion || data.briefObservation) {
        return {
          briefObservation:
            data.briefObservation || 'Let us dig one level deeper on that point.',
          followUpQuestion:
            data.followUpQuestion || 'What made you choose that approach over the alternative?',
          detectedLanguage: data.detectedLanguage || inferredLang,
          source: 'live-ai'
        };
      }
    } else if (contentType.includes('application/json')) {
      const errBody = (await response.json().catch(() => ({}))) as {
        error?: string;
        code?: string;
      };
      if (
        errBody.code === 'MISSING_GEMINI_API_KEY' ||
        errBody.error?.includes('GEMINI_API_KEY')
      ) {
        fallbackReason = 'missing-api-key';
      } else {
        fallbackReason = 'api-error';
      }
    }
  } catch {
    fallbackReason = 'api-unavailable';
  }

  return {
    ...buildLocalFollowUp({ ...params, detectedLanguage: inferredLang }),
    detectedLanguage: inferredLang,
    source: 'local-studio',
    fallbackReason
  };
}

const FILLER_STOP_WORDS = new Set([
  'about', 'above', 'actually', 'added', 'after', 'again', 'against', 'almost', 'alone', 'along',
  'already', 'always', 'among', 'another', 'answer', 'answers', 'anybody', 'anyone',
  'anything', 'around', 'asked', 'asking', 'because', 'before', 'being', 'between', 'built',
  'called', 'changed', 'chose', 'chosen', 'communicated', 'could', 'created', 'decided',
  'different', 'doing', 'done', 'during', 'either', 'enough', 'every', 'everything',
  'example', 'explain', 'first', 'found', 'getting', 'given', 'giving', 'going',
  'great', 'hello', 'having', 'heard', 'helpful', 'however', 'instead', 'interview',
  'knowing', 'known', 'later', 'made', 'making', 'maybe', 'meaning', 'means', 'might',
  'moreover', 'mostly', 'moved', 'needed', 'never', 'nothing', 'other', 'others', 'outside',
  'people', 'picked', 'please', 'point', 'pointed', 'pretty', 'question', 'questions',
  'quite', 'rather', 'really', 'right', 'saying', 'scaled', 'several', 'should', 'since',
  'something', 'sometimes', 'sorry', 'speaking', 'started', 'still', 'stuff', 'taking',
  'telling', 'thank', 'thanks', 'their', 'there', 'these', 'thing', 'things', 'think',
  'thinking', 'those', 'though', 'through', 'today', 'tried', 'trying', 'understand',
  'used', 'using', 'usually', 'wanted', 'wants', 'went', 'where', 'whether', 'which',
  'while', 'without', 'worked', 'working', 'would', 'youre', 'yours'
]);

const TOPIC_RULES: Array<{
  topic: string;
  keywords: RegExp;
  observation: (focus: string | null) => string;
  probes: string[];
}> = [
  {
    topic: 'architecture',
    keywords: /\b(api|backend|server|database|sql|postgres|redis|cache|latency|scale|scaling|microservice|queue|system|architecture|endpoint)\b/i,
    observation: (focus) =>
      focus
        ? `You pointed to ${focus} on the systems side.`
        : 'You focused on the backend and system design constraints.',
    probes: [
      'What bottleneck showed up first under load, and what did you measure before changing the design?',
      'Which simpler design did you rule out, and what would make you switch back to it?',
      'When that component failed or timed out, how did you protect the rest of the system?'
    ]
  },
  {
    topic: 'frontend',
    keywords: /\b(react|ui|ux|frontend|css|tailwind|browser|component|state|render|accessibility|mobile|page|dom|vite|typescript)\b/i,
    observation: (focus) =>
      focus
        ? `You brought up ${focus} on the user-facing side.`
        : 'You zeroed in on the frontend experience and implementation.',
    probes: [
      'How did you verify that users actually found that flow faster or clearer after shipping it?',
      'Where did state management or edge-case UI behavior get tricky, and how did you keep it clean?',
      'If a user on a slow phone hit that screen, what trade-off did you make for responsiveness?'
    ]
  },
  {
    topic: 'ai-data',
    keywords: /\b(ai|ml|llm|model|gemini|prompt|data|analytics|pipeline|python|training|accuracy|eval|rag|vector)\b/i,
    observation: (focus) =>
      focus
        ? `You highlighted ${focus} in your AI or data work.`
        : 'You touched on model or data behavior.',
    probes: [
      'How did you evaluate whether the output was genuinely reliable instead of cherry-picking good examples?',
      'What happened when the model or data produced a noisy edge case—what guardrail did you add?',
      'Why was that approach worth the added latency or cost compared to deterministic rules?'
    ]
  },
  {
    topic: 'team-conflict',
    keywords: /\b(team|teammate|manager|lead|stakeholder|client|colleague|disagree|conflict|meeting|review|feedback|mentor)\b/i,
    observation: (focus) =>
      focus
        ? `You centered your answer on working through ${focus}.`
        : 'You framed this around alignment and people dynamics.',
    probes: [
      'What was the other person’s strongest point that you initially resisted, and how did you incorporate it?',
      'How did you keep the conversation constructive when priorities clashed under time pressure?',
      'After that discussion ended, what concrete commitment did you both leave with?'
    ]
  },
  {
    topic: 'delivery-incident',
    keywords: /\b(bug|error|issue|crash|outage|deadline|urgent|delay|ship|deploy|release|production|fix|debug|testing|test)\b/i,
    observation: (focus) =>
      focus
        ? `You focused on handling ${focus} under real delivery pressure.`
        : 'You described navigating a real execution constraint.',
    probes: [
      'In the first 15 minutes of noticing that problem, how did you narrow down the root cause?',
      'What did you deliberately cut or defer so the core release stayed safe?',
      'What permanent check or habit did you add afterward so the same issue could not recur quietly?'
    ]
  },
  {
    topic: 'project-career',
    keywords: /\b(project|built|created|internship|college|resume|role|job|career|learn|learned|experience|portfolio)\b/i,
    observation: (focus) =>
      focus
        ? `You connected this to ${focus} in your background.`
        : 'You tied this back to your hands-on experience.',
    probes: [
      'If I looked closely at your personal contribution on that project, which single decision was 100% yours?',
      'What surprised you once real users or reviewers touched it compared to your initial plan?',
      'If you rebuilt it from scratch this week, what is the first thing you would design differently?'
    ]
  }
];

function extractAnswerFocusPhrase(answer: string): string | null {
  const cleaned = answer
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);
  const keyword = cleaned.find((w) => !FILLER_STOP_WORDS.has(w.toLowerCase()));
  return keyword ? keyword.toLowerCase() : null;
}

function pickUnusedPrompt(
  candidates: string[],
  askedTexts: string[],
  turnIndex: number
): string {
  const unused = candidates.filter((q) => {
    const qNorm = q.trim().toLowerCase();
    return !askedTexts.some((asked) => asked === qNorm || asked.includes(qNorm));
  });
  if (unused.length > 0) {
    return unused[turnIndex % unused.length];
  }
  return candidates[turnIndex % candidates.length];
}

interface RegionalPack {
  greetingObs: string;
  greetingProbes: string[];
  helpObs: string;
  helpProbes: string[];
  questionObs: string;
  questionProbes: string[];
  shortObs: (focus: string | null) => string;
  shortProbes: string[];
  topicObs: Record<string, (focus: string | null) => string>;
  topicProbes: Record<string, string[]>;
  steadyObs: (focus: string | null) => string;
  steadyProbes: string[];
}

const REGIONAL_PACKS: Partial<Record<ConcreteLanguageCode, RegionalPack>> = {
  'hi-IN': {
    greetingObs: 'नमस्ते! आपकी आवाज़ बिल्कुल साफ़ आ रही है—चलिए एक शानदार बातचीत शुरू करते हैं।',
    greetingProbes: [
      'अपने किसी प्रोजेक्ट या काम के बारे में बताइए—वहाँ सबसे बड़ा निर्णय या चुनौती क्या थी?',
      'आप किस रोल की तैयारी कर रहे हैं और किस हिस्से पर सबसे ज़्यादा अभ्यास करना चाहते हैं?',
      'अपने हाल के किसी तकनीकी काम को आसान शब्दों में 30 सेकंड में समझाइए।'
    ],
    helpObs: 'कोई बात नहीं! इसे बिल्कुल आसान रखें—बस स्थिति बताइए, आपने क्या फैसला लिया, और उसका नतीजा क्या रहा।',
    helpProbes: [
      'अपने किसी कॉलेज प्रोजेक्ट या पुराने काम का छोटा सा उदाहरण याद कीजिए—वहाँ क्या समस्या थी और आपने उसे कैसे सुलझाया?',
      'सरल शब्दों में बताइए कि उस काम में आपकी अपनी सबसे अहम भूमिका क्या थी?',
      'अगर आपको दोबारा वही प्रोजेक्ट करना हो, तो सबसे पहले क्या बदलेंगे?'
    ],
    questionObs: 'बहुत अच्छा सवाल है! यहाँ हम रटे-रटाए जवाबों की जगह आपकी असली सोच और साफ संवाद को निखारते हैं।',
    questionProbes: [
      'आप किस प्रोजेक्ट, स्किल या इंटरव्यू सवाल का अभी अभ्यास करना चाहते हैं?',
      'अपने किसी प्रोजेक्ट की एक चुनौती बताइए, मैं उस पर आपसे असली फॉलो-अप सवाल पूछूँगा।'
    ],
    shortObs: (focus) =>
      focus
        ? `आपने "${focus}" का अच्छा ज़िक्र किया—अब इसके पीछे की पूरी कहानी बताइए।`
        : 'अच्छी शुरुआत है! अब इसे थोड़ा और ठोस उदाहरण के साथ बताइए।',
    shortProbes: [
      'उस समय आपके सामने सबसे बड़ी रुकावट क्या थी और आपने कौन-सा विकल्प चुना?',
      'आपने जो तरीका अपनाया, उससे काम में क्या ठोस सुधार दिखा?',
      'अगर किसी सीनियर ने आपसे दूसरा तरीका अपनाने को कहा होता, तो आप अपनी बात कैसे रखते?'
    ],
    topicObs: {
      architecture: (focus) =>
        focus
          ? `आपने सिस्टम साइड से ${focus} की अहम बात रखी।`
          : 'आपने बैकएंड और सिस्टम डिज़ाइन के मुख्य पहलू पर ध्यान दिया।',
      frontend: (focus) =>
        focus
          ? `आपने यूज़र एक्सपीरियंस और ${focus} पर बढ़िया पॉइंट रखा।`
          : 'आपने फ्रंटएंड और यूज़र फ्लो को साफ़ तरीके से पकड़ा।',
      'ai-data': (focus) =>
        focus
          ? `आपने AI और डेटा में ${focus} का अच्छा ज़िक्र किया।`
          : 'आपने डेटा और मॉडल के व्यवहार पर अच्छा ध्यान दिया।',
      'team-conflict': () => 'आपने टीम तालमेल और स्टेकहोल्डर संवाद का अहम मुद्दा उठाया।',
      'delivery-incident': () => 'आपने टाइमलाइन और प्रोडक्शन दबाव के बीच सही प्राथमिकता की बात की।',
      'project-career': () => 'आपने इसे अपने वास्तविक प्रोजेक्ट अनुभव से बढ़िया जोड़ा।'
    },
    topicProbes: {
      architecture: [
        'लोड बढ़ने पर सबसे पहले कौन-सी रुकावट आई और आपने उसे कैसे नापा?',
        'आपने कौन-सा आसान विकल्प छोड़ा और क्यों?',
        'अगर वह सर्विस अचानक बंद हो जाए, तो सिस्टम को सुरक्षित रखने का क्या प्लान था?'
      ],
      frontend: [
        'रिलीज़ के बाद आपने कैसे जाँचा कि यूज़र्स के लिए अनुभव सच में तेज़ और आसान हुआ?',
        'धीमे नेटवर्क या मोबाइल स्क्रीन पर आपने कौन-सा ट्रेड-ऑफ़ किया?',
        'स्टेट मैनेजमेंट में सबसे जटिल स्थिति कौन-सी थी?'
      ],
      'ai-data': [
        'आपने कैसे जाँचा कि मॉडल के जवाब भरोसेमंद हैं, सिर्फ़ गिने-चुने उदाहरण नहीं?',
        'जब कोई गलत या अजीब आउटपुट आया, तो आपने कौन-सा गार्डरेल लगाया?'
      ],
      'team-conflict': [
        'जब टीम में मतभेद हुआ, तो आपने सामने वाले का सबसे मज़बूत तर्क कैसे सुना?',
        'चर्चा के बाद आप दोनों किस ठोस अगले कदम पर सहमत हुए?'
      ],
      'delivery-incident': [
        'समस्या दिखने के पहले 15 मिनट में आपने जड़ तक पहुँचने के लिए क्या किया?',
        'दोबारा वही गलती न हो, इसके लिए आपने क्या स्थायी सुधार जोड़ा?'
      ],
      'project-career': [
        'उस प्रोजेक्ट में कौन-सा एक निर्णय पूरी तरह आपका अपना था?',
        'शुरुआती प्लान की तुलना में असली यूज़र्स के साथ क्या अलग अनुभव मिला?'
      ]
    },
    steadyObs: (focus) =>
      focus
        ? `आपने ${focus} को आत्मविश्वास और साफ़ सोच के साथ रखा।`
        : 'आपकी बात में स्पष्टता और संतुलन झलक रहा है।',
    steadyProbes: [
      'आपके फैसले के खिलाफ सबसे मज़बूत तर्क क्या था, और फिर भी आपने यही रास्ता क्यों चुना?',
      'अगर किसी नॉन-टेक्निकल मैनेजर को यह दो आसान वाक्यों में समझाना हो, तो कैसे कहेंगे?',
      '30 या 90 दिन बाद किस नंबर या नतीजे से साबित हुआ कि आपका फैसला सही था?',
      'पीछे मुड़कर देखें तो उस अनुभव से सीखी हुई कौन-सी एक आदत आप आज भी अपनाते हैं?'
    ]
  },
  'mr-IN': {
    greetingObs: 'नमस्कार! तुमचा आवाज अगदी स्पष्ट येतोय—चला उत्साहाने आणि आत्मविश्वासाने संवाद सुरू करूया.',
    greetingProbes: [
      'तुमच्या अलीकडच्या एखाद्या प्रोजेक्टबद्दल सांगा—तिथे घेतलेला सर्वात कठीण निर्णय कोणता होता?',
      'तुम्ही कोणत्या रोलची तयारी करत आहात आणि कोणत्या कौशल्यावर जास्त सराव करायचा आहे?',
      'तुम्ही केलेल्या एका तांत्रिक कामाची थोडक्यात, सोप्या शब्दांत माहिती द्या.'
    ],
    helpObs: 'काही हरकत नाही! अगदी सोपे ठेवा—परिस्थिती सांगा, तुम्ही कोणता पर्याय निवडला आणि त्याचा काय परिणाम झाला ते सांगा.',
    helpProbes: [
      'तुमच्या कॉलेज किंवा ऑफिस प्रोजेक्टमधील एक लहान उदाहरण आठवा—तिथे कोणती अडचण होती आणि तुम्ही ती कशी सोडवली?',
      'तुमच्या कामात तुमचा स्वतःचा नेमका सहभाग काय होता ते दोन वाक्यांत सांगा.',
      'तोच प्रोजेक्ट आज पुन्हा करायचा असेल तर तुम्ही आधी काय बदलाल?'
    ],
    questionObs: 'खूप छान प्रश्न आहे! इथे पाठ केलेल्या उत्तरांपेक्षा तुमचा खरा विचार आणि स्पष्ट बोलणे महत्त्वाचे असते.',
    questionProbes: [
      'तुम्हाला आत्ता कोणत्या प्रोजेक्टचा किंवा मुलाखतीच्या प्रश्नाचा सराव करायचा आहे?',
      'तुमच्या कामातील एक आव्हान सांगा, त्यावर मी तुम्हाला पुढचा प्रश्न विचारतो.'
    ],
    shortObs: (focus) =>
      focus
        ? `तुम्ही "${focus}" चा चांगला उल्लेख केला—आता त्यामागचा सविस्तर अनुभव सांगा.`
        : 'चांगली सुरुवात केलीत! आता याला एका खऱ्या उदाहरणाची जोड द्या.',
    shortProbes: [
      'त्या वेळी तुमच्यासमोर सर्वात मोठी मर्यादा कोणती होती आणि तुम्ही तोच मार्ग का निवडला?',
      'तुमच्या या निर्णयामुळे कामात नेमका काय सकारात्मक बदल झाला?',
      'जर एखाद्या सीनियरने वेगळा सल्ला दिला असता, तर तुम्ही तुमची बाजू शांतपणे कशी मांडली असती?'
    ],
    topicObs: {
      architecture: (focus) =>
        focus
          ? `तुम्ही सिस्टिम डिझाइनमध्ये ${focus} चा महत्त्वाचा मुद्दा मांडला.`
          : 'तुम्ही बॅकएंड आणि सिस्टिम रचनेचा विचार चांगला मांडला.',
      frontend: (focus) =>
        focus
          ? `तुम्ही युजर अनुभव आणि ${focus} बद्दल स्पष्ट सांगितले.`
          : 'तुम्ही फ्रंटएंड आणि युजर फ्लोचा नीट विचार केला आहे.',
      'ai-data': () => 'तुम्ही डेटा आणि मॉडेलच्या विश्वासार्हतेचा चांगला मुद्दा घेतला.',
      'team-conflict': () => 'तुम्ही टीममधील संवाद आणि मतभेद हाताळण्याचा महत्त्वाचा विषय मांडला.',
      'delivery-incident': () => 'तुम्ही वेळेचे दडपण आणि तांत्रिक अडचण कशी हाताळली हे छान सांगितले.',
      'project-career': () => 'तुम्ही हा मुद्दा तुमच्या प्रत्यक्ष अनुभवाशी छान जोडला आहे.'
    },
    topicProbes: {
      architecture: [
        'लोड वाढल्यावर सर्वात आधी कुठे अडचण आली आणि तुम्ही ती कशी मोजली?',
        'तुम्ही कोणता सोपा पर्याय बाजूला ठेवला आणि का?',
        'एखादा भाग अचानक बंद पडला तर उर्वरित सिस्टिम सुरक्षित कशी ठेवली?'
      ],
      frontend: [
        'बदल केल्यानंतर युजर्सचा अनुभव खरंच सुधारला हे तुम्ही कसे तपासले?',
        'स्लो इंटरनेट किंवा मोबाईल स्क्रीनसाठी तुम्ही कोणती तडजोड केली?'
      ],
      'ai-data': [
        'आउटपुट सातत्याने अचूक येते आहे हे तुम्ही कसे तपासले?',
        'चूक झाल्यास वापरकर्त्याला त्रास होऊ नये म्हणून कोणती काळजी घेतली?'
      ],
      'team-conflict': [
        'मतभेद असताना समोरच्या व्यक्तीचा सर्वात मजबूत मुद्दा तुम्ही कसा विचारात घेतला?',
        'चर्चेनंतर तुम्ही दोघांनी कोणता ठोस पुढचा निर्णय घेतला?'
      ],
      'delivery-incident': [
        'अडचण समजल्यावर पहिल्या १५ मिनिटांत तुम्ही मूळ कारण कसे शोधले?',
        'तीच चूक पुन्हा होऊ नये म्हणून कोणती कायमस्वरूपी सुधारणा केली?'
      ],
      'project-career': [
        'त्या प्रोजेक्टमध्ये कोणता एक निर्णय पूर्णपणे तुमचा होता?',
        'प्रत्यक्ष वापर सुरू झाल्यावर तुम्हाला कोणती नवी गोष्ट शिकायला मिळाली?'
      ]
    },
    steadyObs: (focus) =>
      focus
        ? `तुम्ही ${focus} बद्दल तुमचा विचार शांतपणे आणि ठामपणे मांडला.`
        : 'तुमच्या उत्तरामध्ये स्पष्टता आणि आत्मविश्वास जाणवतो आहे.',
    steadyProbes: [
      'तुमच्या या निर्णयाविरुद्ध सर्वात मोठा आक्षेप काय असू शकला असता?',
      'तांत्रिक नसलेल्या व्यवस्थापकाला ही गोष्ट दोन सोप्या वाक्यांत कशी समजावून सांगाल?',
      'महिनाभरानंतर कोणत्या मोजमापावरून तुमचा निर्णय योग्य ठरला हे समजले?',
      'मागे वळून पाहताना त्या अनुभवातून कोणती एक चांगली सवय तुम्ही आजही पाळता?'
    ]
  },
  'te-IN': {
    greetingObs: 'నమస్కారం! మీ వాయిస్ చాలా స్పష్టంగా వినిపిస్తోంది—మనం సహజంగా సంభాషణ మొదలుపెడదాం.',
    greetingProbes: [
      'మీరు చేసిన ఒక ముఖ్యమైన ప్రాజెక్ట్ గురించి చెప్పండి—అక్కడ మీరు తీసుకున్న కీలక నిర్ణయం ఏమిటి?',
      'మీరు ఏ రోల్ కోసం ప్రిపేర్ అవుతున్నారు మరియు ఏ అంశాన్ని ప్రాక్టీస్ చేయాలనుకుంటున్నారు?',
      'మీ పనిలో ఎదురైన ఒక క్లిష్టమైన సమస్యను మీరు ఎలా పరిష్కరించారో చెప్పండి.'
    ],
    helpObs: 'పరవాలేదు! సులభంగా చెప్పండి—పరిస్థితి ఏమిటి, మీరు ఏ నిర్ణయం తీసుకున్నారు, మరియు ఫలితం ఏమైంది.',
    helpProbes: [
      'మీ కాలేజ్ లేదా వర్క్ ప్రాజెక్ట్ నుండి ఒక చిన్న ఉదాహరణ చెప్పండి—అక్కడ ఏ సమస్య వచ్చింది?',
      'ఆ పనిలో మీ వ్యక్తిగత పాత్ర ఏమిటో రెండు వాక్యాలలో చెప్పండి.'
    ],
    questionObs: 'మంచి ప్రశ్న! ఇక్కడ బట్టీ సమాధానాల కంటే మీ ఆలోచనా విధానం మరియు స్పష్టత ముఖ్యం.',
    questionProbes: [
      'మీరు ఇప్పుడు ఏ ప్రాజెక్ట్ లేదా ఇంటర్వ్యూ అంశంపై మాట్లాడాలనుకుంటున్నారు?',
      'మీ అనుభవంలో ఒక ముఖ్యమైన నిర్ణయం చెప్పండి, దానిపై తదుపరి ప్రశ్న అడుగుతాను.'
    ],
    shortObs: (focus) =>
      focus
        ? `మీరు "${focus}" గురించి మంచి పాయింట్ చెప్పారు—ఇప్పుడు దానికి ఒక ఉదాహరణ జోడించండి.`
        : 'మంచి ప్రారంభం! ఇప్పుడు దీనిని ఒక స్పష్టమైన అనుభవంతో వివరించండి.',
    shortProbes: [
      'ఆ సమయంలో మీకు ఎదురైన ప్రధాన అడ్డంకి ఏమిటి మరియు మీరు ఆ మార్గాన్ని ఎందుకు ఎంచుకున్నారు?',
      'మీ నిర్ణయం వల్ల పనిలో ఎలాంటి స్పష్టమైన మార్పు వచ్చింది?'
    ],
    topicObs: {
      architecture: () => 'మీరు సిస్టమ్ డిజైన్ మరియు పనితీరుపై స్పష్టమైన అవగాహన చూపారు.',
      frontend: () => 'మీరు యూజర్ అనుభవం మరియు ఫ్రంటెండ్ అంశాన్ని బాగా వివరించారు.',
      'ai-data': () => 'మీరు డేటా మరియు AI అంశంపై మంచి పాయింట్ చెప్పారు.',
      'team-conflict': () => 'మీరు టీమ్ సమన్వయం మరియు కమ్యూనికేషన్ గురించి చక్కగా చెప్పారు.',
      'delivery-incident': () => 'సమయ ఒత్తిడిలో సమస్యను మీరు ఎలా నిర్వహించారో స్పష్టంగా చెప్పారు.',
      'project-career': () => 'మీరు దీనిని మీ అసలు ప్రాజెక్ట్ అనుభవంతో బాగా అనుసంధానించారు.'
    },
    topicProbes: {
      architecture: [
        'లోడ్ పెరిగినప్పుడు మొదట ఏ సమస్య వచ్చింది మరియు మీరు దాన్ని ఎలా కొలిచారు?',
        'మీరు వదిలేసిన ప్రత్యామ్నాయ డిజైన్ ఏమిటి?'
      ],
      frontend: [
        'మార్పు తర్వాత యూజర్లకు నిజంగా వేగంగా ఉందని మీరు ఎలా నిర్ధారించుకున్నారు?'
      ],
      'ai-data': [
        'మోడల్ ఫలితాలు నమ్మదగినవిగా ఉన్నాయని మీరు ఎలా పరీక్షించారు?'
      ],
      'team-conflict': [
        'భిన్నాభిప్రాయం వచ్చినప్పుడు ఎదుటివారి అభిప్రాయాన్ని మీరు ఎలా గౌరవించి ముందుకు వెళ్లారు?'
      ],
      'delivery-incident': [
        'సమస్య గుర్తించిన మొదటి 15 నిమిషాల్లో మీరు ఏం చేశారు?'
      ],
      'project-career': [
        'ఆ ప్రాజెక్ట్‌లో పూర్తిగా మీ సొంత నిర్ణయం ఏది?'
      ]
    },
    steadyObs: (focus) =>
      focus
        ? `మీరు ${focus} గురించి స్పష్టంగా మరియు ఆత్మవిశ్వాసంతో వివరించారు.`
        : 'మీ సమాధానంలో స్పష్టత మరియు స్థిరత్వం కనిపిస్తోంది.',
    steadyProbes: [
      'మీ నిర్ణయానికి వ్యతిరేకంగా ఉన్న బలమైన వాదన ఏమిటి, అయినా మీరు దీన్నే ఎందుకు ఎంచుకున్నారు?',
      'సాంకేతిక నేపథ్యం లేని మేనేజర్‌కు దీనిని రెండు సరళమైన వాక్యాలలో ఎలా వివరిస్తారు?',
      'ఆ అనుభవం నుండి మీరు నేర్చుకున్న ముఖ్యమైన పాఠం ఏమిటి?'
    ]
  }
};

function buildRegionalFollowUp(
  lang: ConcreteLanguageCode,
  params: {
    targetRole: string;
    answer: string;
    conversationHistory?: Array<{ role: 'coach' | 'candidate'; text: string }>;
  }
): FollowUpResponse | null {
  const pack = REGIONAL_PACKS[lang];
  if (!pack) {
    // Graceful support for ta-IN, kn-IN, bn-IN, gu-IN when offline without Gemini API key
    if (lang !== 'en-IN') {
      const cfg = VOICE_LANGUAGES[lang];
      return {
        briefObservation: cfg.switchConfirm,
        followUpQuestion: cfg.openingPrompt
      };
    }
    return null;
  }

  const raw = params.answer.trim();
  const lower = raw.toLowerCase();
  const words = raw.split(/\s+/).filter(Boolean).length;
  const focusWord = extractAnswerFocusPhrase(raw);
  const history = params.conversationHistory || [];
  const candidateTurns = history.filter((m) => m.role === 'candidate').length;
  const askedTexts = history
    .filter((m) => m.role === 'coach')
    .map((m) => m.text.trim().toLowerCase());

  if (isPureLanguageSwitchCommand(raw)) {
    const cfg = VOICE_LANGUAGES[lang];
    return {
      briefObservation: cfg.switchConfirm,
      followUpQuestion: pickUnusedPrompt(pack.greetingProbes, askedTexts, candidateTurns)
    };
  }

  const isGreeting =
    words <= 7 &&
    (/^(hi|hello|hey|namaste|namaskar|namaskaram|test|testing)\b/i.test(lower) ||
      /^(नमस्ते|नमस्कार|हॅलो|हेलो|నమస్కారం|హలో)/.test(raw));

  if (isGreeting) {
    return {
      briefObservation: pack.greetingObs,
      followUpQuestion: pickUnusedPrompt(pack.greetingProbes, askedTexts, candidateTurns)
    };
  }

  const isHelp =
    /\b(don'?t know|not sure|explain|example|hint|samjha|samajh|nahi pata|kasa|kay sangu|artham)\b/i.test(
      lower
    ) || /(समझ|उदाहरण|कसे|काय सांगू|अर्थ|అర్థం)/.test(raw);

  if (isHelp) {
    return {
      briefObservation: pack.helpObs,
      followUpQuestion: pickUnusedPrompt(pack.helpProbes, askedTexts, candidateTurns)
    };
  }

  const isQuestion =
    raw.endsWith('?') ||
    raw.endsWith('？') ||
    /^(what|why|how|can|could|kya|kaise|kyu|kaay|kasa|ela|enti)\b/i.test(lower) ||
    /^(क्या|कैसे|क्यों|काय|कसे|कसा|ఏమిటి|ఎలా)/.test(raw);

  if (isQuestion) {
    return {
      briefObservation: pack.questionObs,
      followUpQuestion: pickUnusedPrompt(pack.questionProbes, askedTexts, candidateTurns)
    };
  }

  const matchedTopic = TOPIC_RULES.find((rule) => rule.keywords.test(raw));
  if (matchedTopic) {
    const matchedKeyword = raw.match(matchedTopic.keywords)?.[0]?.toLowerCase() || focusWord;
    const obsFn = pack.topicObs[matchedTopic.topic] || pack.steadyObs;
    const probes = pack.topicProbes[matchedTopic.topic] || pack.steadyProbes;
    return {
      briefObservation: obsFn(matchedKeyword),
      followUpQuestion: pickUnusedPrompt(probes, askedTexts, candidateTurns)
    };
  }

  if (words < 12) {
    return {
      briefObservation: pack.shortObs(focusWord),
      followUpQuestion: pickUnusedPrompt(pack.shortProbes, askedTexts, candidateTurns)
    };
  }

  return {
    briefObservation: pack.steadyObs(focusWord),
    followUpQuestion: pickUnusedPrompt(pack.steadyProbes, askedTexts, candidateTurns)
  };
}

function buildLocalFollowUp(params: {
  targetRole: string;
  pillar: CoachQuestion['pillar'];
  question: string;
  answer: string;
  voiceTone?: string;
  detectedLanguage?: ConcreteLanguageCode;
  conversationHistory?: Array<{ role: 'coach' | 'candidate'; text: string }>;
}): FollowUpResponse {
  const lang = params.detectedLanguage || 'en-IN';
  if (lang !== 'en-IN') {
    const regional = buildRegionalFollowUp(lang, params);
    if (regional) return regional;
  }

  const raw = params.answer.trim();
  const lower = raw.toLowerCase();
  const words = raw.split(/\s+/).filter(Boolean).length;
  const tone = params.voiceTone || 'calm-mentor';
  const focusWord = extractAnswerFocusPhrase(raw);
  const history = params.conversationHistory || [];
  const candidateTurns = history.filter((m) => m.role === 'candidate').length;
  const askedTexts = history
    .filter((m) => m.role === 'coach')
    .map((m) => m.text.trim().toLowerCase());

  if (isPureLanguageSwitchCommand(raw)) {
    return {
      briefObservation: VOICE_LANGUAGES['en-IN'].switchConfirm,
      followUpQuestion: pickUnusedPrompt(
        [
          `Tell me about a real ${params.targetRole} project or decision you handled recently.`,
          `What part of your ${params.targetRole} interview would you like to practice right now?`
        ],
        askedTexts,
        candidateTurns
      )
    };
  }

  const isGreeting =
    words <= 7 &&
    /^(hi|hello|hey|good\s+(morning|afternoon|evening)|namaste|yo|test|testing|mic\s*check|can you hear me)\b/i.test(
      lower
    );

  if (isGreeting) {
    const greetingObs =
      tone === 'executive-challenger'
        ? 'Loud and clear—let us jump straight into your thinking.'
        : 'I hear you clearly! Let us make this feel like a natural conversation.';
    const greetingProbes = [
      `Tell me about a real ${params.targetRole} project or problem you worked on recently—what was the hardest call you had to make?`,
      `What part of interviewing for ${params.targetRole} feels trickiest right now—explaining decisions, handling pushback, or staying concise?`,
      `Pick any recent decision from your work or projects and walk me through why you chose that path.`
    ];
    return {
      briefObservation: greetingObs,
      followUpQuestion: pickUnusedPrompt(greetingProbes, askedTexts, candidateTurns)
    };
  }

  const isUncertainOrHelp =
    /\b(don'?t know|not sure|no idea|confused|clarify|explain|what do you mean|didn'?t get|repeat|example|hint|help me|how should i|what should i)\b/i.test(
      lower
    );

  if (isUncertainOrHelp) {
    const helpProbes = [
      'Start with one real task you owned: what was broken or unclear, what option did you pick, and what changed afterward?',
      'Think of a smaller example—even a college project, bug fix, or teammate discussion works. Which situation comes to mind first?',
      'Skip the perfect wording for now: in two plain sentences, what happened and why did you choose your approach?'
    ];
    return {
      briefObservation:
        'No problem—keep it grounded in one real moment: Context, the Choice you made, and the Result.',
      followUpQuestion: pickUnusedPrompt(helpProbes, askedTexts, candidateTurns)
    };
  }

  const isUserQuestion =
    raw.endsWith('?') ||
    /^(what|why|how|when|where|who|can|could|would|should|do|does|did|is|are)\b/i.test(lower);

  if (isUserQuestion) {
    const topicMatch = TOPIC_RULES.find((rule) => rule.keywords.test(raw));
    if (topicMatch) {
      return {
        briefObservation: `Good question about ${
          focusWord || topicMatch.topic.replace('-', ' ')
        }—interviewers usually care less about textbook definitions and more about the real trade-off you handled.`,
        followUpQuestion: pickUnusedPrompt(topicMatch.probes, askedTexts, candidateTurns)
      };
    }

    const questionResponses = [
      'Good question—here we focus on your real reasoning rather than memorized answers, so strong responses state the situation, the trade-off, and your personal role.',
      'To answer that directly: you can steer this practice toward any project, technical decision, or behavioral scenario you want to sharpen.'
    ];
    const followUps = [
      `Which real project or ${params.targetRole} scenario would you like to practice explaining right now?`,
      'Try giving me a 30-second version of a decision you made recently, and I will probe the weak spots with you.'
    ];
    return {
      briefObservation: questionResponses[candidateTurns % questionResponses.length],
      followUpQuestion: pickUnusedPrompt(followUps, askedTexts, candidateTurns)
    };
  }

  // Match domain/topic from what the user actually said
  const matchedTopic = TOPIC_RULES.find((rule) => rule.keywords.test(raw));
  if (matchedTopic) {
    const matchedKeyword = raw.match(matchedTopic.keywords)?.[0]?.toLowerCase() || focusWord;
    return {
      briefObservation: matchedTopic.observation(matchedKeyword),
      followUpQuestion: pickUnusedPrompt(matchedTopic.probes, askedTexts, candidateTurns)
    };
  }

  // Short non-topic answer: react specifically to their words instead of a single frozen message
  if (words < 14) {
    const shortObs = focusWord
      ? `You mentioned "${focusWord}"—good headline, now give me the real story behind it.`
      : 'That gives us a starting point, though it is still high-level.';
    const shortProbes = [
      focusWord
        ? `When "${focusWord}" came up in practice, what specific constraint made the decision difficult?`
        : 'What specific problem were you trying to solve there, and what constrained your options?',
      'Walk me through one concrete moment from your own work to back that up—what did you personally do?',
      'What would have happened if you had done nothing or picked the opposite approach?'
    ];
    return {
      briefObservation: shortObs,
      followUpQuestion: pickUnusedPrompt(shortProbes, askedTexts, candidateTurns)
    };
  }

  // Substantive answer without a specific domain keyword: vary observation & probe by pillar & turn
  const toneLead: Record<string, string> = {
    'calm-mentor': focusWord
      ? `You anchored that point around ${focusWord}.`
      : 'You laid out a steady progression there.',
    'executive-challenger': focusWord
      ? `You leaned on ${focusWord}—let us stress-test the assumptions behind it.`
      : 'You stated your position—now let us test where it could break.',
    'warm-encourager': focusWord
      ? `Your emphasis on ${focusWord} came across clearly.`
      : 'You shared a clear, authentic perspective there.',
    'crisp-interviewer': focusWord
      ? `Noted on ${focusWord}—let us examine the decision boundary.`
      : 'Understood—let us probe one level deeper on your reasoning.'
  };

  const pillarProbes: Record<CoachQuestion['pillar'], string[]> = {
    Intelligence: [
      'What was the strongest counter-argument against your choice, and why did you still bet against it?',
      'If your primary assumption failed two weeks into execution, what signal would alert you early?',
      'What measurable outcome 30 to 90 days later proved that choice worked?'
    ],
    Communication: [
      'Suppose an impatient director asks for the bottom line in one sentence—how do you state it without jargon?',
      'How would you explain that exact trade-off to a non-technical stakeholder who only cares about timeline and risk?',
      'If you cut half the background details from what you just said, what is the one takeaway that must stay?'
    ],
    Professionalism: [
      'If a senior colleague challenged that point sharply in a live review, how would you keep alignment without getting defensive?',
      'What expectations did you set early so nobody was surprised by the trade-offs later?',
      'How did you communicate risk upward before it became an escalation?'
    ],
    Confidence: [
      'If the hiring panel pushed back and said a safer approach was better, how would you calmly stand by yours?',
      'Where did you feel least certain in that situation, and how did you handle that gap honestly?',
      'What makes you confident you could own that same responsibility at a higher scope?'
    ],
    Behavior: [
      'What was the hardest honest conversation you had to initiate there, and what habit changed afterward?',
      'Looking back at your own actions, what would you handle differently before taking that step again?',
      'What feedback did you receive from someone affected by that choice, and how did you act on it?'
    ]
  };

  const probes = pillarProbes[params.pillar] || pillarProbes.Intelligence;

  return {
    briefObservation: toneLead[tone] || toneLead['calm-mentor'],
    followUpQuestion: pickUnusedPrompt(probes, askedTexts, candidateTurns)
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
