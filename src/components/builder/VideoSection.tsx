import React from 'react';
import { Video, CheckCircle2 } from 'lucide-react';
import { VideoPlayer } from '../profile/VideoPlayer';

interface VideoSectionProps {
  videoUrl: string;
  fullName: string;
  onChange: (url: string) => void;
}

export const VideoSection: React.FC<VideoSectionProps> = ({ videoUrl, fullName, onChange }) => {
  const hasVideo = Boolean(videoUrl && videoUrl.trim().length > 5);

  return (
    <div className="bg-white border border-border rounded-lg p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
        <div>
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <Video className="w-4 h-4 text-brand" />
            60-Second Authentic Video Introduction
          </h3>
          <p className="text-xs text-text-secondary">
            Show how you think, sit, and speak in your own natural voice—no robotic scripts.
          </p>
        </div>
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 ${
            hasVideo ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-[#F4F2EE] text-text-secondary'
          }`}
        >
          {hasVideo ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Video Linked
            </>
          ) : (
            'Not Added'
          )}
        </span>
      </div>

      <div>
        <label className="block text-xs font-semibold text-text-primary mb-1">
          Video URL (YouTube, Loom, Vimeo, or direct MP4 link)
        </label>
        <input
          type="url"
          placeholder="https://www.youtube.com/watch?v=... or https://www.loom.com/share/..."
          value={videoUrl}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-text-secondary">
          <span className="font-semibold text-text-primary">Accepted platforms:</span>
          <span className="bg-[#F4F2EE] px-2 py-0.5 rounded text-text-secondary">YouTube</span>
          <span className="bg-[#F4F2EE] px-2 py-0.5 rounded text-text-secondary">Loom</span>
          <span className="bg-[#F4F2EE] px-2 py-0.5 rounded text-text-secondary">Vimeo</span>
          <span className="bg-[#F4F2EE] px-2 py-0.5 rounded text-text-secondary">Direct MP4</span>
        </div>
      </div>

      {/* Live Preview */}
      <div className="pt-2">
        <p className="text-xs font-semibold text-text-primary mb-2">Video Preview:</p>
        <VideoPlayer url={videoUrl} candidateName={fullName} />
      </div>

      {/* Presence & Self-Grooming Guide */}
      <div className="p-3.5 bg-[#F9F9F8] border border-border rounded-md text-xs text-text-secondary space-y-1.5">
        <p className="font-semibold text-text-primary">
          Presence &amp; Authenticity Guide (How to Present Yourself):
        </p>
        <ul className="list-disc list-inside text-text-secondary space-y-1 pl-1 text-[11px]">
          <li><strong>Posture &amp; Framing:</strong> Sit upright with relaxed shoulders, camera at eye level, and soft light facing you.</li>
          <li><strong>0–15s (Who You Are):</strong> Speak calmly in your natural cadence—state what drives your work, not a memorized buzzword list.</li>
          <li><strong>15–45s (How You Think):</strong> Share one real problem you owned, the decision you made, and what you learned.</li>
          <li><strong>45–60s (Where You&apos;re Headed):</strong> State clearly what kind of responsibility and team environment brings out your best work.</li>
        </ul>
      </div>
    </div>
  );
};
