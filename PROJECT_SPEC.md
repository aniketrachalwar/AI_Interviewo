# Caliber — Personal Career Mastery & Authentic Interview Readiness Platform

## Core Vision
Lakhs of technically educated candidates apply for roles every day, yet only a few get selected—not because they lack technical degrees, but because they lack structured professional grooming, executive presence, and authentic confidence.

**Caliber** is **not** a social media platform or a generic profile feed. It is a personal growth, self-grooming, and AI-guided career readiness studio designed to help candidates (starting in India and scaling globally) build their core professional self—without turning them into scripted puppets.

### The 5 Pillars of Caliber
1. **Intelligence & Decision-Making:** Think clearly under pressure, structure answers logically, and defend engineering/business choices.
2. **Professionalism & Poise:** Practical grooming on posture ("how to sit"), demeanor ("how to act"), workplace etiquette, and camera presence.
3. **Communication & Clarity:** Speak clearly and persuasively ("how to speak") in your own authentic voice rather than memorized clichés.
4. **Confidence & Self-Advocacy:** Overcome hesitation, handle tough questioning calmly, and stand up for your worth.
5. **Behavior & Workplace Character:** Ownership, collaboration, ethics, composure, and continuous self-education.

### Core Platform Capabilities
1. **Authentic AI Interview & Presence Coach:** On-demand, adaptive voice + text coaching sessions that evaluate how you think, speak, and present yourself—sharpening *your* natural personality rather than forcing generic templates.
2. **Personal Readiness Dossier (`/u/:username`):** A clean, distraction-free, employer-ready dossier containing verified skills, real work & projects, a 60-second authentic video introduction, and Caliber readiness scores—exportable/printable as a crisp PDF resume.
3. **Merit-Only Validation (Zero Vanity Metrics):** No follower counts, likes, or social feeds. Endorsements are strictly merit-gated: a member can only endorse another's skill if their own `profile_strength_score` is strictly higher.
4. **Two-Sided Job Readiness & Hiring:** Matches prepared candidates to roles based on verified readiness and provides employers with structured Caliber Readiness Summaries.

## ₹0 Commercial Tech Stack
- **Frontend & PWA:** Vite + React + TypeScript + Tailwind CSS (Installable PWA on Android/iOS directly from the browser).
- **Hosting & Backend API:** Cloudflare Pages + Cloudflare Pages Functions (`/functions/api/*`).
- **Auth & Database:** Supabase (PostgreSQL + RLS + Email/Google Auth; `profiles.role` as `text`, `skills` as `text[]`, `experiences`/`education`/`projects` as `jsonb`).
- **Avatars:** Public image URL or initials/vector generation (zero file-storage cost).
- **AI Engine:** Google Gemini API (called strictly from Cloudflare Pages Functions).
- **Intro Videos:** Unlisted YouTube / Loom / Vimeo / Cloudflare R2 / direct MP4 embed.
- **Voice & Presence:** Browser-native Web Speech API (SpeechRecognition + SpeechSynthesis) and optional client-side webcam mirror.
- **Resume Parsing:** Client-side PDF text extraction via `pdfjs-dist`.

## Caliber Readiness Score Formula (0–100)
- **Dossier Foundation** (Background, Skills, Experience & Projects): up to 30 pts
- **60-Second Authentic Video Introduction**: 15 pts
- **Highest AI Coach Readiness & Presence Evaluation**: up to 45 pts
- **Merit-Only Endorsements Received**: up to 10 pts

## Monetization & Guardrails
- Candidates receive 2 free AI Coaching & Mock Interview credits (`profiles.credits_remaining`).
- Credits deduct server-side per coaching session; upgrade prompt at 0 credits (Razorpay/Cashfree ready).
- Employers post jobs and review Caliber-ready candidates.

## Build Phases (Execute One Phase at a Time)
- **Phase 1 (Foundation & Personal Readiness Dossier):** Vite + React + Tailwind + PWA manifest, Supabase Auth (Candidate/Employer role toggle), Dossier Builder (`/builder`), and public shareable Dossier (`/u/:username`) with Print-to-PDF + 60s Video Intro player.
- **Phase 2 (Authentic AI Coach — 5-Pillar Evaluation):** Client-side PDF resume context parser (`pdfjs-dist`), `/api/generate-questions`, Interactive Coaching Room (Voice + Text + optional Camera Presence Mirror), `/api/evaluate-interview` (strict 5-pillar JSON rubric: Intelligence, Professionalism, Communication, Confidence, Behavior + personalized self-grooming action plan), and automatic `profile_strength_score` update.
- **Phase 3 (Merit-Only Endorsements & Readiness Directory):** Searchable Talent Readiness Directory (no follower counts or social feeds) + Endorse action enabled strictly when the endorser's score is higher than the endorsee's.
- **Phase 4 (Direct Hiring & Employer Matching):** Employer Job Posting Dashboard, Candidate Role Recommendations, One-Click Apply (attaches Readiness Dossier + 60s Video), and AI Hire Readiness Summary for employers.
