interface Env {
  GEMINI_API_KEY?: string;
}

interface FollowUpRequest {
  targetRole: string;
  pillar: string;
  question: string;
  answer: string;
  focusArea?: string;
  voiceTone?: string;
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

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = (await context.request.json()) as FollowUpRequest;
    const targetRole = (body.targetRole || 'Software Engineer').trim();
    const pillar = (body.pillar || 'Intelligence').trim();
    const question = (body.question || '').trim();
    const answer = (body.answer || '').trim();
    const focusArea = (body.focusArea || 'balanced').trim();
    const voiceTone = (body.voiceTone || 'calm-mentor').trim();
    const history = Array.isArray(body.conversationHistory) ? body.conversationHistory.slice(-6) : [];

    if (!question || !answer) {
      return new Response(
        JSON.stringify({ error: 'Question and answer are required to generate a follow-up.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY is not configured on Cloudflare Pages.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const toneInstruction = TONE_GUIDANCE[voiceTone] || TONE_GUIDANCE['calm-mentor'];
    const historyBlock =
      history.length > 0
        ? `\nRecent conversation turns:\n${history
            .map((h) => `${h.role === 'coach' ? 'Coach' : 'Candidate'}: ${h.text}`)
            .join('\n')}\n`
        : '';

    const prompt = `You are a sharp, supportive executive presence & career coach conducting a live voice conversation for a "${targetRole}" candidate (Pillar: ${pillar}, Focus: ${focusArea}).
${toneInstruction}

Initial Question: ${question}${historyBlock}
Candidate's Latest Spoken Answer: ${answer}

Your task: Respond naturally as a live voice assistant with ONE concise observation and ONE realistic follow-up probe (max 2 sentences total, easy to listen to aloud).
- Do NOT praise generically ("Great answer!"). Give a 1-sentence grounded observation reacting directly to what they actually said.
- Deepen or challenge their thinking naturally—for example: ask what happened when someone disagreed, why they didn't take an alternative path, or ask for a concrete example if their answer stayed abstract.
- Never provide a scripted answer for them.

Return ONLY valid JSON:
{
  "briefObservation": "1 concise sentence reacting to their specific point in the chosen tone",
  "followUpQuestion": "1 sharp follow-up question tailored directly to their response"
}`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.6,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      return new Response(
        JSON.stringify({ error: `Gemini API error (${geminiResponse.status}): ${errText}` }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const geminiJson = (await geminiResponse.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);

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
