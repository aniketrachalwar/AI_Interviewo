export type UserRole = 'candidate' | 'employer';

export interface Experience {
  id: string;
  company: string;
  role: string;
  start_date: string;
  end_date: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  start_year: string;
  end_year: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  live_url: string;
  repo_url: string;
  tech_stack: string[];
}

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  role: UserRole;
  headline: string;
  bio: string;
  location: string;
  avatar_url: string;
  contact_email: string;
  website_url: string;
  github_url: string;
  linkedin_url: string;
  intro_video_url: string;
  skills: string[]; // text[] in PostgreSQL
  experiences: Experience[]; // jsonb
  education: Education[]; // jsonb
  projects: Project[]; // jsonb
  profile_strength_score: number;
  credits_remaining: number;
  created_at?: string;
  updated_at?: string;
}

export type CoachFocusArea = 'balanced' | 'confidence' | 'communication' | 'decisions';

export interface CoachQuestion {
  id: string;
  pillar: 'Intelligence' | 'Professionalism' | 'Communication' | 'Confidence' | 'Behavior';
  question: string;
  coachTip: string;
}

export interface TranscriptItem {
  questionId: string;
  pillar: CoachQuestion['pillar'];
  question: string;
  answer: string;
  followUpQuestion?: string;
  followUpAnswer?: string;
  durationSeconds?: number;
  inputMode?: 'voice' | 'text';
}

export interface PillarScores {
  intelligence: number;    // 0 - 9
  professionalism: number; // 0 - 9
  communication: number;   // 0 - 9
  confidence: number;      // 0 - 9
  behavior: number;        // 0 - 9
}

export interface QuestionNote {
  question: string;
  pillar: string;
  whatWorked: string;
  howToSharpen: string;
}

export interface CoachEvaluation {
  pillar_scores: PillarScores;
  overall_score: number; // 0 - 45
  executive_summary: string;
  authentic_strengths: string[];
  grooming_action_plan: string[];
  question_notes: QuestionNote[];
}

export interface InterviewSession {
  id: string;
  user_id: string;
  target_role: string;
  focus_area: CoachFocusArea;
  transcript: TranscriptItem[];
  pillar_scores: PillarScores;
  overall_score: number;
  strengths: string[];
  growth_plan: string[];
  question_notes?: QuestionNote[];
  created_at: string;
}

export interface FollowUpResponse {
  briefObservation: string;
  followUpQuestion: string;
  detectedLanguage?: string;
  source?: 'live-ai' | 'local-studio';
  fallbackReason?: 'missing-api-key' | 'api-unavailable' | 'api-error';
}

export interface Endorsement {
  id: string;
  endorser_id: string;
  endorsee_id: string;
  skill: string;
  note?: string;
  endorser_score_snapshot: number;
  endorser_name?: string;
  endorser_username?: string;
  created_at: string;
}
