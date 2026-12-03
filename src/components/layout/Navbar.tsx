import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAvatarUrl } from '../../lib/avatarHelper';

export const Navbar: React.FC = () => {
  const { user, profile, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const username = profile?.username || user?.username || 'rohankulkarni';
  const avatar = getAvatarUrl(profile?.avatar_url, profile?.full_name || user?.full_name);

  return (
    <header className="no-print bg-white border-b border-border sticky top-0 z-40">
      <div className="max-w-[1128px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        
        {/* Left: Minimal Wordmark */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded bg-brand flex items-center justify-center text-white font-bold text-base tracking-tight shadow-sm">
              C
            </div>
            <span className="text-lg font-bold text-text-primary tracking-tight">
              Caliber
            </span>
          </Link>
        </div>

        {/* Right: Clean Corporate Navigation */}
        <nav className="flex items-center gap-3 sm:gap-6">
          <Link
            to="/coach"
            className="text-xs sm:text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
          >
            AI Coach
          </Link>

          <Link
            to="/directory"
            className="text-xs sm:text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors hidden sm:inline"
          >
            Directory
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/builder"
                className="text-xs sm:text-sm font-semibold text-text-secondary hover:text-brand transition-colors"
              >
                My Dossier
              </Link>

              <Link
                to={`/u/${username}`}
                className="flex items-center gap-2 px-2.5 py-1 rounded-full border border-border hover:border-brand transition-colors"
                title="View my readiness dossier"
              >
                <img
                  src={avatar}
                  alt={user?.full_name || 'User'}
                  className="w-6 h-6 rounded-full object-cover"
                />
                <span className="text-xs font-semibold text-text-primary hidden sm:inline max-w-[100px] truncate">
                  {user?.full_name || username}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                className="text-xs sm:text-sm font-semibold text-text-secondary hover:text-red-600 transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="px-4 py-1.5 text-xs sm:text-sm font-semibold text-brand hover:text-brand-hover hover:bg-brand-light rounded-full border border-brand transition-colors"
              >
                Sign in
              </Link>

              <Link
                to="/register"
                className="px-4 py-1.5 text-xs sm:text-sm font-semibold text-white bg-brand hover:bg-brand-hover rounded-full transition-colors shadow-sm"
              >
                Join now
              </Link>
            </div>
          )}
        </nav>

      </div>
    </header>
  );
};
