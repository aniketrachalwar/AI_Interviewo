import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldCheck, MapPin, Award, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { Profile } from '../types/database';
import { evaluateEndorsementEligibility, listTalentDirectory } from '../lib/endorsementService';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl, generateInitialsAvatar } from '../lib/avatarHelper';
import { ScoreRing } from '../components/common/ScoreRing';
import { Button, Card, Chip, EmptyState, Input, Select, Skeleton } from '../components/ui';

export const Directory: React.FC = () => {
  const { profile: currentUserProfile, isAuthenticated } = useAuth();

  const [candidates, setCandidates] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [minScore, setMinScore] = useState<number>(0);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const list = await listTalentDirectory();
        setCandidates(list);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const availableSkills = useMemo(() => {
    const counts = new Map<string, number>();
    candidates.forEach((c) => {
      (c.skills || []).forEach((s) => {
        counts.set(s, (counts.get(s) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name]) => name);
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sk = selectedSkill.trim().toLowerCase();

    return candidates.filter((c) => {
      if ((c.profile_strength_score || 0) < minScore) return false;
      if (sk && !(c.skills || []).some((s) => s.toLowerCase().includes(sk))) return false;
      if (q) {
        const hay = `${c.full_name} ${c.username} ${c.headline} ${c.location} ${(c.skills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [candidates, searchQuery, selectedSkill, minScore]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSkill('');
    setMinScore(0);
  };

  return (
    <div className="min-h-screen bg-paper py-8 sm:py-12">
      <div className="max-w-caliber mx-auto px-4 sm:px-6 space-y-6">
        {/* Header Card */}
        <Card padding="lg" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                Merit Directory
              </p>
              <h1 className="font-serif text-3xl font-semibold text-ink tracking-tight">
                Readiness Directory
              </h1>
              <p className="text-sm sm:text-base text-ink-muted max-w-2xl">
                No follower counts or popularity feeds. Candidates appear in order of their verified Readiness Score.
              </p>
            </div>

            {currentUserProfile && (
              <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-control border border-border bg-paper text-sm font-medium text-ink shrink-0">
                <ShieldCheck className="w-4 h-4 text-brand shrink-0" />
                <span>
                  Your Readiness Score:{' '}
                  <strong className="font-serif text-base font-semibold text-brand">
                    {currentUserProfile.profile_strength_score || 0}
                  </strong>
                </span>
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-control bg-paper border border-border-subtle text-xs sm:text-sm text-ink-muted flex items-start sm:items-center gap-2.5">
            <Award className="w-4 h-4 text-amber-warm shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong className="text-ink font-semibold">Merit-gated endorsements:</strong> You can only endorse someone&apos;s skill when your own Readiness Score is strictly higher than theirs.
            </span>
          </div>
        </Card>

        {/* Sticky Filter Bar */}
        <div className="sticky top-[72px] z-20 bg-white/95 backdrop-blur-sm border border-border rounded-card p-4 shadow-soft">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-6">
              <Input
                aria-label="Search candidates"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, role, city, or capability..."
                leadingIcon={<Search className="w-4 h-4" />}
              />
            </div>

            <div className="md:col-span-3">
              <Select
                aria-label="Filter by capability"
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
              >
                <option value="">All Capabilities</option>
                {availableSkills.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-3">
              <Select
                aria-label="Filter by minimum score"
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
              >
                <option value={0}>All Readiness Scores</option>
                <option value={40}>Score 40+ (Foundation)</option>
                <option value={60}>Score 60+ (Coach Evaluated)</option>
                <option value={75}>Score 75+ (Standout Readiness)</option>
              </Select>
            </div>
          </div>
        </div>

        {/* Directory Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-busy="true" aria-label="Loading dossiers">
            {[1, 2, 3, 4].map((idx) => (
              <Card key={idx} padding="md" className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <Skeleton className="w-14 h-14 rounded-full shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-28" />
                      <Skeleton className="h-3 w-36" />
                    </div>
                  </div>
                  <Skeleton className="w-14 h-14 rounded-full shrink-0" />
                </div>
                <Skeleton className="h-4 w-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              </Card>
            ))}
          </div>
        ) : filteredCandidates.length === 0 ? (
          <EmptyState
            icon={<Search className="w-5 h-5" />}
            title="No matching dossiers found"
            description="Try clearing your capability filter or lowering the minimum readiness score."
            action={
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredCandidates.map((candidate) => {
              const avatar = getAvatarUrl(candidate.avatar_url, candidate.full_name);
              const eligibility = evaluateEndorsementEligibility(
                isAuthenticated ? currentUserProfile : null,
                candidate
              );
              const candidateHandle = candidate.username || candidate.id;
              const displayHandle = candidate.username || `user_${candidate.id.slice(0, 6)}`;
              const isSelf =
                currentUserProfile?.id === candidate.id ||
                (Boolean(currentUserProfile?.username) &&
                  Boolean(candidate.username) &&
                  currentUserProfile!.username.toLowerCase() === candidate.username.toLowerCase());

              return (
                <Card
                  key={candidate.id}
                  padding="md"
                  hoverLift
                  className="flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <img
                          src={avatar}
                          alt={candidate.full_name}
                          className="w-14 h-14 rounded-full border border-border object-cover shrink-0 bg-paper"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = generateInitialsAvatar(
                              candidate.full_name
                            );
                          }}
                        />
                        <div className="min-w-0">
                          <Link
                            to={`/u/${candidateHandle}`}
                            className="font-serif text-lg font-semibold text-ink hover:text-brand transition-colors block truncate"
                          >
                            {candidate.full_name || 'Member'}
                          </Link>
                          <p className="text-xs font-mono text-ink-muted truncate">
                            @{displayHandle}
                          </p>
                          {candidate.location && (
                            <p className="text-xs text-ink-muted flex items-center gap-1 mt-1 truncate">
                              <MapPin className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{candidate.location}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <ScoreRing
                        score={candidate.profile_strength_score || 0}
                        size="sm"
                        className="shrink-0"
                      />
                    </div>

                    {candidate.headline && (
                      <p className="text-sm text-ink leading-relaxed line-clamp-2">
                        {candidate.headline}
                      </p>
                    )}

                    {candidate.skills && candidate.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {candidate.skills.slice(0, 4).map((skill, idx) => (
                          <Chip key={idx} variant="neutral">
                            {skill}
                          </Chip>
                        ))}
                        {candidate.skills.length > 4 && (
                          <Chip variant="outline">+{candidate.skills.length - 4} more</Chip>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Merit Status + Open Dossier */}
                  <div className="pt-3.5 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs">
                      {isSelf ? (
                        <span className="text-ink-muted font-medium">Your Readiness Dossier</span>
                      ) : eligibility.eligible ? (
                        <span className="inline-flex items-center gap-1.5 text-status-good font-semibold">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          Eligible to endorse
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1.5 text-ink-muted"
                          title={eligibility.reason}
                        >
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          {isAuthenticated
                            ? 'Your score must be higher to endorse'
                            : 'Sign in to endorse'}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/u/${candidateHandle}`}
                      className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors shrink-0"
                    >
                      <span>Open Dossier</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
