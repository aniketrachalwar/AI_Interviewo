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
      <div className="no-print bg-[#F9F9F8] border border-dashed border-border rounded-lg p-6 text-center text-text-secondary">
        <Video className="w-8 h-8 text-text-muted mx-auto mb-2" />
        <p className="text-xs font-semibold text-text-primary">No 60-Second Video Introduction</p>
        <p className="text-[11px] text-text-secondary mt-1 max-w-sm mx-auto">
          Candidates with a 60-second video elevator pitch earn higher profile strength and increased recruiter engagement.
        </p>
      </div>
    );
  }

  return (
    <div className="video-container bg-white rounded-lg border border-border overflow-hidden">
      <div className="px-4 py-2.5 border-b border-border bg-[#F9F9F8] flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
          <span className="font-semibold text-text-primary">60-Second Video Introduction</span>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-text-secondary hover:text-brand transition-colors text-[11px]"
          title="Open original video"
        >
          <span>View Source</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <div className="relative aspect-video bg-black flex items-center justify-center">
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
