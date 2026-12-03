import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print bg-white border-t border-border py-8 text-xs text-text-secondary">
      <div className="max-w-[1128px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left: Brand Monogram & Copyright */}
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-brand flex items-center justify-center text-white font-bold text-[10px]">
            C
          </div>
          <span className="font-semibold text-text-primary">Caliber</span>
          <span className="text-text-muted">© 2026</span>
        </div>

        {/* Center/Right: Standard Corporate Legal & Help Links */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <Link to="/" className="hover:text-brand hover:underline transition-colors">
            About
          </Link>
          <Link to="/" className="hover:text-brand hover:underline transition-colors">
            Accessibility
          </Link>
          <Link to="/" className="hover:text-brand hover:underline transition-colors">
            User Agreement
          </Link>
          <Link to="/" className="hover:text-brand hover:underline transition-colors">
            Privacy Policy
          </Link>
          <Link to="/" className="hover:text-brand hover:underline transition-colors">
            Cookie Policy
          </Link>
          <Link to="/" className="hover:text-brand hover:underline transition-colors">
            Help Center
          </Link>
        </div>

      </div>
    </footer>
  );
};
