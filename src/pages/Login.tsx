import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Input } from '../components/ui';
import { AuthBrandPanel } from '../components/auth/AuthBrandPanel';

type LoginMode = 'signin' | 'forgot' | 'recovery';

export const Login: React.FC = () => {
  const {
    login,
    loginWithGoogle,
    resendConfirmationEmail,
    sendPasswordReset,
    updatePassword,
    isAuthenticated,
    isLoading: authLoading,
    isConfigured,
    authError,
    clearAuthError,
    isPasswordRecovery,
    clearPasswordRecovery
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as { from?: string; authRequired?: boolean } | null) || null;
  const redirectTo = routeState?.from || '/builder';

  const [mode, setMode] = useState<LoginMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isPasswordRecovery) {
      setMode('recovery');
    }
  }, [isPasswordRecovery]);

  useEffect(() => {
    if (authError) {
      setError(authError);
    }
  }, [authError]);

  useEffect(() => {
    if (!authLoading && isAuthenticated && !isPasswordRecovery && mode !== 'recovery') {
      navigate(redirectTo, { replace: true });
    }
  }, [authLoading, isAuthenticated, isPasswordRecovery, mode, navigate, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setInfoMessage(null);
    setNeedsConfirmation(false);

    if (!email.trim() || !password) {
      setError('Please provide your email and password.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await login(email, password);
      if (res.success) {
        navigate(redirectTo, { replace: true });
      } else {
        setError(res.error || 'Failed to sign in. Please verify your credentials.');
        if (res.code === 'email_not_confirmed') {
          setNeedsConfirmation(true);
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    clearAuthError();
    setError(null);
    setInfoMessage(null);
    setNeedsConfirmation(false);
    setGoogleLoading(true);
    try {
      const res = await loginWithGoogle(redirectTo);
      if (!res.success) {
        setError(res.error || 'Unable to start Google sign-in.');
        setGoogleLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed.');
      setGoogleLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!email.trim()) {
      setError('Please enter your email address above first.');
      return;
    }
    setResending(true);
    setError(null);
    setInfoMessage(null);
    try {
      const res = await resendConfirmationEmail(email);
      if (res.success) {
        setInfoMessage(res.message || 'Verification email sent. Please check your inbox.');
        setNeedsConfirmation(false);
      } else {
        setError(res.error || 'Could not resend verification email.');
      }
    } finally {
      setResending(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setError(null);
    setInfoMessage(null);
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await sendPasswordReset(email);
      if (res.success) {
        setInfoMessage(res.message || 'Password reset email sent.');
      } else {
        setError(res.error || 'Could not send password reset email.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await updatePassword(newPassword);
      if (res.success) {
        setInfoMessage(res.message || 'Password updated.');
        setMode('signin');
        navigate(redirectTo, { replace: true });
      } else {
        setError(res.error || 'Could not update password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const busy = loading || googleLoading;

  return (
    <div className="min-h-[85vh] bg-paper py-10 sm:py-14 px-4 sm:px-6 flex items-center">
      <div className="max-w-caliber mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Calm Brand Panel */}
          <div className="lg:col-span-5 hidden lg:flex">
            <AuthBrandPanel
              heading="Return to your practice and dossier."
              description="Continue sharpening your reasoning, composure, and clarity across every session."
            />
          </div>

          {/* Right: Sign In Form Card */}
          <div className="lg:col-span-7 flex items-center justify-center">
            <Card padding="lg" className="w-full max-w-lg space-y-6">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                  {mode === 'forgot'
                    ? 'Account Recovery'
                    : mode === 'recovery'
                    ? 'Set New Password'
                    : 'Welcome Back'}
                </p>
                <h1 className="font-serif text-3xl font-semibold text-ink tracking-tight">
                  {mode === 'forgot'
                    ? 'Reset your password'
                    : mode === 'recovery'
                    ? 'Choose a new password'
                    : 'Sign in to AI Interviewo'}
                </h1>
                <p className="text-sm text-ink-muted">
                  {mode === 'forgot'
                    ? 'Enter your email and we will send a link to reset your password.'
                    : mode === 'recovery'
                    ? 'Enter a new password for your AI Interviewo account.'
                    : 'Access your readiness dossier, coaching sessions, and peer endorsements.'}
                </p>
              </div>

              {mode === 'signin' && routeState?.authRequired && !error && !infoMessage && (
                <div
                  role="status"
                  className="p-3.5 bg-brand-light/80 border border-brand/25 text-ink text-sm rounded-control flex items-start gap-2.5"
                >
                  <ShieldCheck className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                  <span>Please sign in or create an account to use AI Interviewo.</span>
                </div>
              )}

              {infoMessage && (
                <div
                  role="status"
                  className="p-3.5 bg-status-goodBg border border-status-good/30 text-status-good text-sm rounded-control flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-status-errorBg border border-status-error/30 text-status-error text-sm rounded-control space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                  {needsConfirmation && (
                    <button
                      type="button"
                      onClick={handleResendConfirmation}
                      disabled={resending}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold underline hover:no-underline disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                      <span>{resending ? 'Sending verification link...' : 'Resend verification email'}</span>
                    </button>
                  )}
                </div>
              )}

              {mode === 'recovery' ? (
                <form onSubmit={handleRecoverySubmit} className="space-y-4">
                  <Input
                    label="New Password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    leadingIcon={<Lock className="w-4 h-4" />}
                    trailingElement={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-ink-muted hover:text-ink rounded-control transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    }
                  />
                  <Button type="submit" variant="primary" fullWidth disabled={busy}>
                    <span>{loading ? 'Updating password...' : 'Update Password'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      clearPasswordRecovery();
                      setMode('signin');
                      setError(null);
                    }}
                    className="w-full text-center text-sm text-ink-muted hover:text-ink"
                  >
                    Cancel and return to sign in
                  </button>
                </form>
              ) : mode === 'forgot' ? (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <Input
                    label="Email address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    leadingIcon={<Mail className="w-4 h-4" />}
                  />
                  <Button type="submit" variant="primary" fullWidth disabled={busy}>
                    <span>{loading ? 'Sending reset link...' : 'Send Reset Link'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setError(null);
                      setInfoMessage(null);
                    }}
                    className="w-full text-center text-sm font-medium text-brand hover:underline"
                  >
                    Back to sign in
                  </button>
                </form>
              ) : (
                <>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                      label="Email address"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      leadingIcon={<Mail className="w-4 h-4" />}
                    />

                    <div className="space-y-1.5">
                      <Input
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        leadingIcon={<Lock className="w-4 h-4" />}
                        trailingElement={
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-ink-muted hover:text-ink rounded-control transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        }
                      />
                      {isConfigured && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setMode('forgot');
                              setError(null);
                              setInfoMessage(null);
                              setNeedsConfirmation(false);
                            }}
                            className="text-xs font-medium text-brand hover:underline"
                          >
                            Forgot password?
                          </button>
                        </div>
                      )}
                    </div>

                    <Button type="submit" variant="primary" fullWidth disabled={busy}>
                      <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </form>

                  {isConfigured && (
                    <div className="space-y-4">
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-border-subtle" />
                        </div>
                        <div className="relative flex justify-center text-xs">
                          <span className="bg-white px-3 text-ink-muted">Or continue with</span>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        fullWidth
                        disabled={busy}
                        onClick={handleGoogleLogin}
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>{googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
                      </Button>
                    </div>
                  )}
                </>
              )}

              <p className="text-center text-sm text-ink-muted pt-1 border-t border-border-subtle">
                New to AI Interviewo?{' '}
                <Link
                  to="/register"
                  state={routeState}
                  className="font-semibold text-brand hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
