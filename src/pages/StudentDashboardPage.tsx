import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  ArrowRight,
  Calendar,
  Briefcase,
  BookOpen,
  MessageSquare,
  CheckCircle2,
  UserCheck,
  Bell,
  Compass,
} from 'lucide-react';
import { DashboardShell } from '../components/layout/DashboardShell';
import { Avatar } from '../components/ui/Avatar';
import { CompanyMonogram } from '../components/ui/CompanyMonogram';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { StatusText } from '../components/ui/StatusBadge';
import { ListRowSkeleton, MentorCardSkeleton } from '../components/ui/Skeleton';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../lib/router';
import { apiRequest, ApiError } from '../lib/api';
import { DEPARTMENTS, type StudentProfile, type NotificationItem } from '../types';

interface StudentDashboardData {
  stats: {
    sentRequests: number;
    acceptedRequests: number;
    pendingRequests?: number;
    upcomingSessions: number;
    applicationsSubmitted: number;
  };
  profile: StudentProfile | null;
  recentRequests: Array<{
    _id: string;
    topic: string;
    status: 'pending' | 'accepted' | 'rejected' | 'completed';
    mentorName: string;
    mentorCompany: string;
    mentorAvatar?: string;
    createdAt: string;
  }>;
  upcomingSessions: Array<{
    _id: string;
    title: string;
    scheduledDate: string;
    scheduledTime: string;
    mentorName: string;
    mentorCompany: string;
    meetingType: string;
  }>;
  recommendedMentors: Array<{
    userId: string;
    fullName: string;
    avatarUrl: string;
    company: string;
    designation: string;
    department: string;
    graduationYear?: number;
    experienceYears: number;
    skills: string[];
  }>;
  latestOpportunities?: Array<{
    _id: string;
    title: string;
    company: string;
    type: string;
    mode: string;
    location: string;
    deadline: string;
    stipendOrSalary: string;
    hasApplied: boolean;
  }>;
  recommendedGuidance?: Array<{
    _id: string;
    title: string;
    category: string;
    summary: string;
    readTimeMinutes: number;
    authorName: string;
    authorCompany: string;
  }>;
}

export function StudentDashboardPage() {
  const { user, refreshMe } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    department: DEPARTMENTS[0],
    degree: 'B.Tech',
    graduationYear: '2027',
    cgpa: '',
    skills: '',
    careerInterests: '',
    bio: '',
    linkedinUrl: '',
    resumeUrl: '',
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [res, notifRes] = await Promise.all([
        apiRequest<StudentDashboardData>('/api/student/dashboard'),
        apiRequest<{ notifications: NotificationItem[] }>('/api/notifications').catch(() => ({
          notifications: [],
        })),
      ]);
      setData(res);
      setNotifications(notifRes.notifications.slice(0, 4));
      if (res.profile && user) {
        setProfileForm({
          fullName: user.fullName,
          department: res.profile.department,
          degree: res.profile.degree,
          graduationYear: String(res.profile.graduationYear),
          cgpa: res.profile.cgpa || '',
          skills: res.profile.skills.join(', '),
          careerInterests: res.profile.careerInterests.join(', '),
          bio: res.profile.bio || '',
          linkedinUrl: res.profile.linkedinUrl || '',
          resumeUrl: res.profile.resumeUrl || '',
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Unable to load dashboard.',
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'student') {
      void loadDashboard();
    }
  }, [user, loadDashboard]);

  const profileCompletion = useMemo(() => {
    const p = data?.profile;
    if (!p) return { percent: 25, missing: ['Academic profile details'] };
    const checks = [
      { label: 'Department & degree', done: Boolean(p.department && p.degree) },
      { label: 'Skills', done: p.skills.length > 0 },
      { label: 'Career interests', done: p.careerInterests.length > 0 },
      { label: 'Academic bio', done: Boolean(p.bio && p.bio.trim().length > 10) },
      { label: 'GPA / CGPA', done: Boolean(p.cgpa) },
      { label: 'LinkedIn profile', done: Boolean(p.linkedinUrl) },
      { label: 'Resume link', done: Boolean(p.resumeUrl) },
    ];
    const completed = checks.filter((c) => c.done).length;
    return {
      percent: Math.round((completed / checks.length) * 100),
      missing: checks.filter((c) => !c.done).map((c) => c.label),
    };
  }, [data?.profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await apiRequest('/api/student/profile', {
        method: 'PUT',
        body: JSON.stringify({
          ...profileForm,
          graduationYear: Number(profileForm.graduationYear),
        }),
      });
      await refreshMe();
      await loadDashboard();
      setEditingProfile(false);
      showToast('success', 'Student profile updated successfully.');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to update profile.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleMarkNotificationsRead = async () => {
    try {
      const res = await apiRequest<{ notifications: NotificationItem[] }>('/api/notifications/read', {
        method: 'PATCH',
        body: JSON.stringify({}),
      });
      setNotifications(res.notifications.slice(0, 4));
      await refreshMe();
      showToast('success', 'Notifications marked as read.');
    } catch {
      // ignore
    }
  };

  const pendingRequests = (data?.recentRequests || []).filter((r) => r.status === 'pending');

  return (
    <DashboardShell
      title={`Welcome back, ${user?.fullName || 'Student'}`}
      subtitle={
        data?.profile
          ? `${data.profile.degree} in ${data.profile.department} · Class of ${data.profile.graduationYear}`
          : 'Your personalized mentorship and placement workspace'
      }
      breadcrumb="Student Workspace / Overview"
      actions={
        <button
          type="button"
          onClick={() => setEditingProfile((prev) => !prev)}
          className="px-4 py-2 text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-white rounded-lg btn-press whitespace-nowrap"
        >
          {editingProfile ? 'Close Editor' : 'Update Profile'}
        </button>
      }
    >
      <div className="space-y-6">
        <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

        {/* Career Journey Welcome Banner + Circular Career Progress */}
        <section className="relative overflow-hidden glass-panel rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-white/[0.08] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 w-60 h-60 rounded-full bg-zinc-400/[0.08] blur-3xl"
          />
          <div className="relative lg:col-span-7 space-y-4">
            <div className="text-xs font-semibold text-[#D1D5DB]">
              Student Career Hub
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F3F4F6] leading-snug text-balance">
              Plan your next mentorship milestone, {user?.fullName?.split(' ')[0] || 'Student'}.
            </h2>
            <p className="text-sm text-[#9CA3AF] max-w-xl leading-relaxed">
              Explore verified alumni matched to your department, manage upcoming 1-on-1 reviews, and apply to direct team openings.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => navigate('/mentors')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#0B0C0E] btn-glow rounded-xl btn-press whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Find a Mentor</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/sessions')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#F3F4F6] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-xl btn-press whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D1D5DB]" aria-hidden="true" />
                <span>Book Session</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/opportunities')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#F3F4F6] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-xl btn-press whitespace-nowrap"
              >
                <Briefcase className="w-3.5 h-3.5 text-[#D1D5DB]" aria-hidden="true" />
                <span>Internships</span>
              </button>
            </div>
          </div>

          {/* Career Progress Radial Ring + Bar Card */}
          <div className="relative lg:col-span-5 glass-dark-panel rounded-2xl p-5 flex items-center gap-5">
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 84 84" className="w-20 h-20 -rotate-90">
                <circle
                  cx="42"
                  cy="42"
                  r="35"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="7"
                />
                <circle
                  cx="42"
                  cy="42"
                  r="35"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${(profileCompletion.percent / 100) * 220} 220`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold text-[#F3F4F6] tabular-nums">
                {profileCompletion.percent}%
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="text-xs font-semibold text-[#F3F4F6]">Profile & Career Readiness</div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#9CA3AF] to-[#F3F4F6] rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${profileCompletion.percent}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#9CA3AF]">
                <span className="truncate">
                  {profileCompletion.missing.length === 0 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Ready for mentor matching
                    </span>
                  ) : (
                    `Next: Add ${profileCompletion.missing[0]}`
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingProfile(true)}
                  className="font-semibold text-[#E5E7EB] hover:text-white shrink-0"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Career Roadmap Visualization */}
        <section className="saas-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#F3F4F6]">Your Career Roadmap</h2>
              <p className="text-xs text-[#9CA3AF] mt-0.5">
                Live milestone progress across profile setup, mentorship, and applications.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/guidance')}
              className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
            >
              Read playbooks
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                step: '01. Profile Complete',
                done: profileCompletion.percent >= 70,
                detail: `${profileCompletion.percent}% profile completed`,
                action: () => setEditingProfile(true),
              },
              {
                step: '02. Connect with Mentor',
                done: (data?.stats.sentRequests ?? 0) > 0,
                detail: `${data?.stats.sentRequests ?? 0} requests sent`,
                action: () => navigate('/mentors'),
              },
              {
                step: '03. Book 1-on-1 Review',
                done: (data?.stats.upcomingSessions ?? 0) > 0,
                detail: `${data?.stats.upcomingSessions ?? 0} sessions scheduled`,
                action: () => navigate('/sessions'),
              },
              {
                step: '04. Apply to Referrals',
                done: (data?.stats.applicationsSubmitted ?? 0) > 0,
                detail: `${data?.stats.applicationsSubmitted ?? 0} applications sent`,
                action: () => navigate('/opportunities'),
              },
            ].map((milestone) => (
              <button
                key={milestone.step}
                type="button"
                onClick={milestone.action}
                className={`text-left p-4 rounded-xl border transition-all duration-150 ${
                  milestone.done
                    ? 'bg-white/[0.08] border-white/25 hover:border-white/45'
                    : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#F3F4F6]">{milestone.step}</span>
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${milestone.done ? 'text-[#E5E7EB]' : 'text-zinc-600'}`}
                    aria-hidden="true"
                  />
                </div>
                <div className="text-xs text-[#9CA3AF] mt-1.5 tabular-nums">{milestone.detail}</div>
              </button>
            ))}
          </div>
        </section>

        {editingProfile && (
          <section className="saas-card rounded-2xl p-6 animate-page-enter">
            <h2 className="font-display text-lg font-bold text-white mb-4">
              Edit Student Profile
            </h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                  <select
                    value={profileForm.department}
                    onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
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
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Degree</label>
                    <input
                      type="text"
                      value={profileForm.degree}
                      onChange={(e) => setProfileForm({ ...profileForm, degree: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Grad Year</label>
                    <input
                      type="number"
                      value={profileForm.graduationYear}
                      onChange={(e) => setProfileForm({ ...profileForm, graduationYear: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={profileForm.skills}
                    onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Career Interests (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={profileForm.careerInterests}
                    onChange={(e) => setProfileForm({ ...profileForm, careerInterests: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">CGPA / GPA</label>
                  <input
                    type="text"
                    value={profileForm.cgpa}
                    onChange={(e) => setProfileForm({ ...profileForm, cgpa: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    value={profileForm.linkedinUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, linkedinUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Resume Link</label>
                  <input
                    type="url"
                    value={profileForm.resumeUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, resumeUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Bio</label>
                <textarea
                  rows={2}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>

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
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* KPI Cards Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Active Mentors</span>
              <UserCheck className="w-4 h-4 text-[#E5E7EB]" aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-[#F3F4F6] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.acceptedRequests ?? 0} />}
            </div>
          </div>

          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Pending Requests</span>
              <MessageSquare className="w-4 h-4 text-[#D1D5DB]" aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-[#E5E7EB] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={pendingRequests.length} />}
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
              <span className="text-xs font-medium">Applications</span>
              <Briefcase className="w-4 h-4 text-emerald-300" aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-[#F3F4F6] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.applicationsSubmitted ?? 0} />}
            </div>
          </div>
        </section>

        {/* Recommended Mentors */}
        <section className="saas-card rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Recommended Mentors for You
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Matched by your department, coursework, and skill profile.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/mentors')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5E7EB] hover:text-white whitespace-nowrap"
            >
              <span>Explore directory</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <MentorCardSkeleton />
              <MentorCardSkeleton />
              <MentorCardSkeleton />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(data?.recommendedMentors || []).map((m) => (
                <div
                  key={m.userId}
                  className="p-4 border border-white/10 rounded-xl bg-white/[0.03] flex flex-col justify-between gap-4 hover:border-white/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <Avatar name={m.fullName} src={m.avatarUrl} size="md" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{m.fullName}</div>
                      <div className="text-xs text-zinc-300 truncate">{m.designation}</div>
                      <div className="text-xs font-semibold text-[#D1D5DB]">{m.company}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {m.skills.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 text-[11px] font-medium text-zinc-200 bg-white/5 border border-white/10 rounded-md"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/mentors/${m.userId}`)}
                    className="w-full py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
                  >
                    View Profile & Connect
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Middle Grid: Upcoming Sessions + Mentorship Requests */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="saas-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-white">
                Upcoming Mentorship Sessions
              </h2>
              <button
                type="button"
                onClick={() => navigate('/sessions')}
                className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
              >
                Manage schedule
              </button>
            </div>
            {loading ? (
              <ListRowSkeleton rows={2} />
            ) : !data || data.upcomingSessions.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-zinc-400">No upcoming sessions scheduled yet.</p>
                <button
                  type="button"
                  onClick={() => navigate('/sessions')}
                  className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
                >
                  Book a Session
                </button>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {data.upcomingSessions.map((sess) => (
                  <div key={sess._id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">{sess.title}</div>
                      <div className="text-xs text-zinc-400 mt-0.5 capitalize">
                        {sess.mentorName} · {sess.mentorCompany} · {sess.meetingType}
                      </div>
                    </div>
                    <div className="text-right text-xs font-mono text-zinc-200 shrink-0 tabular-nums">
                      <div>{sess.scheduledDate}</div>
                      <div className="text-zinc-400">{sess.scheduledTime}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="saas-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-white">
                Mentorship Requests
              </h2>
              <button
                type="button"
                onClick={() => navigate('/requests')}
                className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
              >
                View all
              </button>
            </div>
            {loading ? (
              <ListRowSkeleton rows={2} />
            ) : !data || data.recentRequests.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-zinc-400">
                  You have not sent any mentorship requests yet.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/mentors')}
                  className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
                >
                  Find a Mentor
                </button>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {data.recentRequests.map((req) => (
                  <div key={req._id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">{req.topic}</div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        {req.mentorName} · {req.mentorCompany}
                      </div>
                    </div>
                    <StatusText status={req.status} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Bottom Grid: Career Opportunities + Recent Notifications & Guidance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-6 saas-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-white">
                Career Opportunities
              </h2>
              <button
                type="button"
                onClick={() => navigate('/opportunities')}
                className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
              >
                All opportunities
              </button>
            </div>
            {loading ? (
              <ListRowSkeleton rows={3} />
            ) : !data?.latestOpportunities || data.latestOpportunities.length === 0 ? (
              <p className="text-sm text-zinc-400 py-6 text-center">No active openings right now.</p>
            ) : (
              <div className="divide-y divide-white/10">
                {data.latestOpportunities.map((opp) => (
                  <div key={opp._id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <CompanyMonogram company={opp.company} size="sm" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{opp.title}</div>
                        <div className="text-xs text-zinc-400 capitalize tabular-nums truncate">
                          {opp.company} · {opp.type} · Due {opp.deadline}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/opportunities')}
                      className="px-3 py-1.5 text-xs font-semibold text-[#E5E7EB] bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 rounded-lg shrink-0 btn-press"
                    >
                      {opp.hasApplied ? 'Applied' : 'View'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="lg:col-span-6 space-y-6">
            {/* Recent Notifications Panel */}
            <section className="saas-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#E5E7EB]" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-white">
                    Recent Notifications
                  </h2>
                </div>
                {notifications.some((n) => !n.isRead) && (
                  <button
                    type="button"
                    onClick={handleMarkNotificationsRead}
                    className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {loading ? (
                <ListRowSkeleton rows={2} />
              ) : notifications.length === 0 ? (
                <p className="text-sm text-zinc-400 py-4 text-center">You have no recent notifications.</p>
              ) : (
                <div className="divide-y divide-white/10">
                  {notifications.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => {
                        if (n.link) navigate(n.link);
                      }}
                      className={`w-full text-left py-3 px-2 rounded-lg transition-colors hover:bg-white/5 ${
                        n.isRead ? '' : 'bg-white/[0.06]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-white">{n.title}</div>
                      <div className="text-xs text-zinc-300 mt-0.5 line-clamp-2">{n.message}</div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Recommended Career Guidance */}
            <section className="saas-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-base font-bold text-white">
                  Recommended Career Guidance
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/guidance')}
                  className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
                >
                  Read all
                </button>
              </div>
              {!data?.recommendedGuidance || data.recommendedGuidance.length === 0 ? (
                <p className="text-sm text-zinc-400 py-4 text-center">No career guides published yet.</p>
              ) : (
                <div className="divide-y divide-white/10">
                  {data.recommendedGuidance.slice(0, 2).map((guide) => (
                    <button
                      key={guide._id}
                      type="button"
                      onClick={() => navigate('/guidance')}
                      className="w-full text-left py-3 px-2 hover:bg-white/5 rounded-lg transition-colors flex items-start justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-xs font-semibold text-[#D1D5DB]">
                          {guide.category} · {guide.readTimeMinutes} min read
                        </div>
                        <div className="text-sm font-semibold text-white truncate">
                          {guide.title}
                        </div>
                        <div className="text-xs text-zinc-400 truncate">
                          By {guide.authorName} · {guide.authorCompany}
                        </div>
                      </div>
                      <BookOpen className="w-4 h-4 text-zinc-400 shrink-0 mt-1" aria-hidden="true" />
                    </button>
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
