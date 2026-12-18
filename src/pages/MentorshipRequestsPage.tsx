import React, { useEffect, useState, useCallback } from 'react';
import { DashboardShell } from '../components/layout/DashboardShell';
import { StatusText } from '../components/ui/StatusBadge';
import { ListRowSkeleton } from '../components/ui/Skeleton';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../lib/router';
import { apiRequest, ApiError } from '../lib/api';
import type { MentorshipRequestItem } from '../types';

export function MentorshipRequestsPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();
  const [requests, setRequests] = useState<MentorshipRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ requests: MentorshipRequestItem[] }>('/api/requests');
      setRequests(res.requests);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Unable to load requests.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) void loadRequests();
  }, [user, loadRequests]);

  const handleUpdateStatus = async (
    id: string,
    status: 'accepted' | 'rejected' | 'completed'
  ) => {
    setFeedback(null);
    try {
      await apiRequest(`/api/requests/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          alumniNote: noteById[id] || '',
        }),
      });
      const msg = `Mentorship request marked as ${status}.`;
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadRequests();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to update mentorship request.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    }
  };

  const visible =
    filterStatus === 'all' ? requests : requests.filter((r) => r.status === filterStatus);

  return (
    <DashboardShell
      title="Mentorship Requests"
      subtitle="Review, respond, and track ongoing mentorship conversations"
      breadcrumb="Workspace / Mentorship Requests"
      actions={
        user?.role === 'student' ? (
          <button
            type="button"
            onClick={() => navigate('/mentors')}
            className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press whitespace-nowrap"
          >
            New Request via Directory
          </button>
        ) : null
      }
    >
      <div className="space-y-6">
        <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#111317] border border-white/10 rounded-xl w-fit">
          {['all', 'pending', 'accepted', 'completed', 'rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                filterStatus === st
                  ? 'btn-glow text-[#0B0C0E]'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="saas-card rounded-2xl p-6">
            <ListRowSkeleton rows={4} />
          </div>
        ) : visible.length === 0 ? (
          <div className="saas-card rounded-2xl p-12 text-center space-y-3">
            <div className="font-display text-base font-semibold text-[#F3F4F6]">
              No mentorship requests in this view
            </div>
            {user?.role === 'student' && (
              <button
                type="button"
                onClick={() => navigate('/mentors')}
                className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
              >
                Browse Mentors
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {visible.map((req) => (
              <article key={req._id} className="saas-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#F3F4F6]">{req.topic}</h2>
                    <div className="text-xs text-zinc-400 mt-1 tabular-nums">
                      {user?.role === 'student' ? (
                        <>
                          Mentor: <span className="font-semibold text-[#F3F4F6]">{req.alumniName}</span> ·{' '}
                          {req.alumniDesignation} at {req.alumniCompany}
                        </>
                      ) : (
                        <>
                          Student: <span className="font-semibold text-[#F3F4F6]">{req.studentName}</span> ·{' '}
                          {req.studentDepartment} · Class of {req.studentGraduationYear}
                        </>
                      )}
                      <span> · Timeline: {req.preferredTimeline}</span>
                    </div>
                  </div>
                  <StatusText status={req.status} />
                </div>

                <p className="text-sm text-zinc-300 leading-relaxed">{req.message}</p>

                {req.goals && (
                  <div className="text-xs text-zinc-400">
                    <span className="font-semibold text-[#F3F4F6]">Target goals:</span> {req.goals}
                  </div>
                )}

                {req.alumniNote && (
                  <div className="p-3.5 bg-white/[0.06] border border-white/15 rounded-xl text-xs text-zinc-200">
                    <span className="font-semibold text-[#E5E7EB]">Mentor response:</span> {req.alumniNote}
                  </div>
                )}

                {user?.role === 'alumni' && req.status === 'pending' && (
                  <div className="pt-3 border-t border-white/10 space-y-3">
                    <input
                      type="text"
                      value={noteById[req._id] || ''}
                      onChange={(e) => setNoteById({ ...noteById, [req._id]: e.target.value })}
                      placeholder="Optional response note for the student..."
                      className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(req._id, 'accepted')}
                        className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
                      >
                        Accept Request
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(req._id, 'rejected')}
                        className="px-4 py-2 text-xs font-medium border border-white/15 text-zinc-200 hover:bg-white/10 rounded-lg btn-press"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                )}

                {req.status === 'accepted' && (user?.role === 'alumni' || user?.role === 'student') && (
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('/sessions')}
                      className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
                    >
                      Schedule Mentorship Session
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(req._id, 'completed')}
                      className="px-4 py-2 text-xs font-medium border border-white/15 text-zinc-200 hover:bg-white/10 rounded-lg btn-press"
                    >
                      Mark Completed
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
