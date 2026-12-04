import React from 'react';
import { Video, ExternalLink } from 'lucide-react';
import { parseVideoUrl } from '../../lib/videoHelper';

interface VideoPlayerProps {
  url?: string;
  candidateName?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ url, candidateName }) => {
  const parsed = parseVideoUrl(url);

  if (!url || !parsed) {
    return (
      <div className="no-print bg-paper border border-dashed border-border-dark rounded-control p-8 text-center text-ink-muted">
        <div className="w-11 h-11 rounded-full bg-white border border-border flex items-center justify-center mx-auto mb-3 text-ink-muted">
          <Video className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-ink">No 60-Second Video Introduction</p>
        <p className="text-xs text-ink-muted mt-1 max-w-sm mx-auto leading-relaxed">
          Adding a 60-second introduction lets hiring managers hear your natural voice and composure before the first conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="video-container bg-white rounded-card border border-border overflow-hidden shadow-soft">
      <div className="px-4 py-3 border-b border-border-subtle bg-paper flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-status-good" aria-hidden="true" />
          <span className="font-semibold text-ink">60-Second Video Introduction</span>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[36px] inline-flex items-center gap-1.5 text-ink-muted hover:text-brand transition-colors text-xs font-medium"
          title="Open original video"
        >
          <span>View Source</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="relative aspect-video bg-ink flex items-center justify-center">
        {parsed.isDirectVideo ? (
          <video
            src={parsed.embedUrl}
            controls
            preload="metadata"
            className="w-full h-full object-contain"
            playsInline
          >
            Your browser does not support HTML5 video.
          </video>
        ) : (
          <iframe
            src={parsed.embedUrl}
            title={`${candidateName || 'Candidate'}'s 60-Second Video Introduction`}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
};
