import { Endorsement, Profile } from '../types/database';
import {
  getLocalProfiles,
  isSupabaseConfigured,
  normalizeProfile,
  saveLocalProfile,
  supabase
} from './supabaseClient';
import { SAMPLE_DIRECTORY_PROFILES } from './mockData';

const LOCAL_ENDORSEMENTS_KEY = 'caliber_endorsements';

const SEED_ENDORSEMENTS: Endorsement[] = [
  {
    id: 'end-seed-1',
    endorser_id: 'sample-rohan-001',
    endorsee_id: 'sample-ananya-002',
    skill: 'Executive Communication',
    note: 'Clear, structured stakeholder framing without fluff.',
    endorser_score_snapshot: 80,
    endorser_name: 'Rohan Kulkarni',
    endorser_username: 'rohankulkarni',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'end-seed-2',
    endorser_id: 'sample-ananya-002',
    endorsee_id: 'sample-meera-004',
    skill: 'Python',
    note: 'Clean ETL design and strong personal ownership on data quality.',
    endorser_score_snapshot: 68,
    endorser_name: 'Ananya Sharma',
    endorser_username: 'ananyasharma',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString()
  }
];

function getLocalEndorsements(): Endorsement[] {
  try {
    const raw = localStorage.getItem(LOCAL_ENDORSEMENTS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_ENDORSEMENTS_KEY, JSON.stringify(SEED_ENDORSEMENTS));
      return SEED_ENDORSEMENTS;
    }
    return JSON.parse(raw) as Endorsement[];
  } catch {
    return SEED_ENDORSEMENTS;
  }
}

function saveLocalEndorsements(items: Endorsement[]): void {
  try {
    localStorage.setItem(LOCAL_ENDORSEMENTS_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn('Failed to save local endorsements', err);
  }
}

/**
 * Strict Merit Rule:
 * A user can ONLY endorse another user's skill if endorser.profile_strength_score > endorsee.profile_strength_score.
 */
export function evaluateEndorsementEligibility(
  endorser: Profile | null,
  endorsee: Profile
): { eligible: boolean; reason: string } {
  if (!endorser) {
    return {
      eligible: false,
      reason: 'Sign in and build your Readiness Score to endorse peers.'
    };
  }
  const endorserUsername = (endorser.username || '').trim().toLowerCase();
  const endorseeUsername = (endorsee.username || '').trim().toLowerCase();
  if (
    endorser.id === endorsee.id ||
    (endorserUsername && endorseeUsername && endorserUsername === endorseeUsername)
  ) {
    return {
      eligible: false,
      reason: 'You cannot endorse your own dossier.'
    };
  }
  const myScore = endorser.profile_strength_score || 0;
  const targetScore = endorsee.profile_strength_score || 0;

  if (myScore <= targetScore) {
    return {
      eligible: false,
      reason: `Merit Rule: Your Readiness Score (${myScore}) must be strictly higher than ${endorsee.full_name}'s (${targetScore}) to endorse.`
    };
  }

  return {
    eligible: true,
    reason: `Eligible to endorse (${myScore} > ${targetScore})`
  };
}

/**
 * Fetches candidates for the Talent Readiness Directory (Zero Vanity Metrics).
 */
export async function listTalentDirectory(filters?: {
  query?: string;
  skill?: string;
  minScore?: number;
}): Promise<Profile[]> {
  let profiles: Profile[] = [];

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'candidate')
      .order('profile_strength_score', { ascending: false })
      .limit(100);

    if (!error && Array.isArray(data) && data.length > 0) {
      profiles = data.map((row) => normalizeProfile(row as Partial<Profile> & { id: string }));
    }
  }

  if (profiles.length === 0) {
    const localMap = getLocalProfiles();
    profiles = Object.values(localMap).filter((p) => p.role === 'candidate');
    if (profiles.length === 0) {
      profiles = [...SAMPLE_DIRECTORY_PROFILES];
    }
  }

  // Sort strictly by Caliber Readiness Score descending
  profiles.sort((a, b) => (b.profile_strength_score || 0) - (a.profile_strength_score || 0));

  const query = (filters?.query || '').trim().toLowerCase();
  const skillFilter = (filters?.skill || '').trim().toLowerCase();
  const minScore = filters?.minScore || 0;

  return profiles.filter((p) => {
    if ((p.profile_strength_score || 0) < minScore) return false;

    if (query) {
      const haystack = `${p.full_name} ${p.username} ${p.headline} ${p.location} ${(p.skills || []).join(' ')}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (skillFilter) {
      const hasSkill = (p.skills || []).some((s) => s.toLowerCase().includes(skillFilter));
      if (!hasSkill) return false;
    }

    return true;
  });
}

/**
 * Fetches all merit-based endorsements received by a candidate.
 */
export async function getProfileEndorsements(endorseeId: string): Promise<Endorsement[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('endorsements')
      .select('*')
      .eq('endorsee_id', endorseeId)
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      return data as Endorsement[];
    }
  }

  return getLocalEndorsements().filter((e) => e.endorsee_id === endorseeId);
}

/**
 * Submits a merit-gated skill endorsement (+2 pts to endorsee, capped at 10 endorsement pts).
 */
export async function endorseCandidateSkill(params: {
  endorser: Profile;
  endorsee: Profile;
  skill: string;
  note?: string;
}): Promise<{ success: boolean; endorsement?: Endorsement; error?: string }> {
  const eligibility = evaluateEndorsementEligibility(params.endorser, params.endorsee);
  if (!eligibility.eligible) {
    return { success: false, error: eligibility.reason };
  }

  const cleanSkill = params.skill.trim();
  if (!cleanSkill) {
    return { success: false, error: 'Skill name is required.' };
  }

  const existing = await getProfileEndorsements(params.endorsee.id);
  const alreadyEndorsed = existing.some(
    (e) =>
      e.endorser_id === params.endorser.id &&
      e.skill.toLowerCase() === cleanSkill.toLowerCase()
  );

  if (alreadyEndorsed) {
    return { success: false, error: `You have already endorsed ${params.endorsee.full_name} for ${cleanSkill}.` };
  }

  const newEndorsement: Endorsement = {
    id: 'end_' + Date.now(),
    endorser_id: params.endorser.id,
    endorsee_id: params.endorsee.id,
    skill: cleanSkill,
    note: (params.note || '').trim(),
    endorser_score_snapshot: params.endorser.profile_strength_score || 0,
    endorser_name: params.endorser.full_name,
    endorser_username: params.endorser.username,
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('endorsements')
      .insert({
        endorser_id: params.endorser.id,
        endorsee_id: params.endorsee.id,
        skill: cleanSkill,
        note: newEndorsement.note,
        endorser_score_snapshot: newEndorsement.endorser_score_snapshot,
        endorser_name: newEndorsement.endorser_name,
        endorser_username: newEndorsement.endorser_username
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    // Update endorsee's total score (+2 pts if under 10 endorsement pts cap)
    const prevEndorsementPts = Math.min(10, existing.length * 2);
    const nextEndorsementPts = Math.min(10, (existing.length + 1) * 2);
    const delta = nextEndorsementPts - prevEndorsementPts;

    if (delta > 0) {
      const nextScore = Math.min(100, (params.endorsee.profile_strength_score || 0) + delta);
      await supabase
        .from('profiles')
        .update({ profile_strength_score: nextScore, updated_at: new Date().toISOString() })
        .eq('id', params.endorsee.id);
    }

    return { success: true, endorsement: (data as Endorsement) || newEndorsement };
  }

  // Local fallback persistence
  const allLocal = getLocalEndorsements();
  saveLocalEndorsements([newEndorsement, ...allLocal]);

  const prevPts = Math.min(10, existing.length * 2);
  const nextPts = Math.min(10, (existing.length + 1) * 2);
  const delta = nextPts - prevPts;
  if (delta > 0) {
    saveLocalProfile({
      ...params.endorsee,
      profile_strength_score: Math.min(100, (params.endorsee.profile_strength_score || 0) + delta)
    });
  }

  return { success: true, endorsement: newEndorsement };
}
