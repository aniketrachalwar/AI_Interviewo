import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  AtSign,
  AlertCircle,
  ArrowRight,
  Briefcase,
  GraduationCap,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/database';
import { Button, Card, Input, Tabs } from '../components/ui';
import { AuthBrandPanel } from '../components/auth/AuthBrandPanel';

export const Register: React.FC = () => {
  const {
    signup,
    loginWithGoogle,
    resendConfirmationEmail,
    isAuthenticated,
    isLoading: authLoading,
    isConfigured,
    authError,
    clearAuthError
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as { from?: string; authRequired?: boolean } | null) || null;
  const redirectTo = routeState?.from || '/builder';

  const [role, setRole] = useState<UserRole>('candidate');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authError) {
      setError(authError);
    }
  }, [authError]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, redirectTo]);

  const handleNameChange = (val: string) => {
    setFullName(val);
    if (!username) {
      const suggested = val.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 20);
      setUsername(suggested);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setError(null);
    setResendMessage(null);

    if (!fullName.trim() || !username.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await signup({
        email,
        password,
        role,
        fullName,
        username
      });

      if (res.success && res.requiresEmailConfirmation) {
        setConfirmationMessage(
          res.message || `We sent a confirmation link to ${email.trim()}. Please verify your email before signing in.`
        );
      } else if (res.success) {
        navigate(redirectTo, { replace: true });
      } else {
        setError(res.error || 'Registration failed.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    clearAuthError();
    setError(null);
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

  const handleResend = async () => {
    setResending(true);
    setError(null);
    setResendMessage(null);
    try {
      const res = await resendConfirmationEmail(email);
      if (res.success) {
        setResendMessage(res.message || 'Confirmation email resent.');
      } else {
        setError(res.error || 'Could not resend confirmation email.');
      }
    } finally {
      setResending(false);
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
              heading="Build your personal readiness before the interview."
              description="Stand out in India and global remote roles with honest coaching, calm presence, and a shareable readiness dossier."
            />
          </div>

          {/* Right: Registration Form Card */}
          <div className="lg:col-span-7 flex items-center justify-center">
            <Card padding="lg" className="w-full max-w-lg space-y-6">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                  Create Account
                </p>
                <h1 className="font-serif text-3xl font-semibold text-ink tracking-tight">
                  {confirmationMessage ? 'Verify your email' : 'Start your AI Interviewo dossier'}
                </h1>
                <p className="text-sm text-ink-muted">
                  {confirmationMessage
                    ? 'One quick confirmation step before signing in to your studio.'
                    : 'Develop clear communication, confidence, and genuine readiness in your own voice.'}
                </p>
              </div>

              {routeState?.authRequired && !error && !confirmationMessage && (
                <div
                  role="status"
                  className="p-3.5 bg-brand-light/80 border border-brand/25 text-ink text-sm rounded-control flex items-start gap-2.5"
                >
                  <ShieldCheck className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                  <span>Create a free account to access AI Interviewo&apos;s coaching studio and dossiers.</span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-status-errorBg border border-status-error/30 text-status-error text-sm rounded-control flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {confirmationMessage ? (
                <div className="space-y-4">
                  <div
                    role="status"
                    className="p-4 bg-status-goodBg border border-status-good/30 text-status-good text-sm rounded-control flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold">Confirmation email sent</p>
                      <p className="text-ink-muted">{confirmationMessage}</p>
                    </div>
                  </div>

                  {resendMessage && (
                    <p className="text-xs text-status-good font-medium">{resendMessage}</p>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link to="/login" state={routeState} className="flex-1">
                      <Button variant="primary" fullWidth>
                        <span>Go to Sign in</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleResend}
                      disabled={resending}
                    >
                      <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
                      <span>{resending ? 'Sending...' : 'Resend link'}</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <span className="block text-sm font-medium text-ink">I am joining as a</span>
                      <Tabs<UserRole>
                        ariaLabel="Account role"
                        fullWidth
                        value={role}
                        onChange={setRole}
                        options={[
                          {
                            value: 'candidate',
                            label: 'Candidate',
                            icon: <GraduationCap className="w-4 h-4" />
                          },
                          {
                            value: 'employer',
                            label: 'Employer',
                            icon: <Briefcase className="w-4 h-4" />
                          }
                        ]}
                      />
                    </div>

                    <Input
                      label="Full Name *"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g. Ananya Sharma"
                      leadingIcon={<User className="w-4 h-4" />}
                    />

                    <Input
                      label="Dossier Handle (/u/:username) *"
                      type="text"
                      required
                      value={username}
                      onChange={(e) =>
                        setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '_'))
                      }
                      placeholder="ananyasharma"
                      className="font-mono"
                      leadingIcon={<AtSign className="w-4 h-4" />}
                      hint={`Your shareable Readiness Dossier will live at /u/${username || 'username'}`}
                    />

                    <Input
                      label="Email address *"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      leadingIcon={<Mail className="w-4 h-4" />}
                    />

                    <Input
                      label="Password *"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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
                      <span>{loading ? 'Creating Dossier...' : 'Create Account & Start'}</span>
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
                        onClick={handleGoogleSignup}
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

              <p className="text-center text-sm text-ink-muted">
                Already have an account?{' '}
                <Link to="/login" state={routeState} className="font-semibold text-brand hover:underline">
                  Sign in
                </Link>
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
