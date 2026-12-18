import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  Calendar,
  Briefcase,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { DashboardShell } from '../components/layout/DashboardShell';
import { Avatar } from '../components/ui/Avatar';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { StatusText } from '../components/ui/StatusBadge';
import { ListRowSkeleton } from '../components/ui/Skeleton';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../lib/router';
import { apiRequest, ApiError } from '../lib/api';
import { DEPARTMENTS, type AlumniProfile } from '../types';

interface AlumniDashboardData {
  stats: {
    pendingRequests: number;
    activeMentees: number;
    upcomingSessions: number;
    postedOpportunities: number;
  };
  profile: AlumniProfile | null;
  incomingRequests: Array<{
    _id: string;
    topic: string;
    message: string;
    status: 'pending' | 'accepted' | 'rejected' | 'completed';
    studentName: string;
    studentDepartment: string;
    studentGradYear: number;
  }>;
  upcomingSessions: Array<{
    _id: string;
    title: string;
    scheduledDate: string;
    scheduledTime: string;
    studentName: string;
    studentDepartment: string;
  }>;
  myOpportunities: Array<{
    _id: string;
    title: string;
    company: string;
    type: string;
    status: 'active' | 'closed';
    deadline: string;
    applicantCount: number;
  }>;
}

export function AlumniDashboardPage() {
  const { user, refreshMe } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();
  const [data, setData] = useState<AlumniDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [showPostOpp, setShowPostOpp] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const [saving, setSaving] = useState(false);
  const [postingOpp, setPostingOpp] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    department: DEPARTMENTS[0],
    graduationYear: '2018',
    company: '',
    designation: '',
    industry: 'Technology',
    experienceYears: '5',
    location: '',
    skills: '',
    availabilitySlots: '',
    bio: '',
    careerAdvice: '',
    availableForMentorship: true,
    linkedinUrl: '',
  });

  const [oppForm, setOppForm] = useState({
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

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<AlumniDashboardData>('/api/alumni/dashboard');
      setData(res);
      if (res.profile && user) {
        setForm({
          fullName: user.fullName,
          department: res.profile.department,
          graduationYear: String(res.profile.graduationYear),
          company: res.profile.company,
          designation: res.profile.designation,
          industry: res.profile.industry,
          experienceYears: String(res.profile.experienceYears),
          location: res.profile.location,
          skills: res.profile.skills.join(', '),
          availabilitySlots: res.profile.availabilitySlots.join(', '),
          bio: res.profile.bio,
          careerAdvice: res.profile.careerAdvice,
          availableForMentorship: res.profile.availableForMentorship,
          linkedinUrl: res.profile.linkedinUrl,
        });
        setOppForm((prev) => ({
          ...prev,
          company: prev.company || res.profile?.company || '',
          department: res.profile?.department || prev.department,
        }));
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Unable to load alumni dashboard.',
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'alumni') {
      void loadDashboard();
    }
  }, [user, loadDashboard]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await apiRequest('/api/alumni/profile', {
        method: 'PUT',
        body: JSON.stringify({
          ...form,
          graduationYear: Number(form.graduationYear),
          experienceYears: Number(form.experienceYears),
        }),
      });
      await refreshMe();
      await loadDashboard();
      setEditingProfile(false);
      showToast('success', 'Alumni mentor profile updated.');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to update profile.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handlePublishOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostingOpp(true);
    setFeedback(null);
    try {
      await apiRequest('/api/opportunities', {
        method: 'POST',
        body: JSON.stringify(oppForm),
      });
      setShowPostOpp(false);
      setOppForm({
        title: '',
        company: data?.profile?.company || '',
        type: 'internship',
        location: '',
        mode: 'hybrid',
        department: data?.profile?.department || DEPARTMENTS[0],
        skillsRequired: '',
        stipendOrSalary: '',
        deadline: '2027-03-15',
        description: '',
      });
      showToast('success', 'Opportunity published to the career board.');
      await loadDashboard();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to post opportunity.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setPostingOpp(false);
    }
  };

  const quickRespond = async (requestId: string, status: 'accepted' | 'rejected') => {
    try {
      await apiRequest(`/api/requests/${requestId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          alumniNote:
            status === 'accepted'
              ? 'Request accepted. Feel free to schedule a mentoring session.'
              : 'Unable to accommodate additional mentees this week.',
        }),
      });
      showToast(
        'success',
        status === 'accepted' ? 'Mentorship request accepted.' : 'Mentorship request declined.'
      );
      await loadDashboard();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not update request.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    }
  };

  return (
    <DashboardShell
      title={`Welcome, ${user?.fullName || 'Alumni Mentor'}`}
      subtitle="Review student mentorship requests, host 1-on-1 sessions, and publish direct internship openings"
      breadcrumb="Alumni Workspace / Overview"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowPostOpp((prev) => !prev);
              setEditingProfile(false);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showPostOpp ? 'Close Form' : 'Post Opportunity'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingProfile((prev) => !prev);
              setShowPostOpp(false);
            }}
            className="px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-white rounded-lg btn-press whitespace-nowrap"
          >
            {editingProfile ? 'Close Editor' : 'Manage Profile'}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

        {/* Profile Overview Banner */}
        {data?.profile && (
          <section className="relative overflow-hidden glass-panel rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-white/[0.08] blur-3xl"
            />
            <div className="relative flex items-start gap-4">
              <div className="ring-2 ring-white/25 rounded-xl shrink-0">
                <Avatar name={user?.fullName || 'Alumni'} src={user?.avatarUrl} size="lg" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-xl font-bold text-white">
                    {user?.fullName}
                  </h2>
                  {data.profile.isVerified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5E7EB]">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Verified Alumni</span>
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-amber-300">
                      Verification Pending
                    </span>
                  )}
                </div>
                <div className="text-sm font-medium text-zinc-200">
                  {data.profile.designation} at{' '}
                  <span className="text-[#E5E7EB] font-semibold">{data.profile.company}</span>
                </div>
                <div className="text-xs text-zinc-400 tabular-nums">
                  {data.profile.department} · Class of {data.profile.graduationYear} ·{' '}
                  {data.profile.experienceYears} yrs experience
                </div>
              </div>
            </div>

            <div className="relative flex flex-wrap items-center gap-3">
              <div className="text-xs text-slate-300">
                Mentorship status:{' '}
                <span
                  className={`font-semibold ${
                    data.profile.availableForMentorship ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {data.profile.availableForMentorship ? 'Accepting Requests' : 'Paused'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/mentors/${user?._id}`)}
                className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-xl btn-press"
              >
                View Public Profile
              </button>
            </div>
          </section>
        )}

        {/* Inline Opportunity Posting Form */}
        {showPostOpp && (
          <section className="saas-card rounded-2xl p-6 animate-page-enter">
            <h2 className="font-display text-lg font-bold text-white mb-4">
              Post Internship or Full-Time Opportunity
            </h2>
            <form onSubmit={handlePublishOpportunity} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Role Title *</label>
                  <input
                    type="text"
                    required
                    value={oppForm.title}
                    onChange={(e) => setOppForm({ ...oppForm, title: e.target.value })}
                    placeholder="Software Engineering Intern"
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Company *</label>
                  <input
                    type="text"
                    required
                    value={oppForm.company}
                    onChange={(e) => setOppForm({ ...oppForm, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Type</label>
                  <select
                    value={oppForm.type}
                    onChange={(e) => setOppForm({ ...oppForm, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  >
                    <option value="internship">Internship</option>
                    <option value="full-time">Full-Time</option>
                    <option value="part-time">Part-Time</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={oppForm.location}
                    onChange={(e) => setOppForm({ ...oppForm, location: e.target.value })}
                    placeholder="San Francisco, CA"
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Work Mode</label>
                  <select
                    value={oppForm.mode}
                    onChange={(e) => setOppForm({ ...oppForm, mode: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  >
                    <option value="hybrid">Hybrid</option>
                    <option value="remote">Remote</option>
                    <option value="onsite">Onsite</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Deadline *</label>
                  <input
                    type="date"
                    required
                    value={oppForm.deadline}
                    onChange={(e) => setOppForm({ ...oppForm, deadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                  <select
                    value={oppForm.department}
                    onChange={(e) => setOppForm({ ...oppForm, department: e.target.value })}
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
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Stipend / Salary</label>
                  <input
                    type="text"
                    value={oppForm.stipendOrSalary}
                    onChange={(e) => setOppForm({ ...oppForm, stipendOrSalary: e.target.value })}
                    placeholder="$8,000 / month"
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Skills Required (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={oppForm.skillsRequired}
                    onChange={(e) => setOppForm({ ...oppForm, skillsRequired: e.target.value })}
                    placeholder="TypeScript, Go, SQL"
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={oppForm.description}
                  onChange={(e) => setOppForm({ ...oppForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPostOpp(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-300 border border-white/15 rounded-lg hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postingOpp}
                  className="px-5 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
                >
                  {postingOpp ? 'Publishing...' : 'Publish Opportunity'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Inline Profile Editor */}
        {editingProfile && (
          <section className="saas-card rounded-2xl p-6 animate-page-enter">
            <h2 className="font-display text-lg font-bold text-white mb-4">
              Update Alumni Mentor Profile
            </h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Company</label>
                  <input
                    type="text"
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Designation</label>
                  <input
                    type="text"
                    required
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Grad Year</label>
                    <input
                      type="number"
                      value={form.graduationYear}
                      onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Exp (yrs)</label>
                    <input
                      type="number"
                      value={form.experienceYears}
                      onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Availability Slots (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.availabilitySlots}
                    onChange={(e) => setForm({ ...form, availabilitySlots: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Bio</label>
                <textarea
                  rows={2}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Career Tip</label>
                  <input
                    type="text"
                    value={form.careerAdvice}
                    onChange={(e) => setForm({ ...form, careerAdvice: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    value={form.linkedinUrl}
                    onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={form.availableForMentorship}
                  onChange={(e) => setForm({ ...form, availableForMentorship: e.target.checked })}
                  className="rounded border-white/20 bg-white/5"
                />
                <span>Available for new mentorship requests</span>
              </label>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-300 border border-white/15 rounded-lg hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold text-[#0B0C0E] btn-glow rounded-lg btn-press"
                >
                  {saving ? 'Saving...' : 'Save Mentor Profile'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Mentorship Activity Statistics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Pending Requests</span>
              <MessageSquare className="w-4 h-4 text-[#E5E7EB]" aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-[#F3F4F6] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.pendingRequests ?? 0} />}
            </div>
          </div>

          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Active Mentees</span>
              <Users className="w-4 h-4 text-[#D1D5DB]" aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-[#E5E7EB] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.activeMentees ?? 0} />}
            </div>
          </div>

          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Upcoming Sessions</span>
              <Calendar className="w-4 h-4 text-[#D1D5DB]" aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-[#F3F4F6] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.upcomingSessions ?? 0} />}
            </div>
          </div>

          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Posted Opportunities</span>
              <Briefcase className="w-4 h-4 text-emerald-300" aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-[#F3F4F6] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.postedOpportunities ?? 0} />}
            </div>
          </div>
        </section>

        {/* Student Requests (7 cols) + Sessions & Posted Opportunities (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 saas-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#F3F4F6]">
                  Incoming Student Requests
                </h2>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  Review student background and accept or decline mentorship requests.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/requests')}
                className="text-xs font-semibold text-[#E5E7EB] hover:text-white whitespace-nowrap"
              >
                Open full queue
              </button>
            </div>
            {loading ? (
              <ListRowSkeleton rows={3} />
            ) : !data || data.incomingRequests.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm font-medium text-white">No incoming requests yet</p>
                <p className="text-xs text-[#9CA3AF]">
                  Students discovering your profile in the Mentor Directory will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {data.incomingRequests.map((req) => (
                  <div key={req._id} className="py-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-[#F3F4F6]">{req.topic}</div>
                        <div className="text-xs text-[#9CA3AF] tabular-nums">
                          {req.studentName} · {req.studentDepartment} · Class of {req.studentGradYear}
                        </div>
                      </div>
                      <StatusText status={req.status} />
                    </div>
                    <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">{req.message}</p>
                    {req.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => quickRespond(req._id, 'accepted')}
                          className="px-3.5 py-1.5 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-md btn-press"
                        >
                          Accept Request
                        </button>
                        <button
                          type="button"
                          onClick={() => quickRespond(req._id, 'rejected')}
                          className="px-3.5 py-1.5 text-xs font-medium border border-white/15 text-zinc-200 rounded-md hover:bg-white/10 btn-press"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="lg:col-span-5 space-y-6">
            <section className="saas-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-base font-bold text-white">
                  Upcoming Mentoring Sessions
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/sessions')}
                  className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
                >
                  All sessions
                </button>
              </div>
              {loading ? (
                <ListRowSkeleton rows={2} />
              ) : !data || data.upcomingSessions.length === 0 ? (
                <p className="text-sm text-zinc-400 py-6 text-center">No upcoming sessions scheduled.</p>
              ) : (
                <div className="divide-y divide-white/10">
                  {data.upcomingSessions.map((s) => (
                    <div key={s._id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{s.title}</div>
                        <div className="text-xs text-zinc-400">
                          {s.studentName} · {s.studentDepartment}
                        </div>
                      </div>
                      <div className="text-right text-xs font-mono text-zinc-200 tabular-nums shrink-0">
                        <div>{s.scheduledDate}</div>
                        <div className="text-zinc-400">{s.scheduledTime}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="saas-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-base font-bold text-white">
                  Your Posted Opportunities
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/opportunities')}
                  className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
                >
                  Manage all
                </button>
              </div>
              {loading ? (
                <ListRowSkeleton rows={2} />
              ) : !data || data.myOpportunities.length === 0 ? (
                <div className="py-5 text-center space-y-2.5">
                  <p className="text-sm text-zinc-400">No roles posted yet.</p>
                  <button
                    type="button"
                    onClick={() => setShowPostOpp(true)}
                    className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
                  >
                    Post First Opportunity
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-white/10">
                  {data.myOpportunities.map((o) => (
                    <div key={o._id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{o.title}</div>
                        <div className="text-xs text-zinc-400 capitalize tabular-nums">
                          {o.company} · {o.type} · {o.applicantCount} applicants
                        </div>
                      </div>
                      <StatusText status={o.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
