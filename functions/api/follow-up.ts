interface Env {
  GEMINI_API_KEY?: string;
}

interface FollowUpRequest {
  targetRole: string;
  pillar: string;
  question: string;
  answer: string;
  focusArea?: string;
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = (await context.request.json()) as FollowUpRequest;
    const targetRole = (body.targetRole || 'Software Engineer').trim();
    const pillar = (body.pillar || 'Intelligence').trim();
    const question = (body.question || '').trim();
    const answer = (body.answer || '').trim();
    const focusArea = (body.focusArea || 'balanced').trim();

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

    const prompt = `You are a sharp, supportive executive presence & career coach conducting a live conversation for a "${targetRole}" candidate (Pillar: ${pillar}, Focus: ${focusArea}).

The candidate just answered this question:
Question: ${question}
Candidate's Answer: ${answer}

Your task: Ask ONE concise, realistic follow-up probe (max 2 sentences) reacting directly to what they actually said.
- Do NOT praise generically ("Great answer!"). Give a 1-sentence grounded observation on what they emphasized or left vague.
- Challenge or deepen their thinking naturally—for example: ask what happened when someone disagreed, why they didn't take an alternative path, or ask for a concrete example if their answer stayed abstract.
- Never provide a scripted answer for them.

Return ONLY valid JSON:
{
  "briefObservation": "1 concise sentence acknowledging their specific point",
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
