import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print bg-paper border-t border-border py-10 text-sm text-ink-muted">
      <div className="max-w-caliber mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left: Calm Wordmark & Copyright */}
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-[7px] bg-brand flex items-center justify-center text-white font-serif font-semibold text-[10px] leading-none">
            AI
          </div>
          <span className="font-serif font-semibold text-ink">AI Interviewo</span>
          <span className="text-xs text-ink-muted">© 2026</span>
        </div>

        {/* Center/Right: Standard Legal & Help Links */}
        <nav aria-label="Footer links" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs">
          <Link to="/" className="min-h-[44px] inline-flex items-center hover:text-brand transition-colors">
            About
          </Link>
          <Link to="/" className="min-h-[44px] inline-flex items-center hover:text-brand transition-colors">
            Accessibility
          </Link>
          <Link to="/" className="min-h-[44px] inline-flex items-center hover:text-brand transition-colors">
            User Agreement
          </Link>
          <Link to="/" className="min-h-[44px] inline-flex items-center hover:text-brand transition-colors">
            Privacy Policy
          </Link>
          <Link to="/" className="min-h-[44px] inline-flex items-center hover:text-brand transition-colors">
            Cookie Policy
          </Link>
          <Link to="/" className="min-h-[44px] inline-flex items-center hover:text-brand transition-colors">
            Help Center
          </Link>
        </nav>
      </div>
    </footer>
  );
};
