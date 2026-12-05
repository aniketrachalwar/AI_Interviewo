import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mic, Pause, PenLine, Play, Sparkles, Volume2 } from 'lucide-react';
import { Button, Card, Chip } from '../ui';
import { DEFAULT_INTRO_VIDEO_URL, parseVideoUrl } from '../../lib/videoHelper';

interface SimulatorSceneBeat {
  id: string;
  phaseLabel: string;
  speaker: 'interviewer' | 'candidate' | 'notes';
  captionSpeaker: string;
  captionText: string;
  noteBadge: string;
  handwrittenLine: string;
}

const SIMULATOR_BEATS: SimulatorSceneBeat[] = [
  {
    id: 'ask',
    phaseLabel: 'AI Interviewer Speaking',
    speaker: 'interviewer',
    captionSpeaker: 'AI Coach',
    captionText: 'Walk me through a tough technical trade-off you defended when timelines got tight.',
    noteBadge: 'Listening for structured reasoning',
    handwrittenLine: 'Context -> Options -> Trade-off'
  },
  {
    id: 'answer',
    phaseLabel: 'Candidate Responding',
    speaker: 'candidate',
    captionSpeaker: 'Candidate',
    captionText: 'We shipped Redis caching first to hold checkout under 80ms, then queued analytics.',
    noteBadge: '132 wpm · Steady tone',
    handwrittenLine: 'Owned latency vs scope call'
  },
  {
    id: 'notes',
    phaseLabel: 'Taking Live Presence Notes',
    speaker: 'notes',
    captionSpeaker: 'Simulator Notes',
    captionText: 'Clear first-sentence framing, calm posture, concrete latency metric shared.',
    noteBadge: 'Handwriting session feedback',
    handwrittenLine: 'Clarity 8/9 · Composure steady'
  },
  {
    id: 'probe',
    phaseLabel: 'Adaptive Follow-Up Probe',
    speaker: 'interviewer',
    captionSpeaker: 'AI Coach',
    captionText: 'If Redis evicted keys during peak traffic, how did you protect the database?',
    noteBadge: 'Testing thinking under pressure',
    handwrittenLine: 'Next probe: failure recovery'
  }
];

export const InterviewSimulatorCard: React.FC = () => {
  const [beatIndex, setBeatIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const bgIframeRef = useRef<HTMLIFrameElement | null>(null);
  const parsedBgVideo = parseVideoUrl(DEFAULT_INTRO_VIDEO_URL);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setBeatIndex((prev) => (prev + 1) % SIMULATOR_BEATS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    const videoEl = bgVideoRef.current;
    if (videoEl) {
      if (isPlaying) {
        void videoEl.play().catch(() => {
          // Ignore autoplay restrictions
        });
      } else {
        videoEl.pause();
      }
      return;
    }

    const iframeWin = bgIframeRef.current?.contentWindow;
    if (iframeWin && parsedBgVideo?.type === 'youtube') {
      iframeWin.postMessage(
        JSON.stringify({
          event: 'command',
          func: isPlaying ? 'playVideo' : 'pauseVideo',
          args: []
        }),
        '*'
      );
    }
  }, [isPlaying, parsedBgVideo?.type]);

  const beat = SIMULATOR_BEATS[beatIndex];
  const interviewerActive = isPlaying && (beat.speaker === 'interviewer' || beat.speaker === 'notes');
  const candidateActive = isPlaying && beat.speaker === 'candidate';
  const writingActive = isPlaying && (beat.speaker === 'notes' || beat.speaker === 'candidate');

  return (
    <div className="relative animate-fade-up">
      {/* Ambient studio halo */}
      <div
        aria-hidden="true"
        className="animate-orb-slow pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_60%_40%,rgba(58,63,209,0.20),rgba(15,118,110,0.14)_50%,rgba(242,169,59,0.16)_78%,transparent_90%)] blur-2xl"
      />

      <Card padding="none" className="relative overflow-hidden border-border shadow-popover">
        {/* Top Animated Video-Loop Stage */}
        <div className="relative bg-[#14172B] text-white overflow-hidden">
          {/* Background Interview Video Loop + Subtle Studio Vignette */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {!videoFailed && parsedBgVideo?.isDirectVideo && (
              <video
                ref={bgVideoRef}
                src={`${parsedBgVideo.embedUrl}#t=2`}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onError={() => setVideoFailed(true)}
                className="absolute inset-0 w-full h-full object-cover opacity-65 scale-105"
              />
            )}
            {parsedBgVideo && !parsedBgVideo.isDirectVideo && (
              <iframe
                ref={bgIframeRef}
                src={
                  parsedBgVideo.type === 'youtube' && parsedBgVideo.videoId
                    ? `${parsedBgVideo.embedUrl}&autoplay=1&mute=1&controls=0&loop=1&playlist=${parsedBgVideo.videoId}&playsinline=1&modestbranding=1&enablejsapi=1`
                    : parsedBgVideo.embedUrl
                }
                title="Background interview presence video"
                tabIndex={-1}
                allow="autoplay; encrypted-media"
                className="absolute inset-0 w-full h-full border-0 opacity-55 scale-125 pointer-events-none"
              />
            )}
            <div
              className={`absolute -inset-6 bg-[radial-gradient(circle_at_22%_25%,rgba(58,63,209,0.28),transparent_55%),linear-gradient(to_bottom,rgba(20,23,43,0.38),rgba(20,23,43,0.72))] ${
                isPlaying ? 'animate-sim-bg' : ''
              }`}
            />
          </div>

          {/* Top Simulator Header Bar */}
          <div className="relative z-10 flex items-center justify-between gap-2 px-4 pt-4 pb-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm text-[11px] font-semibold tracking-wider uppercase text-white/95">
              <span
                className={`w-2 h-2 rounded-full ${
                  isPlaying ? 'bg-[#34D399] animate-pulse' : 'bg-white/50'
                }`}
              />
              <span>AI Interview Simulator</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-white/75 bg-white/10 px-2.5 py-1 rounded-full">
                <PenLine className="w-3 h-3 text-[#F2A93B]" aria-hidden="true" />
                {beat.phaseLabel}
              </span>
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? 'Pause interview simulator animation' : 'Play interview simulator animation'}
                title={isPlaying ? 'Pause animation' : 'Play animation'}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/15 flex items-center justify-center transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5 text-white" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-white ml-0.5" />
                )}
              </button>
            </div>
          </div>

          {/* Animated Human Interview & Handwriting SVG Scene */}
          <div className="relative z-10 px-4 pt-1 pb-3">
            <svg
              viewBox="0 0 520 265"
              role="img"
              aria-label="Animated AI interview simulator showing a human interviewer speaking and taking handwritten notes while interviewing a candidate"
              className="w-full h-auto rounded-control border border-white/15 bg-[#14172B]/25"
            >
              <defs>
                <linearGradient id="simDeskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2A3056" />
                  <stop offset="100%" stopColor="#202544" />
                </linearGradient>
                <linearGradient id="simCardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FAF7F2" />
                  <stop offset="100%" stopColor="#EFECE5" />
                </linearGradient>
              </defs>

              {/* Soft studio room window & wall accent */}
              <rect x="18" y="16" width="142" height="86" rx="10" fill="#23284A" stroke="#3A3FD1" strokeOpacity="0.35" />
              <circle cx="48" cy="40" r="10" fill="#F2A93B" fillOpacity="0.22" />
              <path d="M28 84 Q65 56 105 74 T152 62" fill="none" stroke="#34D399" strokeOpacity="0.35" strokeWidth="2" />

              {/* Studio Camera / Live Ring Indicator */}
              <g transform="translate(236, 18)">
                <rect x="0" y="0" width="48" height="22" rx="11" fill="#14172B" stroke="#FFFFFF" strokeOpacity="0.18" />
                <circle cx="13" cy="11" r="4" fill={isPlaying ? '#EF4444' : '#94A3B8'} />
                <text x="22" y="14.5" fill="#FFFFFF" fontSize="8.5" fontWeight="700" fontFamily="Inter, sans-serif">
                  LIVE
                </text>
              </g>

              {/* Sound Wave Rings behind active speaker */}
              {interviewerActive && (
                <g opacity="0.55">
                  <circle cx="118" cy="96" r="44" fill="none" stroke="#6366F1" strokeWidth="1.5" strokeDasharray="4 4">
                    <animate attributeName="r" values="38;52;38" dur="2.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0.15;0.7" dur="2.2s" repeatCount="indefinite" />
                  </circle>
                </g>
              )}
              {candidateActive && (
                <g opacity="0.55">
                  <circle cx="402" cy="98" r="44" fill="none" stroke="#34D399" strokeWidth="1.5" strokeDasharray="4 4">
                    <animate attributeName="r" values="38;52;38" dur="2.0s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0.15;0.7" dur="2.0s" repeatCount="indefinite" />
                  </circle>
                </g>
              )}

              {/* LEFT CHARACTER: Human Interviewer / Coach */}
              <g className={isPlaying ? 'animate-sim-nod' : ''}>
                {/* Chair back */}
                <rect x="76" y="114" width="84" height="72" rx="16" fill="#2C325B" />
                {/* Blazer / Torso */}
                <path d="M72 198 C72 152 92 140 118 140 C144 140 164 152 164 198 Z" fill="#3A3FD1" />
                {/* Collar & Shirt */}
                <path d="M107 140 L118 164 L129 140 Z" fill="#FAF7F2" />
                {/* Neck */}
                <rect x="110" y="122" width="16" height="22" rx="7" fill="#E8B89A" />
                {/* Head */}
                <circle cx="118" cy="98" r="28" fill="#F0C2A5" />
                {/* Hair */}
                <path d="M90 95 C90 70 112 64 126 68 C142 72 148 84 146 96 C138 82 104 82 90 95 Z" fill="#1E2238" />
                {/* Glasses */}
                <rect x="98" y="92" width="16" height="10" rx="3" fill="none" stroke="#14172B" strokeWidth="2" />
                <rect x="122" y="92" width="16" height="10" rx="3" fill="none" stroke="#14172B" strokeWidth="2" />
                <line x1="114" y1="97" x2="122" y2="97" stroke="#14172B" strokeWidth="2" />
                {/* Eyes */}
                <circle cx="106" cy="97" r="2" fill="#14172B" />
                <circle cx="130" cy="97" r="2" fill="#14172B" />
                {/* Speaking Mouth */}
                {interviewerActive ? (
                  <ellipse
                    cx="118"
                    cy="112"
                    rx="6"
                    ry="4"
                    fill="#9A3412"
                    className="animate-sim-mouth"
                  />
                ) : (
                  <path d="M111 111 Q118 116 125 111" fill="none" stroke="#8C4A32" strokeWidth="2.2" strokeLinecap="round" />
                )}
              </g>

              {/* Interviewer Gesturing Hand */}
              <g className={interviewerActive ? 'animate-sim-gesture' : ''}>
                <path d="M156 164 Q182 152 192 162" fill="none" stroke="#3A3FD1" strokeWidth="14" strokeLinecap="round" />
                <circle cx="195" cy="162" r="7.5" fill="#F0C2A5" />
              </g>

              {/* RIGHT CHARACTER: Candidate Giving Interview */}
              <g className={candidateActive ? 'animate-sim-nod' : ''}>
                {/* Chair back */}
                <rect x="360" y="116" width="84" height="72" rx="16" fill="#243B4A" />
                {/* Sweater / Jacket */}
                <path d="M356 198 C356 152 376 140 402 140 C428 140 448 152 448 198 Z" fill="#0F766E" />
                {/* Shirt neckline */}
                <path d="M391 140 L402 158 L413 140 Z" fill="#FAF7F2" />
                {/* Neck */}
                <rect x="394" y="122" width="16" height="22" rx="7" fill="#D9A07E" />
                {/* Head */}
                <circle cx="402" cy="98" r="28" fill="#E3AE8E" />
                {/* Hair */}
                <path d="M374 96 C374 68 394 64 412 67 C428 70 432 85 429 98 C422 83 386 81 374 96 Z" fill="#1B1F33" />
                {/* Eyes */}
                <circle cx="391" cy="97" r="2.2" fill="#14172B" />
                <circle cx="413" cy="97" r="2.2" fill="#14172B" />
                {/* Speaking Mouth */}
                {candidateActive ? (
                  <ellipse
                    cx="402"
                    cy="112"
                    rx="6"
                    ry="4"
                    fill="#7C2D12"
                    className="animate-sim-mouth"
                  />
                ) : (
                  <path d="M395 111 Q402 115 409 111" fill="none" stroke="#7C3F28" strokeWidth="2.2" strokeLinecap="round" />
                )}
              </g>

              {/* Speech / Audio Bars floating between interviewer & candidate */}
              <g transform="translate(212, 82)">
                <rect x="0" y="0" width="96" height="36" rx="18" fill="#14172B" fillOpacity="0.88" stroke="#FFFFFF" strokeOpacity="0.16" />
                {[12, 22, 16, 26, 18, 24, 14].map((barH, idx) => (
                  <rect
                    key={idx}
                    x={18 + idx * 9}
                    y={18 - barH / 2}
                    width="4"
                    height={barH}
                    rx="2"
                    fill={candidateActive ? '#34D399' : '#818CF8'}
                    className={isPlaying ? 'animate-wave-bar' : ''}
                    style={{ animationDelay: `${idx * 110}ms` }}
                  />
                ))}
              </g>

              {/* Studio Desk */}
              <rect x="20" y="186" width="480" height="62" rx="10" fill="url(#simDeskGrad)" stroke="#FFFFFF" strokeOpacity="0.1" />

              {/* Center-Left Notepad with Animated Handwriting */}
              <g transform="translate(152, 164)">
                {/* Clipboard */}
                <rect x="0" y="0" width="132" height="84" rx="8" fill="url(#simCardGrad)" stroke="#D4CEC1" strokeWidth="1.5" />
                <rect x="44" y="-5" width="44" height="10" rx="4" fill="#3A3FD1" />
                <text x="12" y="18" fill="#5B5F73" fontSize="8" fontWeight="700" fontFamily="Inter, sans-serif">
                  INTERVIEW NOTES
                </text>
                {/* Ruled paper lines */}
                <line x1="12" y1="32" x2="120" y2="32" stroke="#E7E2D8" strokeWidth="1" />
                <line x1="12" y1="48" x2="120" y2="48" stroke="#E7E2D8" strokeWidth="1" />
                <line x1="12" y1="64" x2="120" y2="64" stroke="#E7E2D8" strokeWidth="1" />

                {/* Handwritten cursive ink paths */}
                <path
                  d="M14 29 Q24 22 34 29 T54 28 T76 29 T96 27"
                  fill="none"
                  stroke="#3A3FD1"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  className={writingActive ? 'animate-sim-write-1' : ''}
                />
                <path
                  d="M14 45 Q26 39 38 45 T62 44 T88 45 T108 43"
                  fill="none"
                  stroke="#14172B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className={writingActive ? 'animate-sim-write-2' : ''}
                />
                <path
                  d="M14 61 Q25 56 36 61 T60 60 T84 61"
                  fill="none"
                  stroke="#1F8A5B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className={writingActive ? 'animate-sim-write-3' : ''}
                />

                {/* Animated Pen writing across the pad */}
                <g transform="translate(68, 22)" className={writingActive ? 'animate-sim-pen' : ''}>
                  <path d="M0 30 L18 4 L24 8 L6 34 Z" fill="#F2A93B" stroke="#14172B" strokeWidth="1.2" />
                  <polygon points="0,30 6,34 -2,37" fill="#14172B" />
                </g>
              </g>

              {/* Desk Microphone in front of Candidate */}
              <g transform="translate(360, 174)">
                <rect x="0" y="26" width="28" height="5" rx="2.5" fill="#94A3B8" />
                <line x1="14" y1="14" x2="14" y2="26" stroke="#CBD5E1" strokeWidth="3" />
                <rect x="8" y="0" width="12" height="16" rx="6" fill={candidateActive ? '#34D399' : '#64748B'} />
              </g>

              {/* Handwritten live note readout badge on desk */}
              <g transform="translate(302, 206)">
                <rect x="0" y="0" width="184" height="30" rx="8" fill="#14172B" fillOpacity="0.88" stroke="#34D399" strokeOpacity="0.35" />
                <circle cx="13" cy="15" r="3.5" fill="#F2A93B" />
                <text x="24" y="18.5" fill="#FAF7F2" fontSize="9.5" fontFamily="ui-monospace, monospace">
                  {beat.handwrittenLine}
                </text>
              </g>
            </svg>
          </div>

          {/* Live Subtitles / Dialogue Caption Strip */}
          <div className="relative z-10 px-4 pb-4">
            <div className="p-3.5 rounded-control bg-white/10 border border-white/15 backdrop-blur-md space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold uppercase tracking-wider text-[#F2A93B] inline-flex items-center gap-1.5">
                  {beat.speaker === 'candidate' ? (
                    <Mic className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
                  ) : beat.speaker === 'notes' ? (
                    <PenLine className="w-3.5 h-3.5 text-[#F2A93B]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-[#A5B4FC]" aria-hidden="true" />
                  )}
                  {beat.captionSpeaker}
                </span>
                <span className="text-white/75 font-medium">{beat.noteBadge}</span>
              </div>
              <p className="text-xs sm:text-sm text-white/95 leading-relaxed min-h-[40px]">
                &ldquo;{beat.captionText}&rdquo;
              </p>

              {/* Scene Beat Progress Dots */}
              <div className="flex items-center gap-1.5 pt-1">
                {SIMULATOR_BEATS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBeatIndex(idx)}
                    aria-label={`Show simulator step: ${item.phaseLabel}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === beatIndex ? 'w-7 bg-[#F2A93B]' : 'w-2.5 bg-white/30 hover:bg-white/55'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Clean Action Footer on White Card */}
        <div className="p-4 sm:p-5 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <Chip variant="indigo" size="sm">
              <Sparkles className="w-3 h-3 mr-1" aria-hidden="true" />
              5-Pillar Live Coaching
            </Chip>
            <span>Voice, posture &amp; adaptive follow-ups</span>
          </div>

          <Link to="/coach" className="inline-flex">
            <Button variant="primary" size="sm" className="w-full sm:w-auto">
              <span>Launch Simulator</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};
