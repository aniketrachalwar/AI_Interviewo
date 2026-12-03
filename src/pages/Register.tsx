import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, AtSign, AlertCircle, ArrowRight, Briefcase, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/database';

export const Register: React.FC = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('candidate');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (val: string) => {
    setFullName(val);
    if (!username) {
      const suggested = val.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 20);
      setUsername(suggested);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !username || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await signup({
        email,
        password,
        role,
        fullName,
        username
      });

      if (res.success) {
        navigate('/builder');
      } else {
        setError(res.error || 'Registration failed.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 bg-canvas">
      <div className="max-w-md w-full space-y-6 bg-white border border-border p-8 rounded-xl shadow-card">
        
        {/* Wordmark */}
        <div className="text-center space-y-2">
          <div className="w-9 h-9 rounded bg-brand flex items-center justify-center text-white font-bold text-base tracking-tight mx-auto shadow-sm">
            C
          </div>
          <h2 className="text-xl font-bold text-text-primary tracking-tight">Create your Caliber account</h2>
          <p className="text-xs text-text-secondary">
            Build your authentic presence, communication clarity, and career readiness.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Role Toggle */}
          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1.5">I am joining as a:</label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#F4F2EE] rounded-lg border border-border-subtle">
              <button
                type="button"
                onClick={() => setRole('candidate')}
                className={`py-1.5 px-3 rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                  role === 'candidate'
                    ? 'bg-white text-brand shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Candidate
              </button>
              <button
                type="button"
                onClick={() => setRole('employer')}
                className={`py-1.5 px-3 rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                  role === 'employer'
                    ? 'bg-white text-brand shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                Employer
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">Full Name *</label>
            <div className="relative">
              <User className="w-4 h-4 text-text-muted absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Ananya Sharma"
                className="w-full pl-9 pr-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Dossier Handle (/u/:username) *
            </label>
            <div className="relative">
              <AtSign className="w-4 h-4 text-text-muted absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '_'))}
                placeholder="ananyasharma"
                className="w-full pl-9 pr-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand font-mono text-text-primary"
              />
            </div>
            <p className="text-[10px] text-text-muted mt-1">Your shareable Readiness Dossier will live at /u/{username || 'username'}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">Email address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-text-muted absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-text-muted absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-9 pr-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-brand hover:bg-brand-hover rounded-full transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            {loading ? 'Creating Dossier...' : 'Create Account & Start'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};
