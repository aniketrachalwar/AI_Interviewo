import React, { useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Button } from '../ui';

export const PWAInstallBanner: React.FC = () => {
  const { canInstall, promptInstall } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (!canInstall || dismissed) return null;

  return (
    <aside
      aria-label="Install AI Interviewo app"
      className="no-print fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:w-[380px] z-30 pointer-events-none"
    >
      <div className="pointer-events-auto bg-white border border-border rounded-card shadow-popover p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-control bg-brand-light text-brand flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-ink">Install AI Interviewo</p>
              <p className="text-xs text-ink-muted leading-relaxed mt-0.5">
                Keep daily speaking practice and your readiness dossier one tap away.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 inline-flex items-center justify-center text-ink-muted hover:text-ink rounded-control transition-colors"
              aria-label="Dismiss install banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" variant="primary" onClick={promptInstall}>
              Install app
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDismissed(true)}>
              Not now
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
};
