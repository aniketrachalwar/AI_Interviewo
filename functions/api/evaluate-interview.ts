interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

interface TranscriptEntry {
  questionId: string;
  pillar: string;
  question: string;
  answer: string;
  followUpQuestion?: string;
  followUpAnswer?: string;
  inputMode?: 'voice' | 'text';
  durationSeconds?: number;
}

interface EvaluateRequest {
  targetRole: string;
  focusArea?: string;
  transcript: TranscriptEntry[];
  phase1Score?: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = (await context.request.json()) as EvaluateRequest;
    const targetRole = (body.targetRole || 'Software Engineer').trim();
    const focusArea = (body.focusArea || 'balanced').trim();
    const transcript = Array.isArray(body.transcript) ? body.transcript : [];
    const phase1Score = clamp(Number(body.phase1Score || 0), 0, 45);

    if (transcript.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Interview transcript is empty.' }),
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

    // Optional strict Supabase credit & score enforcement when configured
    const supabaseUrl = context.env.SUPABASE_URL;
    const serviceKey = context.env.SUPABASE_SERVICE_ROLE_KEY;
    const authHeader = context.request.headers.get('Authorization') || '';
    let verifiedUserId: string | null = null;
    let currentCredits = 2;
    let currentScore = phase1Score;

    if (supabaseUrl && serviceKey && authHeader.startsWith('Bearer ')) {
      const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
        headers: {
          Authorization: authHeader,
          apikey: serviceKey
        }
      });

      if (!userRes.ok) {
        return new Response(
          JSON.stringify({ error: 'Invalid or expired authentication session.' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const userData = (await userRes.json()) as { id: string };
      verifiedUserId = userData.id;

      const profileRes = await fetch(
        `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(verifiedUserId)}&select=credits_remaining,profile_strength_score`,
        {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`
          }
        }
      );

      if (profileRes.ok) {
        const rows = (await profileRes.json()) as Array<{
          credits_remaining: number;
          profile_strength_score: number;
        }>;
        if (rows[0]) {
          currentCredits = rows[0].credits_remaining ?? 0;
          currentScore = rows[0].profile_strength_score ?? phase1Score;
          if (currentCredits <= 0) {
            return new Response(
              JSON.stringify({ error: 'No coaching credits remaining. Please upgrade to continue.' }),
              { status: 402, headers: { 'Content-Type': 'application/json' } }
            );
          }
        }
      }
    }

    const evaluationPrompt = `You are a deeply observant, honest, and encouraging Executive Presence & Career Readiness Coach on Caliber.
Evaluate this candidate's interview transcript for the role of "${targetRole}" (Focus: ${focusArea}).

CRITICAL COACHING PRINCIPLES:
- Never reward robotic, memorized, cliché textbook phrases. Reward genuine clarity, ownership, reasoning, and authentic human voice.
- Give practical self-grooming advice covering how they think, structure answers, convey composure/professionalism, and stand up for themselves with quiet confidence.
- Score strictly across 5 pillars, each from 0 to 9 (integer), where 0-2 = undeveloped/evasive, 3-5 = technically aware but lacks polish/structure, 6-7 = solid job-ready presence, 8-9 = standout executive clarity & authenticity.

Transcript:
${transcript
  .map((item, i) => {
    const base = `Q${i + 1} [${item.pillar}] (${item.inputMode || 'text'}): ${item.question}\nCandidate Answer: ${item.answer || '(No answer provided)'}`;
    if (item.followUpQuestion) {
      return `${base}\nFollow-Up Probe: ${item.followUpQuestion}\nCandidate Follow-Up Response: ${item.followUpAnswer || '(No response)'}`;
    }
    return base;
  })
  .join('\n\n')}

Return ONLY valid JSON matching this schema:
{
  "pillar_scores": {
    "intelligence": 0,
    "professionalism": 0,
    "communication": 0,
    "confidence": 0,
    "behavior": 0
  },
  "overall_score": 0,
  "executive_summary": "2-3 sentences describing their authentic presence and readiness level without sugarcoating.",
  "authentic_strengths": ["2-3 specific strengths observed in their own words/thinking"],
  "grooming_action_plan": ["3-4 concrete self-grooming exercises for posture/composure, structured thinking, vocal clarity, and confidence"],
  "question_notes": [
    {
      "question": "string",
      "pillar": "string",
      "whatWorked": "string",
      "howToSharpen": "string (coach them to improve THEIR own answer rather than giving a canned script)"
    }
  ]
}`;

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
      const timeoutId = setTimeout(() => controller.abort(), 14000);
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
                  parts: [{ text: evaluationPrompt }]
                }
              ],
              generationConfig: {
                temperature: 0.4,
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
        JSON.stringify({ error: `Gemini evaluation failed (${geminiResponse?.status ?? 502}): ${errText}` }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const geminiJson = (await geminiResponse.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleanedJson = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const parsed = JSON.parse(cleanedJson);

    const pillarScores = {
      intelligence: clamp(Number(parsed?.pillar_scores?.intelligence || 0), 0, 9),
      professionalism: clamp(Number(parsed?.pillar_scores?.professionalism || 0), 0, 9),
      communication: clamp(Number(parsed?.pillar_scores?.communication || 0), 0, 9),
      confidence: clamp(Number(parsed?.pillar_scores?.confidence || 0), 0, 9),
      behavior: clamp(Number(parsed?.pillar_scores?.behavior || 0), 0, 9)
    };

    const overallScore =
      pillarScores.intelligence +
      pillarScores.professionalism +
      pillarScores.communication +
      pillarScores.confidence +
      pillarScores.behavior;

    const evaluationResult = {
      pillar_scores: pillarScores,
      overall_score: overallScore,
      executive_summary: String(parsed?.executive_summary || ''),
      authentic_strengths: Array.isArray(parsed?.authentic_strengths) ? parsed.authentic_strengths : [],
      grooming_action_plan: Array.isArray(parsed?.grooming_action_plan) ? parsed.grooming_action_plan : [],
      question_notes: Array.isArray(parsed?.question_notes) ? parsed.question_notes : []
    };

    let updatedCredits = currentCredits;
    let updatedTotalScore = Math.max(currentScore, Math.min(100, phase1Score + overallScore));

    // Persist credits deduction, score update, and session record in Supabase
    if (supabaseUrl && serviceKey && verifiedUserId) {
      updatedCredits = Math.max(0, currentCredits - 1);

      await fetch(
        `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(verifiedUserId)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`
          },
          body: JSON.stringify({
            credits_remaining: updatedCredits,
            profile_strength_score: updatedTotalScore,
            updated_at: new Date().toISOString()
          })
        }
      );

      // Best-effort insert into interview_sessions (succeeds once 002 migration is run)
      await fetch(`${supabaseUrl}/rest/v1/interview_sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`
        },
        body: JSON.stringify({
          user_id: verifiedUserId,
          target_role: targetRole,
          focus_area: focusArea,
          transcript,
          pillar_scores: pillarScores,
          overall_score: overallScore,
          strengths: evaluationResult.authentic_strengths,
          growth_plan: evaluationResult.grooming_action_plan,
          question_notes: evaluationResult.question_notes
        })
      });
    }

    return new Response(
      JSON.stringify({
        evaluation: evaluationResult,
        credits_remaining: updatedCredits,
        profile_strength_score: updatedTotalScore
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Failed to evaluate interview session' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
