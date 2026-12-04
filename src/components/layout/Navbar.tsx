import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAvatarUrl } from '../../lib/avatarHelper';
import { Button } from '../ui';

export const Navbar: React.FC = () => {
  const { user, profile, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const username = profile?.username || user?.username || 'rohankulkarni';
  const avatar = getAvatarUrl(profile?.avatar_url, profile?.full_name || user?.full_name);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="no-print bg-white/95 backdrop-blur-sm border-b border-border sticky top-0 z-40">
      <div className="max-w-caliber mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Wordmark */}
        <Link to="/" className="inline-flex items-center gap-2.5 min-h-[44px] group">
          <div className="w-8 h-8 rounded-[10px] bg-brand flex items-center justify-center text-white font-serif font-semibold text-sm leading-none transition-colors duration-200 group-hover:bg-brand-hover">
            AI
          </div>
          <span className="font-serif text-xl font-semibold text-ink tracking-tight">
            AI Interviewo
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-2">
          <Link
            to="/coach"
            className={`min-h-[44px] px-3.5 inline-flex items-center text-sm font-medium rounded-control transition-colors duration-150 ${
              isActive('/coach')
                ? 'bg-brand-light text-brand font-semibold'
                : 'text-ink-muted hover:text-ink hover:bg-paper'
            }`}
          >
            AI Coach
          </Link>

          <Link
            to="/directory"
            className={`min-h-[44px] px-3.5 inline-flex items-center text-sm font-medium rounded-control transition-colors duration-150 ${
              isActive('/directory')
                ? 'bg-brand-light text-brand font-semibold'
                : 'text-ink-muted hover:text-ink hover:bg-paper'
            }`}
          >
            Directory
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/builder"
                className={`min-h-[44px] px-3.5 inline-flex items-center text-sm font-medium rounded-control transition-colors duration-150 ${
                  isActive('/builder')
                    ? 'bg-brand-light text-brand font-semibold'
                    : 'text-ink-muted hover:text-ink hover:bg-paper'
                }`}
              >
                My Dossier
              </Link>

              <div className="h-5 w-px bg-border mx-1" aria-hidden="true" />

              <Link
                to={`/u/${username}`}
                className="min-h-[44px] inline-flex items-center gap-2.5 px-3 py-1.5 rounded-control border border-border bg-paper/60 hover:border-brand/50 hover:bg-white transition-colors duration-150"
                title="View my readiness dossier"
              >
                <img
                  src={avatar}
                  alt={user?.full_name || 'User'}
                  className="w-7 h-7 rounded-full object-cover border border-border"
                />
                <span className="text-sm font-medium text-ink max-w-[120px] truncate">
                  {user?.full_name || username}
                </span>
              </Link>

              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Sign out
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2.5 pl-2">
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Sign in
                </Button>
              </Link>

              <Link to="/register">
                <Button variant="primary" size="sm">
                  Join now
                </Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-sheet"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-control border border-border bg-white text-ink hover:bg-paper transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Sheet */}
      {mobileOpen && (
        <div
          id="mobile-nav-sheet"
          className="md:hidden bg-white border-t border-border px-4 py-4 space-y-2 shadow-soft"
        >
          <Link
            to="/coach"
            className={`min-h-[44px] px-4 flex items-center text-sm font-medium rounded-control transition-colors ${
              isActive('/coach')
                ? 'bg-brand-light text-brand font-semibold'
                : 'text-ink hover:bg-paper'
            }`}
          >
            AI Coach
          </Link>

          <Link
            to="/directory"
            className={`min-h-[44px] px-4 flex items-center text-sm font-medium rounded-control transition-colors ${
              isActive('/directory')
                ? 'bg-brand-light text-brand font-semibold'
                : 'text-ink hover:bg-paper'
            }`}
          >
            Directory
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/builder"
                className={`min-h-[44px] px-4 flex items-center text-sm font-medium rounded-control transition-colors ${
                  isActive('/builder')
                    ? 'bg-brand-light text-brand font-semibold'
                    : 'text-ink hover:bg-paper'
                }`}
              >
                My Dossier
              </Link>

              <Link
                to={`/u/${username}`}
                className="min-h-[44px] px-4 py-2 flex items-center gap-3 rounded-control border border-border bg-paper"
              >
                <img
                  src={avatar}
                  alt={user?.full_name || 'User'}
                  className="w-7 h-7 rounded-full object-cover border border-border"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">
                    {user?.full_name || username}
                  </p>
                  <p className="text-xs font-mono text-ink-muted truncate">@{username}</p>
                </div>
              </Link>

              <Button
                variant="danger"
                fullWidth
                onClick={handleLogout}
                className="mt-2"
              >
                Sign out
              </Button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border-subtle">
              <Link to="/login" className="block">
                <Button variant="outline" fullWidth>
                  Sign in
                </Button>
              </Link>
              <Link to="/register" className="block">
                <Button variant="primary" fullWidth>
                  Join now
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
