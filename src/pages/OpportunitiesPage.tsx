import React, { useEffect, useState, useCallback } from 'react';
import { Search, MapPin, ShieldCheck, Clock, X, Briefcase } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { DashboardShell } from '../components/layout/DashboardShell';
import { CompanyMonogram } from '../components/ui/CompanyMonogram';
import { StatusText } from '../components/ui/StatusBadge';
import { MentorCardSkeleton } from '../components/ui/Skeleton';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../lib/router';
import { apiRequest, ApiError } from '../lib/api';
import { DEPARTMENTS, type OpportunityItem } from '../types';

export function OpportunitiesPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('All');
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const [activeOpp, setActiveOpp] = useState<OpportunityItem | null>(null);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [resumeLink, setResumeLink] = useState('');
  const [applyBusy, setApplyBusy] = useState(false);

  const [showPostForm, setShowPostForm] = useState(false);
  const [postForm, setPostForm] = useState({
    title: '',
    company: '',
    type: 'internship',
    location: '',
    mode: 'hybrid',
    department: DEPARTMENTS[0],
    skillsRequired: '',
    stipendOrSalary: '',
    deadline: '2027-03-15',
    description: '',
  });
  const [posting, setPosting] = useState(false);

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (typeFilter !== 'all') params.set('type', typeFilter);
      if (modeFilter !== 'all') params.set('mode', modeFilter);
      if (deptFilter !== 'All') params.set('department', deptFilter);

      const res = await apiRequest<{ opportunities: OpportunityItem[] }>(
        `/api/opportunities?${params.toString()}`
      );
      setOpportunities(res.opportunities);
      if (res.opportunities.length > 0) {
        setActiveOpp((prev) => {
          if (prev) {
            return res.opportunities.find((o) => o._id === prev._id) || res.opportunities[0];
          }
          return res.opportunities[0];
        });
      } else {
        setActiveOpp(null);
      }
    } catch {
      setOpportunities([]);
      setActiveOpp(null);
    } finally {
      setLoading(false);
    }
  }, [q, typeFilter, modeFilter, deptFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadOpportunities();
    }, 150);
    return () => clearTimeout(t);
  }, [loadOpportunities]);

  const handleApply = async (e: React.FormEvent, oppId: string) => {
    e.preventDefault();
    setApplyBusy(true);
    setFeedback(null);
    try {
      await apiRequest(`/api/opportunities/${oppId}/apply`, {
        method: 'POST',
        body: JSON.stringify({ coverNote, resumeLink }),
      });
      setCoverNote('');
      setResumeLink('');
      const msg = 'Application submitted to alumni poster.';
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadOpportunities();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to submit application.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setApplyBusy(false);
    }
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setPosting(true);
    setFeedback(null);
    try {
      await apiRequest('/api/opportunities', {
        method: 'POST',
        body: JSON.stringify(postForm),
      });
      setShowPostForm(false);
      setPostForm({
        title: '',
        company: '',
        type: 'internship',
        location: '',
        mode: 'hybrid',
        department: DEPARTMENTS[0],
        skillsRequired: '',
        stipendOrSalary: '',
        deadline: '2027-03-15',
        description: '',
      });
      const msg = 'Opportunity published to the career board.';
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadOpportunities();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to publish opportunity.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setPosting(false);
    }
  };

  const toggleStatus = async (opp: OpportunityItem) => {
    const nextStatus = opp.status === 'active' ? 'closed' : 'active';
    try {
      await apiRequest(`/api/opportunities/${opp._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      const msg = `Listing marked as ${nextStatus}.`;
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadOpportunities();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to update listing.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    }
  };

  const renderDetailPanel = (opp: OpportunityItem, isMobile = false) => (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <CompanyMonogram company={opp.company} size="lg" />
          <div>
            <div className="text-xs font-semibold text-[#D1D5DB] capitalize">
              {opp.type} · {opp.mode} · {opp.department}
            </div>
            <h3 className="font-display text-xl font-bold text-[#F3F4F6] mt-0.5">
              {opp.title}
            </h3>
            <div className="text-sm text-zinc-300 font-medium mt-0.5 tabular-nums">
              {opp.company} · {opp.location}
              {opp.stipendOrSalary ? ` · ${opp.stipendOrSalary}` : ''}
            </div>
          </div>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileModalOpen(false)}
            aria-label="Close details modal"
            className="p-1.5 rounded-lg text-[#9CA3AF] hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="text-xs text-[#9CA3AF] flex flex-wrap items-center gap-3 tabular-nums pb-4 border-b border-white/10">
        <span>Deadline: {opp.deadline}</span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1">
          Posted by {opp.posterName}
          {opp.posterVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#E5E7EB]" aria-hidden="true" />}
        </span>
        <span aria-hidden="true">·</span>
        <span>{opp.applicantCount} applicants</span>
        <span aria-hidden="true">·</span>
        <StatusText status={opp.status} />
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#F3F4F6]">Role Overview</div>
        <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
          {opp.description}
        </p>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#F3F4F6]">Required Skills</div>
        <div className="flex flex-wrap gap-1.5">
          {opp.skillsRequired.map((s) => (
            <span
              key={s}
              className="px-2.5 py-1 text-xs font-medium text-[#F3F4F6] bg-white/[0.06] border border-white/10 rounded-md"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {(user?.role === 'admin' || (user?.role === 'alumni' && opp.postedBy === user._id)) && (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => toggleStatus(opp)}
            className="px-4 py-2 text-xs font-semibold border border-white/15 text-[#F3F4F6] hover:bg-white/10 rounded-lg btn-press"
          >
            {opp.status === 'active' ? 'Close Listing' : 'Reopen Listing'}
          </button>
        </div>
      )}

      {!user && opp.status === 'active' && (
        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs text-[#9CA3AF]">
            Sign in with a student account to submit your application.
          </span>
          <button
            type="button"
            onClick={() => {
              setMobileModalOpen(false);
              navigate('/login');
            }}
            className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
          >
            Sign In to Apply
          </button>
        </div>
      )}

      {user?.role === 'student' && opp.status === 'active' && (
        <div className="pt-4 border-t border-white/10">
          {opp.hasApplied ? (
            <div className="p-3.5 bg-emerald-500/15 border border-emerald-400/30 rounded-xl text-xs font-semibold text-emerald-200">
              Your application has been submitted to {opp.posterName}.
            </div>
          ) : (
            <form onSubmit={(e) => handleApply(e, opp._id)} className="space-y-3">
              <div className="text-sm font-bold text-[#F3F4F6]">Apply for this Opportunity</div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Cover Note (min 10 chars) *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Summarize relevant projects, coursework, or experience..."
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Resume / Portfolio URL (optional)
                </label>
                <input
                  type="url"
                  value={resumeLink}
                  onChange={(e) => setResumeLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <button
                type="submit"
                disabled={applyBusy}
                className="px-5 py-2.5 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
              >
                {applyBusy ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          )}
        </div>
      )}

      {opp.applicants && opp.applicants.length > 0 && (
        <div className="pt-4 border-t border-white/10 space-y-2">
          <div className="text-xs font-bold text-[#F3F4F6]">
            Applicants ({opp.applicants.length})
          </div>
          <div className="divide-y divide-white/10">
            {opp.applicants.map((app) => (
              <div key={app.studentId} className="py-2.5 text-xs">
                <div className="font-semibold text-[#F3F4F6]">
                  {app.studentName} · {app.studentEmail}
                </div>
                <div className="text-[#9CA3AF] mt-0.5">{app.coverNote}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const inner = (
    <div className="space-y-6">
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

      {(user?.role === 'alumni' || user?.role === 'admin') && showPostForm && (
        <section className="saas-card rounded-2xl p-6 animate-page-enter">
          <h2 className="font-display text-lg font-bold text-[#F3F4F6] mb-4">
            Post Internship or Job Opportunity
          </h2>
          <form onSubmit={handlePost} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Role Title *</label>
                <input
                  type="text"
                  required
                  value={postForm.title}
                  onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                  placeholder="Software Engineering Intern"
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Company *</label>
                <input
                  type="text"
                  required
                  value={postForm.company}
                  onChange={(e) => setPostForm({ ...postForm, company: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Role Type *</label>
                <select
                  value={postForm.type}
                  onChange={(e) => setPostForm({ ...postForm, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                >
                  <option value="internship">Internship</option>
                  <option value="full-time">Full-Time</option>
                  <option value="part-time">Part-Time</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Location *</label>
                <input
                  type="text"
                  required
                  value={postForm.location}
                  onChange={(e) => setPostForm({ ...postForm, location: e.target.value })}
                  placeholder="San Francisco, CA"
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Work Mode</label>
                <select
                  value={postForm.mode}
                  onChange={(e) => setPostForm({ ...postForm, mode: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                >
                  <option value="hybrid">Hybrid</option>
                  <option value="remote">Remote</option>
                  <option value="onsite">Onsite</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Department</label>
                <select
                  value={postForm.department}
                  onChange={(e) => setPostForm({ ...postForm, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Stipend / Compensation
                </label>
                <input
                  type="text"
                  value={postForm.stipendOrSalary}
                  onChange={(e) => setPostForm({ ...postForm, stipendOrSalary: e.target.value })}
                  placeholder="$7,500 / month"
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Deadline *</label>
                <input
                  type="date"
                  required
                  value={postForm.deadline}
                  onChange={(e) => setPostForm({ ...postForm, deadline: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={postForm.skillsRequired}
                  onChange={(e) => setPostForm({ ...postForm, skillsRequired: e.target.value })}
                  placeholder="TypeScript, Python, SQL"
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Role Description *</label>
              <textarea
                rows={3}
                required
                value={postForm.description}
                onChange={(e) => setPostForm({ ...postForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg text-sm dark-input"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowPostForm(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-300 border border-white/15 rounded-lg hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={posting}
                className="px-5 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
              >
                {posting ? 'Publishing...' : 'Publish Opportunity'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Category Navigation Tabs + Search & Mode Filters */}
      <section className="saas-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0C0E] border border-white/10 rounded-xl">
            {[
              { id: 'all', label: 'All Roles' },
              { id: 'internship', label: 'Internships' },
              { id: 'full-time', label: 'Full-Time' },
              { id: 'part-time', label: 'Part-Time' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                  typeFilter === tab.id ? 'btn-glow text-[#0B0C0E]' : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-xs text-[#9CA3AF] tabular-nums">
            Showing {opportunities.length} {opportunities.length === 1 ? 'opening' : 'openings'}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#D1D5DB] absolute left-3 top-2.5" aria-hidden="true" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, company, skill..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm dark-input"
            />
          </div>
          <select
            aria-label="Filter by work mode"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-sm dark-input"
          >
            <option value="all">All Work Modes</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">Onsite</option>
          </select>
          <select
            aria-label="Filter by department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-sm dark-input"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Split Master-Detail Discovery Board */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MentorCardSkeleton />
          <MentorCardSkeleton />
        </div>
      ) : opportunities.length === 0 ? (
        <div className="saas-card rounded-2xl p-12 text-center space-y-3">
          <div className="font-display text-base font-bold text-[#F3F4F6]">
            No opportunities match your filters
          </div>
          <p className="text-sm text-[#9CA3AF]">Reset filters to explore all open roles.</p>
          <button
            type="button"
            onClick={() => {
              setQ('');
              setTypeFilter('all');
              setModeFilter('all');
              setDeptFilter('All');
            }}
            className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Master List */}
          <div className="lg:col-span-5 space-y-3">
            {opportunities.map((opp) => {
              const isActive = activeOpp?._id === opp._id;
              return (
                <button
                  key={opp._id}
                  type="button"
                  onClick={() => {
                    setActiveOpp(opp);
                    if (window.innerWidth < 1024) {
                      setMobileModalOpen(true);
                    }
                  }}
                  className={`w-full text-left rounded-2xl p-5 border transition-all duration-150 ${
                    isActive
                      ? 'bg-[#181A1F] border-white/40 shadow-[0_0_24px_-12px_rgba(255,255,255,0.28)]'
                      : 'saas-card hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <CompanyMonogram company={opp.company} size="md" />
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-[#D1D5DB] capitalize">
                          {opp.type} · {opp.mode}
                        </div>
                        <h2 className="font-display text-base font-bold text-[#F3F4F6] truncate mt-0.5">
                          {opp.title}
                        </h2>
                        <div className="text-xs font-medium text-[#9CA3AF]">{opp.company}</div>
                      </div>
                    </div>
                    <StatusText status={opp.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9CA3AF] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                      {opp.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                      Due {opp.deadline}
                    </span>
                    {opp.hasApplied && (
                      <span className="text-emerald-300 font-semibold">Applied</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Inline Detail Panel (Desktop) */}
          <div className="hidden lg:block lg:col-span-7 glass-panel rounded-3xl p-7 sticky top-24">
            {activeOpp ? (
              renderDetailPanel(activeOpp, false)
            ) : (
              <div className="py-12 text-center text-sm text-[#9CA3AF]">
                <Briefcase className="w-8 h-8 text-[#D1D5DB] mx-auto mb-2" />
                Select an opportunity on the left to inspect details and apply.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Detail Modal */}
      {mobileModalOpen && activeOpp && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="animate-toast-in bg-[#14161A] border border-white/15 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            {renderDetailPanel(activeOpp, true)}
          </div>
        </div>
      )}
    </div>
  );

  if (user) {
    return (
      <DashboardShell
        title="Career Opportunities"
        subtitle="Internships, part-time roles, and full-time openings shared by alumni"
        breadcrumb="Career Board / Opportunities"
        actions={
          user.role === 'alumni' || user.role === 'admin' ? (
            <button
              type="button"
              onClick={() => setShowPostForm((prev) => !prev)}
              className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press whitespace-nowrap"
            >
              {showPostForm ? 'Close Form' : 'Post Opportunity'}
            </button>
          ) : null
        }
      >
        {inner}
      </DashboardShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <div className="text-xs font-semibold text-[#D1D5DB] mb-1.5">Career Board</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F3F4F6]">
            Career Opportunities
          </h1>
          <p className="text-[#9CA3AF] mt-1.5">
            Direct internship and full-time openings shared by alumni across industries.
          </p>
        </div>
        {inner}
      </main>
      <Footer />
    </div>
  );
}
