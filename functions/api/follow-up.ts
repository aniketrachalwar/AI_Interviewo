interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

interface FollowUpRequest {
  targetRole: string;
  pillar: string;
  question: string;
  answer: string;
  focusArea?: string;
  voiceTone?: string;
  preferredLanguage?: string;
  conversationHistory?: Array<{ role: 'coach' | 'candidate'; text: string }>;
}

const TONE_GUIDANCE: Record<string, string> = {
  'calm-mentor':
    'Tone: Calm Mentor — measured, warm, reflective. Acknowledge one specific point calmly and ask a thoughtful follow-up about trade-offs or judgment.',
  'executive-challenger':
    'Tone: Executive Challenger — direct, crisp, high-bar. Skip pleasantries, challenge any vague claim, and ask for concrete numbers, constraints, or ownership.',
  'warm-encourager':
    'Tone: Warm Encourager — supportive and confidence-building. Reinforce one clear strength in how they framed their point, then gently invite a deeper concrete example.',
  'crisp-interviewer':
    'Tone: Crisp Interviewer — neutral, structured hiring-panel voice. Briefly note what they covered and probe on alternatives considered or measurable outcomes.'
};

function parseGeminiJson(rawText: string): {
  briefObservation?: string;
  followUpQuestion?: string;
  detectedLanguage?: string;
} {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function callGeminiWithFallback(apiKey: string, prompt: string, preferredModel?: string) {
  const models = Array.from(
    new Set(
      [preferredModel, 'gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash'].filter(
        Boolean
      )
    )
  ) as string[];

  let lastResponse: Response | null = null;
  let lastErrorText = '';

  for (const model of models) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              responseMimeType: 'application/json'
            }
          })
        }
      );

      if (response.ok) {
        return { response, errorText: '' };
      }

      lastResponse = response;
      lastErrorText = await response.text();
      if (![400, 404, 429, 500, 503].includes(response.status)) {
        break;
      }
    } catch (err: any) {
      lastErrorText = err?.message || 'Request timed out';
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return { response: lastResponse, errorText: lastErrorText };
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = (await context.request.json()) as FollowUpRequest;
    const targetRole = (body.targetRole || 'Software Engineer').trim();
    const pillar = (body.pillar || 'Intelligence').trim();
    const question = (body.question || '').trim();
    const answer = (body.answer || '').trim();
    const focusArea = (body.focusArea || 'balanced').trim();
    const voiceTone = (body.voiceTone || 'calm-mentor').trim();
    const preferredLanguage = (body.preferredLanguage || 'auto').trim();
    const rawHistory = Array.isArray(body.conversationHistory) ? body.conversationHistory : [];

    // Avoid duplicating the latest candidate message if the caller already appended it to history
    const trimmedHistory =
      rawHistory.length > 0 &&
      rawHistory[rawHistory.length - 1].role === 'candidate' &&
      rawHistory[rawHistory.length - 1].text.trim() === answer
        ? rawHistory.slice(0, -1)
        : rawHistory;
    const history = trimmedHistory.slice(-8);

    if (!question || !answer) {
      return new Response(
        JSON.stringify({ error: 'Question and answer are required to generate a follow-up.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: 'GEMINI_API_KEY is not configured.',
          code: 'MISSING_GEMINI_API_KEY'
        }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const toneInstruction = TONE_GUIDANCE[voiceTone] || TONE_GUIDANCE['calm-mentor'];
    const historyBlock =
      history.length > 0
        ? `\nPrevious conversation turns (DO NOT repeat any question or phrasing already asked):\n${history
            .map((h) => `${h.role === 'coach' ? 'Coach' : 'Candidate'}: ${h.text}`)
            .join('\n')}\n`
        : '';

    const prompt = `You are a sharp, lively, steady, and empathetic executive presence & career coach acting as a live multilingual voice assistant for a "${targetRole}" candidate (Pillar: ${pillar}, Focus: ${focusArea}).
${toneInstruction}
Preferred/Current Language Setting: ${preferredLanguage}

Current Prompt / Question: ${question}${historyBlock}
What the User Just Said: ${answer}

CRITICAL INSTRUCTIONS:
1. MULTILINGUAL VOICE SWITCHING:
   - Detect the language the user just spoke/typed (e.g., English "en-IN", Hindi "hi-IN", Marathi "mr-IN", Telugu "te-IN", Tamil "ta-IN", Kannada "kn-IN", Bengali "bn-IN", Gujarati "gu-IN").
   - If the user asks to switch languages (for example: "speak in Hindi", "Hindi mein baat karo", "Marathi madhe bol", "Telugu lo matladu", "switch to English"), IMMEDIATELY switch and reply completely in that requested language!
   - If the user speaks in Hindi, Marathi, Telugu, or Romanized Hindi/Marathi/Telugu, reply naturally in THAT language using its native script (Devanagari for Hindi/Marathi, Telugu script for Telugu) so voice synthesis reads it clearly and lively!
   - If Preferred/Current Language Setting is not "auto" and the user did not switch languages, match that language naturally.
2. Respond DIRECTLY to the exact meaning, intent, and words of "What the User Just Said". Never give a canned or generic reply that ignores what they actually said.
3. Adapt naturally to their intent:
   - If they asked a question, asked for clarification/tips, or greeted you: respond warmly, clearly, and directly in "briefObservation", then ask a helpful next question in "followUpQuestion".
   - If they gave an interview answer or talked about a project/topic: give a specific, lively 1-sentence reaction to what they said (never generic praise like "Great answer!") in "briefObservation", and ask ONE sharp, specific follow-up question in "followUpQuestion".
4. NEVER repeat a question or observation from Previous conversation turns.
5. Keep the combined response concise (1-3 natural spoken sentences total) so it sounds steady, warm, and lively aloud.
6. Never write a memorized script for them to recite.

Return ONLY valid JSON:
{
  "detectedLanguage": "BCP-47 tag of your reply language: en-IN | hi-IN | mr-IN | te-IN | ta-IN | kn-IN | bn-IN | gu-IN",
  "briefObservation": "Direct, lively reaction or answer in the matching language (1-2 concise sentences)",
  "followUpQuestion": "One tailored next question in the same matching language (1 concise sentence)"
}`;

    const { response: geminiResponse, errorText } = await callGeminiWithFallback(
      apiKey,
      prompt,
      context.env.GEMINI_MODEL
    );

    if (!geminiResponse || !geminiResponse.ok) {
      return new Response(
        JSON.stringify({
          error: `Gemini API error (${geminiResponse?.status ?? 502}): ${errorText}`
        }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const geminiJson = (await geminiResponse.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = parseGeminiJson(rawText);

    if (!parsed.followUpQuestion && !parsed.briefObservation) {
      return new Response(
        JSON.stringify({ error: 'Gemini returned an empty response.' }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Failed to generate dynamic follow-up' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
