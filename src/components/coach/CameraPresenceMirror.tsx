import React, { useEffect, useRef, useState } from 'react';
import { Video, VideoOff, CheckCircle2, AlertCircle, Lock } from 'lucide-react';
import { Card, Button } from '../ui';

export const CameraPresenceMirror: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, []);

  const toggleCamera = async () => {
    if (enabled) {
      stopStream();
      setEnabled(false);
      setError(null);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera preview is not supported in this browser.');
      return;
    }

    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 360 } },
        audio: false
      });
      streamRef.current = stream;
      setEnabled(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setError('Camera permission denied or unavailable. You can still complete coaching via voice or text.');
      setEnabled(false);
    }
  };

  return (
    <Card padding="md" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border-subtle">
        <div>
          <h3 className="text-base font-semibold text-ink">Presence &amp; Posture Mirror</h3>
          <p className="text-xs text-ink-muted flex items-center gap-1.5 mt-0.5">
            <Lock className="w-3.5 h-3.5 text-status-good shrink-0" aria-hidden="true" />
            <span>Stays on your device — never recorded or uploaded</span>
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          variant={enabled ? 'danger' : 'outline'}
          onClick={toggleCamera}
        >
          {enabled ? (
            <>
              <VideoOff className="w-4 h-4" aria-hidden="true" />
              Turn Off
            </>
          ) : (
            <>
              <Video className="w-4 h-4" aria-hidden="true" />
              Open Mirror
            </>
          )}
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 bg-status-errorBg border border-status-error/25 rounded-control text-xs text-status-error flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {enabled ? (
        <div className="relative aspect-video bg-ink rounded-control overflow-hidden border border-border">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover scale-x-[-1]"
          />
          {/* Subtle eye-level framing guide */}
          <div className="absolute inset-x-0 top-1/3 border-t border-dashed border-white/40 pointer-events-none" />
          <span className="absolute bottom-2.5 left-2.5 bg-ink/80 text-white text-xs font-medium px-2.5 py-1 rounded-full">
            Eye-level guide
          </span>
        </div>
      ) : (
        <div className="aspect-video bg-paper border border-dashed border-border-dark rounded-control flex flex-col items-center justify-center p-5 text-center">
          <div className="w-10 h-10 rounded-full bg-white border border-border flex items-center justify-center mb-2.5">
            <Video className="w-5 h-5 text-ink-muted" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-ink">Check your posture &amp; eye contact</p>
          <p className="text-xs text-ink-muted mt-1 max-w-xs leading-relaxed">
            Turn on the local mirror to observe how you sit, frame yourself, and hold composure while answering.
          </p>
        </div>
      )}

      <div className="space-y-2.5 pt-1 text-xs text-ink-muted">
        <p className="text-label uppercase tracking-wider font-semibold text-ink">
          Posture &amp; Presence Checklist
        </p>
        <div className="flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-status-good shrink-0 mt-0.5" aria-hidden="true" />
          <span className="leading-relaxed">
            <strong className="text-ink">How to sit:</strong> Spine upright, shoulders relaxed — avoid leaning onto one elbow.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-status-good shrink-0 mt-0.5" aria-hidden="true" />
          <span className="leading-relaxed">
            <strong className="text-ink">Eye contact:</strong> Address the camera lens during your main point, not the bottom corner.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-status-good shrink-0 mt-0.5" aria-hidden="true" />
          <span className="leading-relaxed">
            <strong className="text-ink">Composure:</strong> Take one calm breath before replying; steady pacing projects authority.
          </span>
        </div>
      </div>
    </Card>
  );
};
