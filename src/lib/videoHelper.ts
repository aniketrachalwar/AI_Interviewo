export const DEFAULT_INTRO_VIDEO_URL =
  (import.meta.env.VITE_INTRO_VIDEO_URL || '').trim() ||
  'https://youtu.be/ZU9x1vFx5lI?si=m2HbdpiWayK-5bQs';

export interface ParsedVideo {
  type: 'youtube' | 'loom' | 'vimeo' | 'direct' | 'unknown';
  embedUrl: string;
  isDirectVideo: boolean;
  videoId?: string;
}

export function parseVideoUrl(url?: string): ParsedVideo | null {
  if (!url || typeof url !== 'string' || !url.trim()) return null;
  const trimmed = url.trim();

  // YouTube
  const ytMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/);
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
      isDirectVideo: false,
      videoId: ytMatch[1]
    };
  }

  // Loom
  const loomMatch = trimmed.match(/loom\.com\/(?:share|embed)\/([a-f0-9]+)/i);
  if (loomMatch && loomMatch[1]) {
    return {
      type: 'loom',
      embedUrl: `https://www.loom.com/embed/${loomMatch[1]}`,
      isDirectVideo: false
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      isDirectVideo: false
    };
  }

  // Direct MP4 or WebM video (including local static paths like /videos/...)
  if (trimmed.match(/\.(mp4|webm|ogg)($|\?)/i) || trimmed.startsWith('/')) {
    return {
      type: 'direct',
      embedUrl: trimmed,
      isDirectVideo: true
    };
  }

  // Fallback direct URL if it's an http/https link
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return {
      type: 'direct',
      embedUrl: trimmed,
      isDirectVideo: true
    };
  }

  return null;
}
