import React from 'react';
import { Video, CheckCircle2 } from 'lucide-react';
import { VideoPlayer } from '../profile/VideoPlayer';
import { Card, Chip, Input } from '../ui';

interface VideoSectionProps {
  videoUrl: string;
  fullName: string;
  onChange: (url: string) => void;
}

export const VideoSection: React.FC<VideoSectionProps> = ({ videoUrl, fullName, onChange }) => {
  const hasVideo = Boolean(videoUrl && videoUrl.trim().length > 5);

  return (
    <Card padding="md" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border-subtle">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink flex items-center gap-2">
            <Video className="w-4 h-4 text-brand" />
            60-Second Authentic Video Introduction
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Show how you think, sit, and speak in your own natural voice—no robotic scripts.
          </p>
        </div>

        <Chip variant={hasVideo ? 'good' : 'neutral'}>
          {hasVideo ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              Video Linked
            </>
          ) : (
            'Not Added'
          )}
        </Chip>
      </div>

      <div className="space-y-2.5">
        <Input
          label="Video URL (YouTube, Loom, Vimeo, or direct video link)"
          type="url"
          placeholder="https://www.youtube.com/watch?v=... or https://www.loom.com/share/..."
          value={videoUrl}
          onChange={(e) => onChange(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="font-medium text-ink">Supported:</span>
          <Chip variant="neutral">YouTube</Chip>
          <Chip variant="neutral">Loom</Chip>
          <Chip variant="neutral">Vimeo</Chip>
          <Chip variant="neutral">Direct MP4</Chip>
        </div>
      </div>

      {/* Live Preview */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-ink">Video Preview</p>
        <VideoPlayer url={videoUrl} candidateName={fullName} />
      </div>

      {/* Presence & Self-Grooming Guide */}
      <div className="p-4 bg-paper border border-border rounded-control text-xs text-ink-muted space-y-2">
        <p className="text-sm font-semibold text-ink">
          Presence &amp; Posture Guide
        </p>
        <ul className="list-disc list-inside space-y-1.5 pl-1 leading-relaxed">
          <li>
            <strong className="text-ink">Posture &amp; Framing:</strong> Sit upright with relaxed shoulders, camera at eye level, and soft light facing you.
          </li>
          <li>
            <strong className="text-ink">0–15s (Who You Are):</strong> Speak calmly in your natural pace—share what drives your work, not buzzwords.
          </li>
          <li>
            <strong className="text-ink">15–45s (How You Think):</strong> Describe one real problem you owned, the decision you made, and what changed.
          </li>
          <li>
            <strong className="text-ink">45–60s (Where You&apos;re Headed):</strong> State clearly what kind of responsibility and team brings out your best work.
          </li>
        </ul>
      </div>
    </Card>
  );
};
