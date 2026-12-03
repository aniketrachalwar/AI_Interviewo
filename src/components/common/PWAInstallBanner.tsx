import React, { useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallBanner: React.FC = () => {
  const { canInstall, promptInstall } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (!canInstall || dismissed) return null;

  return (
    <div className="no-print bg-white border-b border-border px-4 py-2.5">
      <div className="max-w-[1128px] mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-brand-light flex items-center justify-center text-brand">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-text-primary">Install Caliber App</p>
            <p className="text-[11px] text-text-secondary hidden sm:block">
              Add to your home screen for daily communication practice, self-grooming drills, and instant dossier access.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={promptInstall}
            className="px-3 py-1 text-xs font-semibold text-white bg-brand hover:bg-brand-hover rounded-full transition-colors shadow-sm"
          >
            Install
          </button>
          <button
            onClick={() => setDismissed(true)}
            className="p-1 text-text-muted hover:text-text-primary rounded transition-colors"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
