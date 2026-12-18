import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Users, ShieldCheck, UserCheck, Briefcase, Search, Activity } from 'lucide-react';
import { DashboardShell } from '../components/layout/DashboardShell';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { StatusText } from '../components/ui/StatusBadge';
import { ListRowSkeleton } from '../components/ui/Skeleton';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { apiRequest, ApiError } from '../lib/api';

interface AdminOverviewData {
  dbMode: 'mongodb' | 'memory';
  stats: {
    totalStudents: number;
    totalAlumni: number;
    verifiedAlumni: number;
    pendingVerifications: number;
    totalRequests: number;
    acceptedRequests: number;
    activeOpportunities: number;
    totalApplications: number;
    scheduledSessions: number;
    completedSessions: number;
    guidanceArticles: number;
  };
  departmentBreakdown: Array<{
    department: string;
    students: number;
    alumni: number;
  }>;
  accounts: Array<{
    _id: string;
    fullName: string;
    email: string;
    role: 'student' | 'alumni';
    isActive: boolean;
    department: string;
    company: string;
    graduationYear: number | null;
    verificationStatus: 'pending' | 'verified' | 'rejected' | null;
  }>;
  verificationQueue: Array<{
    userId: string;
    fullName: string;
    email: string;
    department: string;
    graduationYear: number;
    company: string;
    designation: string;
    experienceYears: number;
    linkedinUrl: string;
    verificationStatus: 'pending' | 'verified' | 'rejected';
    isVerified: boolean;
  }>;
  requests: Array<{
    _id: string;
    topic: string;
    studentName: string;
    alumniName: string;
    alumniCompany: string;
    status: 'pending' | 'accepted' | 'rejected' | 'completed';
    createdAt: string;
  }>;
  opportunities: Array<{
    _id: string;
    title: string;
    company: string;
    type: string;
    mode: string;
    department: string;
    status: 'active' | 'closed';
    deadline: string;
    applicantCount: number;
    posterName: string;
  }>;
}

export function AdminDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'verification' | 'accounts' | 'opportunities' | 'requests'>('verification');
  const [accountQuery, setAccountQuery] = useState('');
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<AdminOverviewData>('/api/admin/overview');
      setData(res);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Unable to load admin overview.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      void loadOverview();
    }
  }, [user, loadOverview]);

  const handleVerify = async (userId: string, verificationStatus: 'verified' | 'rejected') => {
    setFeedback(null);
    try {
      await apiRequest(`/api/admin/alumni/${userId}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ verificationStatus }),
      });
      const msg = `Alumni profile marked as ${verificationStatus}.`;
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadOverview();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to update verification.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    }
  };

  const handleToggleAccount = async (userId: string, isActive: boolean) => {
    setFeedback(null);
    try {
      await apiRequest(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      });
      const msg = `Account ${isActive ? 'activated' : 'deactivated'}.`;
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadOverview();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to update account status.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    }
  };

  const handleToggleOpportunity = async (oppId: string, currentStatus: 'active' | 'closed') => {
    const nextStatus = currentStatus === 'active' ? 'closed' : 'active';
    setFeedback(null);
    try {
      await apiRequest(`/api/opportunities/${oppId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      const msg = `Opportunity listing marked as ${nextStatus}.`;
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadOverview();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to update opportunity.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    }
  };

  const maxDeptCount = Math.max(
    1,
    ...(data?.departmentBreakdown || []).map((d) => Math.max(d.students, d.alumni))
  );

  const totalAlumni = data?.stats.totalAlumni ?? 0;
  const verifiedAlumni = data?.stats.verifiedAlumni ?? 0;
  const verificationRate = totalAlumni > 0 ? Math.round((verifiedAlumni / totalAlumni) * 100) : 0;

  const totalRequests = data?.stats.totalRequests ?? 0;
  const acceptedRequests = data?.stats.acceptedRequests ?? 0;
  const acceptanceRate = totalRequests > 0 ? Math.round((acceptedRequests / totalRequests) * 100) : 0;

  const filteredAccounts = (data?.accounts || []).filter((acc) => {
    if (!accountQuery.trim()) return true;
    const q = accountQuery.toLowerCase();
    return (
      acc.fullName.toLowerCase().includes(q) ||
      acc.email.toLowerCase().includes(q) ||
      acc.department.toLowerCase().includes(q) ||
      acc.company.toLowerCase().includes(q)
    );
  });

  const recentActivity = useMemo(() => {
    if (!data) return [];
    const items: Array<{ id: string; label: string; detail: string; kind: string }> = [];
    for (const r of data.requests.slice(0, 3)) {
      items.push({
        id: `req-${r._id}`,
        label: `${r.studentName} → ${r.alumniName}`,
        detail: `${r.topic} (${r.status})`,
        kind: 'Mentorship Request',
      });
    }
    for (const v of data.verificationQueue.filter((x) => !x.isVerified).slice(0, 2)) {
      items.push({
        id: `ver-${v.userId}`,
        label: `${v.fullName} · ${v.company}`,
        detail: `${v.department} · Class of ${v.graduationYear}`,
        kind: 'Awaiting Verification',
      });
    }
    for (const o of data.opportunities.slice(0, 2)) {
      items.push({
        id: `opp-${o._id}`,
        label: `${o.title}`,
        detail: `${o.company} · Posted by ${o.posterName}`,
        kind: 'Opportunity',
      });
    }
    return items.slice(0, 6);
  }, [data]);

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const verifiedDash = (verificationRate / 100) * circumference;

  return (
    <DashboardShell
      title="Administrator Control Center"
      subtitle="Platform analytics, alumni credential verification, user governance, and opportunity oversight"
      breadcrumb="Admin / Overview & Analytics"
    >
      <div className="space-y-6">
        <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

        {/* Core KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Total Students</span>
              <Users className="w-4 h-4 text-[#D1D5DB]" aria-hidden="true" />
            </div>
            <div className="font-mono text-3xl font-bold text-[#F3F4F6] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.totalStudents ?? 0} />}
            </div>
          </div>

          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Total Alumni</span>
              <Users className="w-4 h-4 text-[#9CA3AF]" aria-hidden="true" />
            </div>
            <div className="font-mono text-3xl font-bold text-[#F3F4F6] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.totalAlumni ?? 0} />}
            </div>
          </div>

          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Verified Alumni</span>
              <ShieldCheck className="w-4 h-4 text-[#E5E7EB]" aria-hidden="true" />
            </div>
            <div className="font-mono text-3xl font-bold text-[#E5E7EB] mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.verifiedAlumni ?? 0} />}
            </div>
          </div>

          <div className="saas-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#9CA3AF]">
              <span className="text-xs font-medium">Active Mentorships</span>
              <UserCheck className="w-4 h-4 text-emerald-300" aria-hidden="true" />
            </div>
            <div className="font-mono text-3xl font-bold text-emerald-300 mt-3 tabular-nums">
              {loading ? '—' : <AnimatedCounter value={data?.stats.acceptedRequests ?? 0} />}
            </div>
          </div>
        </section>

        {/* Analytics Charts & Recent Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Bar Chart: Department Distribution */}
          <div className="lg:col-span-5 saas-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  Department Activity
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Students vs. alumni mentors by department
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#E5E7EB]" />
                  Students
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#6B7280]" />
                  Alumni
                </span>
              </div>
            </div>

            {loading ? (
              <ListRowSkeleton rows={4} />
            ) : (
              <div className="space-y-4">
                {(data?.departmentBreakdown || []).map((row) => (
                  <div key={row.department} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-200 truncate pr-3">{row.department}</span>
                      <span className="font-mono text-zinc-400 tabular-nums shrink-0">
                        {row.students} / {row.alumni}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#E5E7EB] rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(6, (row.students / maxDeptCount) * 100)}%` }}
                        />
                      </div>
                      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#6B7280] rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(6, (row.alumni / maxDeptCount) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ring Chart + Platform Health Metrics */}
          <div className="lg:col-span-4 saas-card rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Verification Health
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Credential coverage & mentorship ratios
              </p>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative w-24 h-24 shrink-0">
                <svg viewBox="0 0 96 96" className="w-24 h-24 -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={`${verifiedDash} ${circumference}`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-mono text-base font-bold text-white tabular-nums">
                  {verificationRate}%
                </div>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="font-semibold text-white">Verified Coverage</div>
                <div className="text-zinc-300 tabular-nums">
                  {verifiedAlumni} of {totalAlumni} alumni verified
                </div>
                <div className="text-amber-300 font-medium tabular-nums">
                  {data?.stats.pendingVerifications ?? 0} pending review
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                <div className="font-mono text-base font-bold text-white tabular-nums">
                  {acceptanceRate}%
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">Match Rate</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                <div className="font-mono text-base font-bold text-[#E5E7EB] tabular-nums">
                  {data?.stats.activeOpportunities ?? 0}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">Open Roles</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                <div className="font-mono text-base font-bold text-zinc-200 tabular-nums">
                  {(data?.stats.scheduledSessions ?? 0) + (data?.stats.completedSessions ?? 0)}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">Sessions</div>
              </div>
            </div>
          </div>

          {/* Recent Platform Activity */}
          <div className="lg:col-span-3 saas-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#E5E7EB]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-white">
                Recent Activity
              </h2>
            </div>
            {loading ? (
              <ListRowSkeleton rows={4} />
            ) : recentActivity.length === 0 ? (
              <p className="text-xs text-zinc-400 py-6 text-center">No recent activity recorded.</p>
            ) : (
              <div className="divide-y divide-white/10">
                {recentActivity.map((act) => (
                  <div key={act.id} className="py-2.5">
                    <div className="text-[11px] font-semibold text-[#D1D5DB]">{act.kind}</div>
                    <div className="text-xs font-semibold text-white truncate mt-0.5">
                      {act.label}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">{act.detail}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Governance Tabs */}
        <section className="saas-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#111317]/90">
            <div className="flex flex-wrap items-center gap-1">
              {[
                { id: 'verification', label: 'Alumni Verification' },
                { id: 'accounts', label: 'User Management' },
                { id: 'opportunities', label: 'Opportunity Management' },
                { id: 'requests', label: 'Mentorship Requests' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as any)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    activeTab === t.id
                      ? 'btn-glow text-[#0B0C0E]'
                      : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === 'accounts' && (
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
                <input
                  type="text"
                  value={accountQuery}
                  onChange={(e) => setAccountQuery(e.target.value)}
                  placeholder="Search user name or email..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs dark-input"
                />
              </div>
            )}
          </div>

          <div className="p-6 overflow-x-auto">
            {activeTab === 'verification' && (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-slate-400">
                    <th className="py-2.5 pr-4 font-semibold">Alumni Mentor</th>
                    <th className="py-2.5 px-4 font-semibold">Role & Company</th>
                    <th className="py-2.5 px-4 font-semibold">Department · Class</th>
                    <th className="py-2.5 px-4 font-semibold">Status</th>
                    <th className="py-2.5 pl-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {(data?.verificationQueue || []).map((item) => (
                    <tr key={item.userId} className="hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-white">{item.fullName}</div>
                        <div className="text-xs text-slate-400">{item.email}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-zinc-200">{item.designation}</div>
                        <div className="text-xs text-[#D1D5DB] font-medium">{item.company}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-300 tabular-nums">
                        {item.department} · {item.graduationYear}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusText status={item.verificationStatus} />
                      </td>
                      <td className="py-3.5 pl-4 text-right whitespace-nowrap space-x-2">
                        {!item.isVerified && (
                          <button
                            type="button"
                            onClick={() => handleVerify(item.userId, 'verified')}
                            className="px-3 py-1.5 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-md btn-press"
                          >
                            Verify
                          </button>
                        )}
                        {item.verificationStatus !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => handleVerify(item.userId, 'rejected')}
                            className="px-3 py-1.5 text-xs font-medium border border-white/15 text-zinc-200 rounded-md hover:bg-white/10 btn-press"
                          >
                            Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'accounts' && (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-zinc-400">
                    <th className="py-2.5 pr-4 font-semibold">User</th>
                    <th className="py-2.5 px-4 font-semibold">Role</th>
                    <th className="py-2.5 px-4 font-semibold">Department</th>
                    <th className="py-2.5 px-4 font-semibold">Account Status</th>
                    <th className="py-2.5 pl-4 font-semibold text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredAccounts.map((acc) => (
                    <tr key={acc._id} className="hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-white">{acc.fullName}</div>
                        <div className="text-xs text-zinc-400">{acc.email}</div>
                      </td>
                      <td className="py-3.5 px-4 capitalize text-zinc-200">{acc.role}</td>
                      <td className="py-3.5 px-4 text-xs text-zinc-300">{acc.department}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs font-semibold ${
                            acc.isActive ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {acc.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleAccount(acc._id, !acc.isActive)}
                          className="px-3 py-1.5 text-xs font-medium border border-white/15 text-zinc-200 rounded-md hover:bg-white/10 btn-press"
                        >
                          {acc.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'opportunities' && (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-zinc-400">
                    <th className="py-2.5 pr-4 font-semibold">Role</th>
                    <th className="py-2.5 px-4 font-semibold">Company</th>
                    <th className="py-2.5 px-4 font-semibold">Posted By</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Applicants</th>
                    <th className="py-2.5 px-4 font-semibold">Status</th>
                    <th className="py-2.5 pl-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {(data?.opportunities || []).map((o) => (
                    <tr key={o._id} className="hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4 font-medium text-white">
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-3.5 h-3.5 text-[#D1D5DB] shrink-0" aria-hidden="true" />
                          <span>{o.title}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-200">{o.company}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-300">{o.posterName}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200">
                        {o.applicantCount}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusText status={o.status} />
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleOpportunity(o._id, o.status)}
                          className="px-3 py-1.5 text-xs font-medium border border-white/15 text-slate-200 rounded-md hover:bg-white/10 btn-press"
                        >
                          {o.status === 'active' ? 'Close' : 'Reopen'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'requests' && (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-slate-400">
                    <th className="py-2.5 pr-4 font-semibold">Topic</th>
                    <th className="py-2.5 px-4 font-semibold">Student</th>
                    <th className="py-2.5 px-4 font-semibold">Alumni Mentor</th>
                    <th className="py-2.5 pl-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {(data?.requests || []).map((r) => (
                    <tr key={r._id} className="hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4 font-medium text-white">{r.topic}</td>
                      <td className="py-3.5 px-4 text-slate-200">{r.studentName}</td>
                      <td className="py-3.5 px-4 text-slate-200">
                        {r.alumniName} {r.alumniCompany ? `(${r.alumniCompany})` : ''}
                      </td>
                      <td className="py-3.5 pl-4">
                        <StatusText status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
