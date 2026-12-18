import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Search, ShieldCheck, X, SlidersHorizontal, MapPin } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { DashboardShell } from '../components/layout/DashboardShell';
import { Avatar } from '../components/ui/Avatar';
import { CompanyMonogram } from '../components/ui/CompanyMonogram';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { MentorCardSkeleton } from '../components/ui/Skeleton';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../lib/router';
import { apiRequest, ApiError } from '../lib/api';
import { DEPARTMENTS, type MentorCard } from '../types';

type SortOption = 'recommended' | 'experience' | 'recent_grad' | 'name';

export function MentorDirectoryPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const [mentors, setMentors] = useState<MentorCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [department, setDepartment] = useState('All');
  const [company, setCompany] = useState('');
  const [skill, setSkill] = useState('');
  const [minExp, setMinExp] = useState('0');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const [requestTarget, setRequestTarget] = useState<MentorCard | null>(null);
  const [reqTopic, setReqTopic] = useState('');
  const [reqTimeline, setReqTimeline] = useState('Next 4 weeks');
  const [reqMessage, setReqMessage] = useState('');
  const [reqBusy, setReqBusy] = useState(false);

  const loadMentors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (department !== 'All') params.set('department', department);
      if (company.trim()) params.set('company', company.trim());
      if (skill.trim()) params.set('skill', skill.trim());
      if (Number(minExp) > 0) params.set('minExperience', minExp);
      if (verifiedOnly) params.set('verifiedOnly', 'true');
      if (availableOnly) params.set('availableOnly', 'true');

      const res = await apiRequest<{ mentors: MentorCard[] }>(`/api/mentors?${params.toString()}`);
      setMentors(res.mentors);
    } catch {
      setMentors([]);
    } finally {
      setLoading(false);
    }
  }, [q, department, company, skill, minExp, verifiedOnly, availableOnly]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadMentors();
    }, 150);
    return () => clearTimeout(t);
  }, [loadMentors]);

  const sortedMentors = useMemo(() => {
    const list = [...mentors];
    if (sortBy === 'experience') {
      list.sort((a, b) => b.experienceYears - a.experienceYears);
    } else if (sortBy === 'recent_grad') {
      list.sort((a, b) => b.graduationYear - a.graduationYear);
    } else if (sortBy === 'name') {
      list.sort((a, b) => a.fullName.localeCompare(b.fullName));
    }
    return list;
  }, [mentors, sortBy]);

  const handleOpenRequestModal = (mentor: MentorCard) => {
    if (!user || user.role !== 'student') {
      navigate(`/mentors/${mentor.userId}`);
      return;
    }
    setRequestTarget(mentor);
    setReqTopic('');
    setReqMessage('');
  };

  const handleQuickRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestTarget) return;
    setReqBusy(true);
    setFeedback(null);
    try {
      await apiRequest('/api/requests', {
        method: 'POST',
        body: JSON.stringify({
          alumniId: requestTarget.userId,
          topic: reqTopic,
          preferredTimeline: reqTimeline,
          message: reqMessage,
        }),
      });
      const msg = `Mentorship request sent to ${requestTarget.fullName}.`;
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      setRequestTarget(null);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to send request.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setReqBusy(false);
    }
  };

  const resetFilters = () => {
    setQ('');
    setDepartment('All');
    setCompany('');
    setSkill('');
    setMinExp('0');
    setVerifiedOnly(false);
    setAvailableOnly(false);
    setSortBy('recommended');
  };

  const hasActiveFilters =
    Boolean(q) ||
    department !== 'All' ||
    Boolean(company) ||
    Boolean(skill) ||
    minExp !== '0' ||
    verifiedOnly ||
    availableOnly;

  const content = (
    <div className="space-y-7">
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

      {/* Signature Interactive Discovery Stage */}
      <section className="relative overflow-hidden glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-white/[0.08] blur-3xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#D1D5DB]">
              Signature Alumni Discovery
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F3F4F6]">
              Search by company, expertise, department, or graduating class
            </h2>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#9CA3AF] shrink-0">
            <div className="font-mono text-sm font-bold text-[#E5E7EB] tabular-nums">
              <AnimatedCounter value={sortedMentors.length} /> {sortedMentors.length === 1 ? 'Mentor' : 'Mentors'} Found
            </div>
          </div>
        </div>

        {/* Large Interactive Search Bar + Sort + Advanced Toggle */}
        <div className="relative flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-[#D1D5DB] absolute left-4 top-3.5" aria-hidden="true" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search alumni by name, designation, company (e.g. Google, AWS, Wipro, TCS), industry, or skill..."
              className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm dark-input"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Sort mentors"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3.5 py-3.5 rounded-xl text-sm font-medium dark-input"
            >
              <option value="recommended">Sort: Verified First</option>
              <option value="experience">Sort: Most Experienced</option>
              <option value="recent_grad">Sort: Recent Graduates</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>

            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-4 py-3.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap ${
                showAdvanced
                  ? 'bg-white/[0.12] border-white/30 text-[#F3F4F6]'
                  : 'bg-white/[0.05] border-white/15 text-[#9CA3AF] hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 text-[#D1D5DB]" aria-hidden="true" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Interactive Department Segmented Tabs */}
        <div className="relative flex flex-wrap items-center gap-1.5 pt-1">
          {['All', ...DEPARTMENTS].map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDepartment(dept)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                department === dept
                  ? 'btn-glow text-[#0B0C0E]'
                  : 'bg-white/[0.05] text-[#9CA3AF] hover:text-white hover:bg-white/[0.1] border border-white/10'
              }`}
            >
              {dept === 'All' ? 'All Departments' : dept}
            </button>
          ))}
        </div>

        {/* Expandable Advanced Filters */}
        {showAdvanced && (
          <div className="relative pt-4 border-t border-white/10 space-y-4 animate-page-enter">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                aria-label="Filter by department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl text-sm dark-input"
              >
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Company (e.g. Google, AWS, Wipro, TCS)"
                className="px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />

              <input
                type="text"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                placeholder="Skill (e.g. PyTorch)"
                className="px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />

              <select
                aria-label="Minimum years of experience"
                value={minExp}
                onChange={(e) => setMinExp(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl text-sm dark-input"
              >
                <option value="0">Any Experience Level</option>
                <option value="3">3+ Years Experience</option>
                <option value="5">5+ Years Experience</option>
                <option value="8">8+ Years Experience</option>
                <option value="10">10+ Years Experience</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="rounded border-white/20 bg-white/5 text-[#D1D5DB] focus:ring-[#D1D5DB]"
                  />
                  <span>Verified alumni only</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.checked)}
                    className="rounded border-white/20 bg-white/5 text-[#D1D5DB] focus:ring-[#D1D5DB]"
                  />
                  <span>Currently accepting requests</span>
                </label>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Portrait-Forward Mentor Discovery Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <MentorCardSkeleton />
          <MentorCardSkeleton />
          <MentorCardSkeleton />
        </div>
      ) : sortedMentors.length === 0 ? (
        <div className="saas-card rounded-2xl p-12 text-center space-y-3">
          <div className="font-display text-lg font-bold text-[#F3F4F6]">
            No mentors match your current filters
          </div>
          <p className="text-sm text-[#9CA3AF] max-w-md mx-auto">
            Try clearing the company, skill, or department filters to view all available alumni mentors.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedMentors.map((mentor) => (
            <article
              key={mentor.userId}
              className="saas-card saas-card-hover rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Upper Atmospheric Portrait Banner */}
                <div className="h-20 bg-gradient-to-r from-[#14161A] via-[#1C1F24] to-[#272B32] relative px-6 flex items-center justify-end border-b border-white/[0.06]">
                  <span
                    className={`text-[11px] font-semibold ${
                      mentor.availableForMentorship ? 'text-emerald-300' : 'text-[#9CA3AF]'
                    }`}
                  >
                    {mentor.availableForMentorship ? 'Open for Mentorship' : 'Waitlist'}
                  </span>
                </div>

                <div className="px-6 pb-5 -mt-9 space-y-4">
                  <div className="flex items-end justify-between gap-3">
                    <div className="ring-4 ring-[#14161A] rounded-2xl bg-[#14161A] inline-block">
                      <Avatar name={mentor.fullName} src={mentor.avatarUrl} size="lg" />
                    </div>
                    <CompanyMonogram company={mentor.company} size="sm" />
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-display text-lg font-bold text-[#F3F4F6] truncate">
                        {mentor.fullName}
                      </h2>
                      {mentor.isVerified && (
                        <ShieldCheck
                          className="w-4 h-4 text-[#E5E7EB] shrink-0"
                          aria-label="Verified Alumni"
                        />
                      )}
                    </div>
                    <div className="text-sm text-zinc-200 font-medium truncate">
                      {mentor.designation}
                    </div>
                    <div className="text-sm text-[#D1D5DB] font-semibold truncate">
                      {mentor.company}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9CA3AF] tabular-nums">
                    <span>{mentor.department}</span>
                    <span aria-hidden="true">·</span>
                    <span>Class of {mentor.graduationYear}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mentor.experienceYears} yrs</span>
                    {mentor.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#6B7280]" aria-hidden="true" />
                          {mentor.location}
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-sm text-zinc-300 line-clamp-2 leading-relaxed">
                    {mentor.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {mentor.skills.slice(0, 4).map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 text-xs font-medium text-[#F3F4F6] bg-white/[0.06] border border-white/10 rounded-md"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-white/[0.08] bg-[#101215]/75 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate(`/mentors/${mentor.userId}`)}
                  className="flex-1 py-2.5 px-3 bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-[#F3F4F6] text-xs font-semibold rounded-lg btn-press whitespace-nowrap"
                >
                  View Profile
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenRequestModal(mentor)}
                  className="flex-1 py-2.5 px-3 btn-glow text-[#0B0C0E] text-xs font-semibold rounded-lg btn-press whitespace-nowrap"
                >
                  Request Mentorship
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Quick Request Mentorship Modal */}
      {requestTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="animate-toast-in bg-[#14161A] border border-white/15 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F3F4F6]">
                  Request Mentorship from {requestTarget.fullName}
                </h3>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  {requestTarget.designation} at {requestTarget.company}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#9CA3AF] hover:bg-white/10 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleQuickRequest} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Topic *</label>
                <input
                  type="text"
                  required
                  value={reqTopic}
                  onChange={(e) => setReqTopic(e.target.value)}
                  placeholder="e.g. Summer Internship Resume & Mock Interview"
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Preferred Timeline
                </label>
                <select
                  value={reqTimeline}
                  onChange={(e) => setReqTimeline(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                >
                  <option value="Next 2 weeks">Next 2 weeks</option>
                  <option value="Next 4 weeks">Next 4 weeks</option>
                  <option value="This semester">This semester</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Introduction Message *
                </label>
                <textarea
                  rows={3}
                  required
                  value={reqMessage}
                  onChange={(e) => setReqMessage(e.target.value)}
                  placeholder="Introduce your academic background and what guidance you are seeking."
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setRequestTarget(null)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-300 border border-white/15 rounded-lg hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reqBusy}
                  className="px-5 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
                >
                  {reqBusy ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  if (user) {
    return (
      <DashboardShell
        title="Mentor Discovery"
        subtitle="Discover verified college alumni across departments, skills, and industries"
        breadcrumb="Network / Mentor Directory"
      >
        {content}
      </DashboardShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <div className="text-xs font-semibold text-[#D1D5DB] mb-1.5">Alumni Network</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F3F4F6]">
            Mentor Discovery
          </h1>
          <p className="text-[#9CA3AF] mt-2 max-w-2xl">
            Search verified alumni mentors by company, technical skills, academic department, and industry experience.
          </p>
        </div>
        {content}
      </main>
      <Footer />
    </div>
  );
}
