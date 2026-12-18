import React, { useEffect, useState, useCallback } from 'react';
import { ExternalLink } from 'lucide-react';
import { DashboardShell } from '../components/layout/DashboardShell';
import { StatusText } from '../components/ui/StatusBadge';
import { ListRowSkeleton } from '../components/ui/Skeleton';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { apiRequest, ApiError } from '../lib/api';
import type { MentorshipSessionItem, MentorCard, MentorshipRequestItem } from '../types';

export function SessionSchedulingPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [sessions, setSessions] = useState<MentorshipSessionItem[]>([]);
  const [mentors, setMentors] = useState<MentorCard[]>([]);
  const [requests, setRequests] = useState<MentorshipRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [participantId, setParticipantId] = useState('');
  const [title, setTitle] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2026-12-26');
  const [scheduledTime, setScheduledTime] = useState('17:00');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [meetingType, setMeetingType] = useState<'video' | 'in-person' | 'phone'>('video');
  const [meetingLink, setMeetingLink] = useState('');
  const [agenda, setAgenda] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sessRes, reqRes, mentorRes] = await Promise.all([
        apiRequest<{ sessions: MentorshipSessionItem[] }>('/api/sessions'),
        apiRequest<{ requests: MentorshipRequestItem[] }>('/api/requests'),
        apiRequest<{ mentors: MentorCard[] }>('/api/mentors'),
      ]);
      setSessions(sessRes.sessions);
      setRequests(reqRes.requests);
      setMentors(mentorRes.mentors);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Unable to load sessions.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) void loadData();
  }, [user, loadData]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const payload =
        user?.role === 'student'
          ? {
              alumniId: participantId,
              title,
              scheduledDate,
              scheduledTime,
              durationMinutes: Number(durationMinutes),
              meetingType,
              meetingLink,
              agenda,
            }
          : {
              studentId: participantId,
              title,
              scheduledDate,
              scheduledTime,
              durationMinutes: Number(durationMinutes),
              meetingType,
              meetingLink,
              agenda,
            };

      await apiRequest('/api/sessions', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setShowForm(false);
      setTitle('');
      setAgenda('');
      setMeetingLink('');
      const msg = 'Mentorship session scheduled.';
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadData();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to schedule session.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const updateSessionStatus = async (id: string, status: 'completed' | 'cancelled') => {
    try {
      await apiRequest(`/api/sessions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const msg = `Session marked as ${status}.`;
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadData();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not update session.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    }
  };

  const alumniMentees = requests
    .filter((r) => r.status === 'accepted')
    .reduce<Array<{ id: string; name: string }>>((acc, r) => {
      if (!acc.some((x) => x.id === r.studentId)) {
        acc.push({ id: r.studentId, name: r.studentName || 'Student' });
      }
      return acc;
    }, []);

  return (
    <DashboardShell
      title="Session Scheduling"
      subtitle="Book and manage 1-on-1 mentorship calls and campus meetings"
      breadcrumb="Workspace / Session Scheduling"
      actions={
        user?.role === 'student' || user?.role === 'alumni' ? (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press whitespace-nowrap"
          >
            {showForm ? 'Close Scheduler' : 'Book New Session'}
          </button>
        ) : null
      }
    >
      <div className="space-y-6">
        <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

        {showForm && (
          <section className="saas-card rounded-2xl p-6 animate-page-enter">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6] mb-4">
              Schedule 1-on-1 Mentorship Session
            </h2>
            <form onSubmit={handleSchedule} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    {user?.role === 'student' ? 'Select Alumni Mentor *' : 'Select Mentee *'}
                  </label>
                  <select
                    required
                    value={participantId}
                    onChange={(e) => setParticipantId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  >
                    <option value="">Choose participant...</option>
                    {user?.role === 'student'
                      ? mentors.map((m) => (
                          <option key={m.userId} value={m.userId}>
                            {m.fullName} — {m.company}
                          </option>
                        ))
                      : alumniMentees.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Session Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Resume Review & Interview Prep"
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Time *</label>
                    <input
                      type="time"
                      required
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Duration</label>
                    <select
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                    >
                      <option value="30">30 min</option>
                      <option value="45">45 min</option>
                      <option value="60">60 min</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Format</label>
                  <select
                    value={meetingType}
                    onChange={(e) => setMeetingType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  >
                    <option value="video">Video Call</option>
                    <option value="in-person">Campus In-Person</option>
                    <option value="phone">Phone Call</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Meeting Link (optional)
                  </label>
                  <input
                    type="url"
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Session Agenda</label>
                <textarea
                  rows={2}
                  value={agenda}
                  onChange={(e) => setAgenda(e.target.value)}
                  placeholder="Topics and questions to cover..."
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-300 border border-white/15 rounded-lg hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
                >
                  {submitting ? 'Scheduling...' : 'Confirm Session'}
                </button>
              </div>
            </form>
          </section>
        )}

        {loading ? (
          <div className="saas-card rounded-2xl p-6">
            <ListRowSkeleton rows={3} />
          </div>
        ) : sessions.length === 0 ? (
          <div className="saas-card rounded-2xl p-10 text-center space-y-3">
            <div className="font-display text-base font-bold text-[#F3F4F6]">
              No mentorship sessions scheduled yet
            </div>
            {(user?.role === 'student' || user?.role === 'alumni') && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
              >
                Schedule First Session
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((s) => (
              <article key={s._id} className="saas-card rounded-2xl p-6 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#F3F4F6]">{s.title}</h2>
                    <div className="text-xs text-zinc-400 mt-1 tabular-nums">
                      {user?.role === 'student'
                        ? `Mentor: ${s.alumniName} (${s.alumniCompany})`
                        : user?.role === 'alumni'
                        ? `Student: ${s.studentName} (${s.studentDepartment})`
                        : `${s.studentName} with ${s.alumniName}`}
                      <span> · {s.scheduledDate} at {s.scheduledTime}</span>
                      <span> · {s.durationMinutes} min</span>
                      <span className="capitalize"> · {s.meetingType}</span>
                    </div>
                  </div>
                  <StatusText status={s.status} />
                </div>

                {s.agenda && (
                  <p className="text-sm text-zinc-300 whitespace-pre-line leading-relaxed">
                    {s.agenda}
                  </p>
                )}

                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    {s.meetingLink && s.status === 'scheduled' && (
                      <a
                        href={s.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5E7EB] hover:text-white"
                      >
                        <span>Join Meeting Link</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  {s.status === 'scheduled' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateSessionStatus(s._id, 'completed')}
                        className="px-3.5 py-1.5 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-md btn-press"
                      >
                        Mark Completed
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSessionStatus(s._id, 'cancelled')}
                        className="px-3.5 py-1.5 text-xs font-medium border border-white/15 text-zinc-200 hover:bg-white/10 rounded-md btn-press"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
