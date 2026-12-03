import React, { useEffect, useRef, useState } from 'react';
import { Video, VideoOff, CheckCircle2, AlertCircle } from 'lucide-react';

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
    <div className="bg-white border border-border rounded-xl p-4 shadow-card space-y-3">
      <div className="flex items-center justify-between pb-2.5 border-b border-border-subtle">
        <div>
          <h3 className="text-xs font-semibold text-text-primary">Presence &amp; Posture Mirror</h3>
          <p className="text-[11px] text-text-secondary">Private local preview—never recorded or uploaded</p>
        </div>
        <button
          type="button"
          onClick={toggleCamera}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
            enabled
              ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
              : 'bg-white text-brand border-brand hover:bg-brand-light'
          }`}
        >
          {enabled ? (
            <>
              <VideoOff className="w-3.5 h-3.5" />
              Turn Off
            </>
          ) : (
            <>
              <Video className="w-3.5 h-3.5" />
              Open Mirror
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-2.5 bg-red-50 border border-red-200 rounded-md text-[11px] text-red-700 flex items-start gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {enabled ? (
        <div className="relative aspect-video bg-[#191919] rounded-lg overflow-hidden border border-border">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover scale-x-[-1]"
          />
          {/* Subtle eye-level framing guide */}
          <div className="absolute inset-x-0 top-1/3 border-t border-dashed border-white/30 pointer-events-none" />
          <span className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded">
            Eye-level guide
          </span>
        </div>
      ) : (
        <div className="aspect-video bg-[#F9F9F8] border border-dashed border-border rounded-lg flex flex-col items-center justify-center p-4 text-center">
          <Video className="w-6 h-6 text-text-muted mb-1.5" />
          <p className="text-xs font-medium text-text-primary">Check your posture &amp; eye contact</p>
          <p className="text-[11px] text-text-secondary mt-0.5">
            Turn on the local mirror to observe how you sit, frame yourself, and hold composure while answering.
          </p>
        </div>
      )}

      <div className="space-y-1.5 pt-1 text-[11px] text-text-secondary">
        <p className="font-semibold text-text-primary">Self-Grooming Presence Checklist:</p>
        <div className="flex items-start gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
          <span><strong>How to sit:</strong> Spine upright, shoulders relaxed—avoid leaning onto one elbow.</span>
        </div>
        <div className="flex items-start gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
          <span><strong>Eye contact:</strong> Address the camera lens during your main point, not the bottom corner.</span>
        </div>
        <div className="flex items-start gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
          <span><strong>Composure:</strong> Take one calm breath before replying; steady pacing projects authority.</span>
        </div>
      </div>
    </div>
  );
};
