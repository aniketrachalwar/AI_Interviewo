import { Profile } from '../types/database';

export interface ScoreBreakdown {
  basicInfo: number;     // max 8
  skills: number;        // max 7
  experience: number;    // max 8
  projects: number;      // max 7
  introVideo: number;    // max 15
  interviewScore: number;// max 45 (Phase 2)
  endorsements: number;  // max 10 (Phase 3)
  total: number;         // 0 - 100
  phase1Total: number;   // 0 - 45
  itemsCompleted: {
    hasBasicInfo: boolean;
    hasSkills: boolean;
    hasExperience: boolean;
    hasProjects: boolean;
    hasVideo: boolean;
    hasInterview: boolean;
    hasEndorsements: boolean;
  };
}

export function calculateProfileScore(
  profile: Partial<Profile>,
  explicitInterviewScore?: number,
  explicitEndorsementCount?: number
): ScoreBreakdown {
  let basicInfo = 0;
  const hasName = Boolean(profile.full_name && profile.full_name.trim().length > 1);
  const hasHeadline = Boolean(profile.headline && profile.headline.trim().length > 2);
  const hasBio = Boolean(profile.bio && profile.bio.trim().length > 5);
  const hasLocation = Boolean(profile.location && profile.location.trim().length > 1);

  if (hasName && hasHeadline) basicInfo += 4;
  if (hasBio) basicInfo += 2;
  if (hasLocation) basicInfo += 2;

  // Skills: up to 7 pts (need at least 3 skills for full 7, 1-2 gives partial)
  const skillCount = profile.skills?.length || 0;
  let skills = 0;
  if (skillCount >= 3) {
    skills = 7;
  } else if (skillCount === 2) {
    skills = 5;
  } else if (skillCount === 1) {
    skills = 3;
  }

  // Experience: up to 8 pts (at least 1 valid experience)
  const hasExperience = Boolean(profile.experiences && profile.experiences.length > 0);
  const experience = hasExperience ? 8 : 0;

  // Projects: up to 7 pts (at least 1 valid project)
  const hasProjects = Boolean(profile.projects && profile.projects.length > 0);
  const projects = hasProjects ? 7 : 0;

  // 60-second Intro Video: 15 pts
  const hasVideo = Boolean(
    profile.intro_video_url &&
    profile.intro_video_url.trim().length > 5 &&
    (profile.intro_video_url.startsWith('http://') ||
      profile.intro_video_url.startsWith('https://') ||
      profile.intro_video_url.startsWith('/'))
  );
  const introVideo = hasVideo ? 15 : 0;

  const phase1Total = basicInfo + skills + experience + projects + introVideo;

  // Phase 3: Merit-Gated Endorsements (2 pts each, max 10 pts)
  const endorsements =
    typeof explicitEndorsementCount === 'number'
      ? Math.min(10, Math.max(0, explicitEndorsementCount * 2))
      : 0;

  // Phase 2: Highest AI Coach evaluation score (0-45 pts)
  const inferredInterview = Math.max(
    0,
    Math.min(45, (profile.profile_strength_score || 0) - phase1Total - endorsements)
  );
  const interviewScore =
    typeof explicitInterviewScore === 'number'
      ? Math.max(0, Math.min(45, Math.round(explicitInterviewScore)))
      : inferredInterview;

  const total = Math.min(100, phase1Total + interviewScore + endorsements);

  return {
    basicInfo,
    skills,
    experience,
    projects,
    introVideo,
    interviewScore,
    endorsements,
    total,
    phase1Total,
    itemsCompleted: {
      hasBasicInfo: basicInfo === 8,
      hasSkills: skills === 7,
      hasExperience,
      hasProjects,
      hasVideo,
      hasInterview: interviewScore > 0,
      hasEndorsements: endorsements > 0
    }
  };
}
