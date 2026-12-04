import { Profile } from '../types/database';
import { DEFAULT_INTRO_VIDEO_URL } from './videoHelper';

export const SAMPLE_PROFILE: Profile = {
  id: 'sample-rohan-001',
  username: 'rohankulkarni',
  full_name: 'Rohan Kulkarni',
  role: 'candidate',
  headline: 'Backend & Systems Engineer • Clear Communicator • High-Ownership Problem Solver',
  bio: 'Software engineer with 4+ years of experience building reliable payment and logistics systems in Bengaluru. Focused on clear architectural thinking, calm communication under pressure, and mentoring graduates transitioning from college fundamentals into confident workplace leadership.',
  location: 'Bengaluru, India • Open to Hybrid & Global Remote',
  avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
  contact_email: 'rohan.kulkarni@caliber-member.in',
  website_url: 'https://rohankulkarni.in',
  github_url: 'https://github.com/rohankulkarni',
  linkedin_url: 'https://linkedin.com/in/rohankulkarni',
  intro_video_url: DEFAULT_INTRO_VIDEO_URL,
  skills: [
    'System Design',
    'Java & Spring Boot',
    'TypeScript',
    'PostgreSQL',
    'Executive Communication',
    'Stakeholder Alignment',
    'Docker',
    'Redis',
    'Structured Problem Solving',
    'Technical Mentorship'
  ],
  experiences: [
    {
      id: 'exp-1',
      company: 'PayGrid India',
      role: 'Senior Software Engineer',
      start_date: '2023-02',
      end_date: '',
      current: true,
      description: '• Led settlement ledger redesign handling 8M+ UPI & merchant payouts daily with zero reconciliation drift.\n• Presented architecture trade-offs directly to product and compliance leadership during quarterly reviews.\n• Mentored 5 campus hires on code quality, clear written RFCs, and structured incident communication.'
    },
    {
      id: 'exp-2',
      company: 'SwiftRoute Logistics',
      role: 'Software Engineer',
      start_date: '2021-06',
      end_date: '2023-01',
      current: false,
      description: '• Built dispatch routing APIs reducing fleet idle time by 19% across 14 Indian metro hubs.\n• Collaborated with operations managers on the ground to translate field bottlenecks into clean software workflows.\n• Standardized API error handling and monitoring dashboards, cutting triage time in half.'
    }
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'National Institute of Technology (NIT) Surathkal',
      degree: 'B.Tech',
      field: 'Computer Science & Engineering',
      start_year: '2017',
      end_year: '2021'
    }
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Resilient UPI Webhook Dispatcher',
      description: 'Fault-tolerant webhook delivery engine with exponential backoff, dead-letter replay, and transparent audit logs built for small fintech teams.',
      live_url: 'https://github.com/rohankulkarni/webhook-dispatcher',
      repo_url: 'https://github.com/rohankulkarni/webhook-dispatcher',
      tech_stack: ['Java', 'PostgreSQL', 'Redis', 'Docker']
    },
    {
      id: 'proj-2',
      title: 'Structured Decision Log Template',
      description: 'Lightweight engineering RFC and trade-off framework helping junior developers communicate technical decisions clearly to non-technical stakeholders.',
      live_url: 'https://github.com/rohankulkarni/rfc-framework',
      repo_url: 'https://github.com/rohankulkarni/rfc-framework',
      tech_stack: ['TypeScript', 'React', 'Markdown']
    }
  ],
  profile_strength_score: 80,
  credits_remaining: 2,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

export const SAMPLE_DIRECTORY_PROFILES: Profile[] = [
  SAMPLE_PROFILE,
  {
    id: 'sample-ananya-002',
    username: 'ananyasharma',
    full_name: 'Ananya Sharma',
    role: 'candidate',
    headline: 'Product & Growth Analyst • Customer Discovery • Data Storytelling',
    bio: 'Analytical product thinker turning messy user behavior across tier-2 and tier-3 Indian markets into clear product roadmaps. Known for concise executive memos and calm cross-functional alignment.',
    location: 'Pune, India • Open to Remote',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
    contact_email: 'ananya.sharma@caliber-member.in',
    website_url: '',
    github_url: '',
    linkedin_url: 'https://linkedin.com/in/ananyasharma',
    intro_video_url: DEFAULT_INTRO_VIDEO_URL,
    skills: ['Product Strategy', 'SQL & Analytics', 'User Research', 'Executive Communication', 'A/B Testing'],
    experiences: [
      {
        id: 'exp-ananya-1',
        company: 'FinEdge Advisory',
        role: 'Product Analyst',
        start_date: '2022-07',
        end_date: '',
        current: true,
        description: '• Improved onboarding completion by 24% by redesigning vernacular KYC guidance flows.\n• Ran 40+ customer interviews across Pune, Indore, and Jaipur.'
      }
    ],
    education: [
      {
        id: 'edu-ananya-1',
        institution: 'Pune Institute of Computer Technology',
        degree: 'B.E.',
        field: 'Information Technology',
        start_year: '2018',
        end_year: '2022'
      }
    ],
    projects: [
      {
        id: 'proj-ananya-1',
        title: 'Cohort Retention Diagnostic Workbook',
        description: 'Self-serve SQL + retention teardown model identifying day-7 drop-off drivers in consumer fintech apps.',
        live_url: '',
        repo_url: '',
        tech_stack: ['SQL', 'Python', 'Product Analytics']
      }
    ],
    profile_strength_score: 68,
    credits_remaining: 2
  },
  {
    id: 'sample-vikram-003',
    username: 'vikramnair',
    full_name: 'Vikram Nair',
    role: 'candidate',
    headline: 'Frontend Engineer • React & Accessibility • Design Systems',
    bio: 'Frontend developer building fast, keyboard-accessible interfaces for fintech and edtech products. Focused on clear communication between design and engineering.',
    location: 'Hyderabad, India',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
    contact_email: 'vikram.nair@caliber-member.in',
    website_url: '',
    github_url: 'https://github.com/vikramnair',
    linkedin_url: '',
    intro_video_url: '',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Accessibility', 'System Design'],
    experiences: [
      {
        id: 'exp-vikram-1',
        company: 'EduBridge Platforms',
        role: 'Frontend Engineer',
        start_date: '2023-01',
        end_date: '',
        current: true,
        description: '• Reduced bundle weight by 38% for students using 3G/4G connections on budget Android devices.'
      }
    ],
    education: [
      {
        id: 'edu-vikram-1',
        institution: 'IIIT Hyderabad',
        degree: 'B.Tech',
        field: 'Computer Science',
        start_year: '2019',
        end_year: '2023'
      }
    ],
    projects: [
      {
        id: 'proj-vikram-1',
        title: 'Low-Bandwidth Video Player Kit',
        description: 'Adaptive React video player tailored for unreliable mobile networks.',
        live_url: '',
        repo_url: 'https://github.com/vikramnair/adaptive-player',
        tech_stack: ['React', 'TypeScript', 'Web APIs']
      }
    ],
    profile_strength_score: 54,
    credits_remaining: 2
  },
  {
    id: 'sample-meera-004',
    username: 'meeraiyer',
    full_name: 'Meera Iyer',
    role: 'candidate',
    headline: 'Final-Year CS Graduate • Python & Data Engineering • Building Career Presence',
    bio: 'Computer science graduate transitioning from academic coding into production engineering. Actively developing structured problem-solving and confident stakeholder communication.',
    location: 'Chennai, India • Open to Relocation',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300',
    contact_email: 'meera.iyer@caliber-member.in',
    website_url: '',
    github_url: 'https://github.com/meeraiyer',
    linkedin_url: '',
    intro_video_url: '',
    skills: ['Python', 'PostgreSQL', 'FastAPI', 'Data Pipelines', 'Structured Problem Solving'],
    experiences: [],
    education: [
      {
        id: 'edu-meera-1',
        institution: 'Anna University, CEG Campus',
        degree: 'B.E.',
        field: 'Computer Science',
        start_year: '2022',
        end_year: '2026'
      }
    ],
    projects: [
      {
        id: 'proj-meera-1',
        title: 'Transit Delay ETL Pipeline',
        description: 'Automated Python & PostgreSQL pipeline aggregating public bus arrival feeds and surfacing route reliability metrics.',
        live_url: '',
        repo_url: 'https://github.com/meeraiyer/transit-etl',
        tech_stack: ['Python', 'PostgreSQL', 'FastAPI']
      }
    ],
    profile_strength_score: 38,
    credits_remaining: 2
  }
];
