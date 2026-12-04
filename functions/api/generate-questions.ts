interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

interface GenerateRequest {
  targetRole: string;
  experienceLevel?: string;
  focusArea?: string;
  resumeText?: string;
  skills?: string[];
}

function parseGeminiJson(rawText: string) {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = (await context.request.json()) as GenerateRequest;
    const targetRole = (body.targetRole || 'Software Engineer').trim();
    const experienceLevel = (body.experienceLevel || 'Early-to-Mid Career').trim();
    const focusArea = (body.focusArea || 'balanced').trim();
    const skills = Array.isArray(body.skills) ? body.skills.slice(0, 12).join(', ') : '';
    const resumeText = (body.resumeText || '').slice(0, 4500);

    const apiKey = context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY is not configured on Cloudflare Pages.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const systemPrompt = `You are an elite, empathetic human career mentor and executive presence coach on Caliber.
Your goal is NOT to test memorized textbook trivia or turn candidates into generic scripted puppets.
Instead, you help technically educated candidates (especially across India and global remote teams) sharpen their real:
1. Intelligence (structured thinking, real trade-offs, decision-making)
2. Professionalism (workplace maturity, poise, clarity of framing)
3. Communication (natural, concise, clear expression in their own voice)
4. Confidence (calm self-advocacy, standing behind their own judgment)
5. Behavior (ownership, ethics, handling disagreement without ego)

Generate exactly 5 tailored, realistic interview/coaching questions (one for each pillar: Intelligence, Professionalism, Communication, Confidence, Behavior), customized to the candidate's target role, level, skills, and optional resume context.
Focus Area emphasis: ${focusArea}.

Return ONLY valid JSON matching this exact structure:
{
  "questions": [
    {
      "id": "q1",
      "pillar": "Intelligence",
      "question": "string",
      "coachTip": "A concise 1-sentence reminder on presence/posture/clarity (never a scripted answer)"
    }
  ]
}`;

    const userPrompt = `Target Role: ${targetRole}
Experience Level: ${experienceLevel}
Core Skills: ${skills || 'Not specified'}
Resume / Background Context:
${resumeText || 'No resume uploaded. Base questions on the target role and real workplace scenarios.'}`;

    const models = Array.from(
      new Set(
        [context.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash'].filter(
          Boolean
        )
      )
    ) as string[];

    let geminiResponse: Response | null = null;
    let errText = '';
    for (const model of models) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);
      try {
        const candidateRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [{ text: `${systemPrompt}\n\n---\n\n${userPrompt}` }]
                }
              ],
              generationConfig: {
                temperature: 0.7,
                responseMimeType: 'application/json'
              }
            })
          }
        );

        if (candidateRes.ok) {
          geminiResponse = candidateRes;
          break;
        }
        geminiResponse = candidateRes;
        errText = await candidateRes.text();
        if (![400, 404, 429, 500, 503].includes(candidateRes.status)) {
          break;
        }
      } catch (err: any) {
        errText = err?.message || 'Request timed out';
      } finally {
        clearTimeout(timeoutId);
      }
    }

    if (!geminiResponse || !geminiResponse.ok) {
      return new Response(
        JSON.stringify({ error: `Gemini API error (${geminiResponse?.status ?? 502}): ${errText}` }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const geminiJson = (await geminiResponse.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = parseGeminiJson(rawText);

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Failed to generate coaching questions' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
