import React, { useEffect, useState, useRef } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Briefcase,
  GraduationCap,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { DashboardShell } from '../components/layout/DashboardShell';
import { Avatar } from '../components/ui/Avatar';
import { MentorCardSkeleton } from '../components/ui/Skeleton';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../lib/router';
import { apiRequest, ApiError } from '../lib/api';
import type { MentorCard, CareerAdviceItem } from '../types';

interface MentorDetailResponse {
  mentor: MentorCard;
  advice: CareerAdviceItem[];
  opportunities: Array<{
    _id: string;
    title: string;
    company: string;
    type: string;
    location: string;
    mode: string;
    deadline: string;
  }>;
}

export function MentorProfilePage({ mentorId }: { mentorId: string }) {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();
  const requestPanelRef = useRef<HTMLElement | null>(null);

  const [detail, setDetail] = useState<MentorDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const [reqTopic, setReqTopic] = useState('');
  const [reqGoals, setReqGoals] = useState('');
  const [reqTimeline, setReqTimeline] = useState('Next 4 weeks');
  const [reqMessage, setReqMessage] = useState('');
  const [submittingReq, setSubmittingReq] = useState(false);

  const [showBooking, setShowBooking] = useState(false);
  const [sessTitle, setSessTitle] = useState('');
  const [sessDate, setSessDate] = useState('2026-12-28');
  const [sessTime, setSessTime] = useState('17:00');
  const [sessType, setSessType] = useState<'video' | 'in-person' | 'phone'>('video');
  const [sessAgenda, setSessAgenda] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiRequest<MentorDetailResponse>(`/api/mentors/${mentorId}`)
      .then((res) => setDetail(res))
      .catch(() => setDetail(null))
      .finally(() => setLoading(false));
  }, [mentorId]);

  const scrollToRequestForm = () => {
    requestPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmittingReq(true);
    setFeedback(null);
    try {
      await apiRequest('/api/requests', {
        method: 'POST',
        body: JSON.stringify({
          alumniId: mentorId,
          topic: reqTopic,
          goals: reqGoals,
          preferredTimeline: reqTimeline,
          message: reqMessage,
        }),
      });
      setReqTopic('');
      setReqGoals('');
      setReqMessage('');
      setFeedback({ type: 'success', text: 'Mentorship request sent to mentor.' });
      showToast('success', 'Mentorship request sent successfully.');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to send request.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setSubmittingReq(false);
    }
  };

  const handleBookSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingBusy(true);
    setFeedback(null);
    try {
      await apiRequest('/api/sessions', {
        method: 'POST',
        body: JSON.stringify({
          alumniId: mentorId,
          title: sessTitle,
          scheduledDate: sessDate,
          scheduledTime: sessTime,
          durationMinutes: 45,
          meetingType: sessType,
          agenda: sessAgenda,
        }),
      });
      setShowBooking(false);
      setSessTitle('');
      setSessAgenda('');
      setFeedback({ type: 'success', text: 'Mentorship session scheduled successfully.' });
      showToast('success', 'Mentorship session booked.');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to schedule session.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setBookingBusy(false);
    }
  };

  const inner = loading ? (
    <div className="space-y-6">
      <MentorCardSkeleton />
    </div>
  ) : !detail ? (
    <div className="saas-card rounded-2xl p-10 text-center space-y-3">
      <div className="font-display text-lg font-bold text-[#F3F4F6]">Mentor not found</div>
      <button
        type="button"
        onClick={() => navigate('/mentors')}
        className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press"
      >
        Back to Directory
      </button>
    </div>
  ) : (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/mentors')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Mentor Directory</span>
      </button>

      <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

      {/* Architectural Editorial Profile Header */}
      <section className="saas-card rounded-3xl overflow-hidden">
        <div className="h-32 sm:h-36 bg-gradient-to-r from-[#111317] via-[#1C1F24] to-[#2B2F37] relative overflow-hidden border-b border-white/[0.06]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/[0.09] blur-2xl"
          />
        </div>
        <div className="px-6 sm:px-8 pb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 -mt-12">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5">
              <div className="ring-4 ring-[#14161A] rounded-2xl inline-block w-fit bg-[#14161A] shadow-xl">
                <Avatar name={detail.mentor.fullName} src={detail.mentor.avatarUrl} size="xl" />
              </div>
              <div className="space-y-1.5 pt-1 sm:pt-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F4F6]">
                    {detail.mentor.fullName}
                  </h2>
                  {detail.mentor.isVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5E7EB]">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Verified Alumni</span>
                    </span>
                  )}
                </div>
                <div className="text-sm sm:text-base font-medium text-zinc-200">
                  {detail.mentor.designation} at{' '}
                  <span className="text-[#E5E7EB] font-semibold">{detail.mentor.company}</span>
                </div>
                <div className="text-xs text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                  <span>{detail.mentor.department}</span>
                  <span aria-hidden="true">·</span>
                  <span>Class of {detail.mentor.graduationYear}</span>
                  {detail.mentor.location && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                        {detail.mentor.location}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {detail.mentor.linkedinUrl && (
                <a
                  href={detail.mentor.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-white/15 hover:border-white/35 rounded-xl text-xs font-semibold text-[#F3F4F6] bg-white/5 btn-press"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#D1D5DB]" />
                </a>
              )}
              <button
                type="button"
                onClick={scrollToRequestForm}
                className="px-5 py-2.5 text-xs font-semibold text-[#0B0C0E] btn-glow rounded-xl btn-press whitespace-nowrap"
              >
                Request Mentorship
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <section className="saas-card rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#F3F4F6]">
              Professional Biography
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed">{detail.mentor.bio}</p>
            {detail.mentor.careerAdvice && (
              <div className="p-4 bg-white/[0.05] border border-white/15 rounded-xl space-y-1">
                <div className="text-xs font-semibold text-[#E5E7EB]">Mentor Career Tip</div>
                <p className="text-sm text-zinc-100 leading-relaxed">
                  “{detail.mentor.careerAdvice}”
                </p>
              </div>
            )}
          </section>

          <section className="saas-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 text-[#F3F4F6]">
              <Briefcase className="w-4 h-4 text-[#D1D5DB]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold">Work Experience Timeline</h3>
            </div>

            <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-white/15">
              <div className="relative">
                <span className="absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full bg-[#E5E7EB] ring-4 ring-white/15" />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-sm font-bold text-[#F3F4F6]">{detail.mentor.designation}</div>
                  <div className="text-xs font-mono text-[#E5E7EB] tabular-nums">Present</div>
                </div>
                <div className="text-sm font-semibold text-[#D1D5DB]">{detail.mentor.company}</div>
                <div className="text-xs text-zinc-400 mt-1 tabular-nums">
                  {detail.mentor.industry} · {detail.mentor.experienceYears} years total industry tenure
                  {detail.mentor.location ? ` · ${detail.mentor.location}` : ''}
                </div>
              </div>

              <div className="relative">
                <span className="absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full bg-zinc-400 ring-4 ring-zinc-400/20" />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-sm font-bold text-[#F3F4F6]">
                    Graduated — {detail.mentor.department}
                  </div>
                  <div className="text-xs font-mono text-zinc-400 tabular-nums">
                    Class of {detail.mentor.graduationYear}
                  </div>
                </div>
                <div className="text-xs text-zinc-400 mt-1 inline-flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                  <span>
                    {detail.mentor.isVerified
                      ? 'Verified Institutional Alumnus'
                      : 'Pending Alumni Verification'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="saas-card rounded-2xl p-6 space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#F3F4F6] mb-3">
                Skills & Expertise
              </h3>
              <div className="flex flex-wrap gap-2">
                {detail.mentor.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 text-xs font-medium text-zinc-200 bg-white/5 border border-white/10 rounded-md"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <h3 className="font-display text-base font-bold text-[#F3F4F6] mb-2">
                Mentorship Interests
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                {detail.mentor.industry} career transitions · Technical & portfolio feedback · Interview preparation for {detail.mentor.department} students
              </p>
            </div>

            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h3 className="font-display text-base font-bold text-[#F3F4F6] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#D1D5DB]" aria-hidden="true" />
                  <span>Mentorship Availability</span>
                </h3>
                <span
                  className={`text-xs font-semibold ${
                    detail.mentor.availableForMentorship ? 'text-emerald-300' : 'text-zinc-400'
                  }`}
                >
                  {detail.mentor.availableForMentorship ? 'Open for Requests' : 'Currently Full'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(detail.mentor.availabilitySlots.length
                  ? detail.mentor.availabilitySlots
                  : ['Flexible by appointment']
                ).map((slot) => (
                  <span
                    key={slot}
                    className="px-2.5 py-1 text-xs font-mono text-zinc-200 bg-white/[0.06] border border-white/15 rounded-md tabular-nums"
                  >
                    {slot}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {detail.opportunities.length > 0 && (
            <section className="saas-card rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#F3F4F6]">
                Opportunities Shared by {detail.mentor.fullName}
              </h3>
              <div className="divide-y divide-white/10">
                {detail.opportunities.map((o) => (
                  <div key={o._id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#F3F4F6]">{o.title}</div>
                      <div className="text-xs text-zinc-400 capitalize">
                        {o.type} · {o.mode} · {o.location}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/opportunities')}
                      className="text-xs font-semibold text-[#E5E7EB] hover:text-white whitespace-nowrap"
                    >
                      View Details
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Action Column */}
        <div className="lg:col-span-5 space-y-6">
          <section ref={requestPanelRef} className="saas-card rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#F3F4F6]">
              Request Mentorship
            </h3>

            {!user ? (
              <div className="space-y-3">
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Sign in with a student account to send mentorship requests or book 1-on-1 guidance sessions.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="w-full py-2.5 px-4 btn-glow text-[#0B0C0E] text-sm font-semibold rounded-xl btn-press"
                >
                  Sign In to Request Mentorship
                </button>
              </div>
            ) : user.role !== 'student' ? (
              <p className="text-sm text-zinc-400">
                Mentorship requests can be initiated by registered student accounts.
              </p>
            ) : (
              <>
                <form onSubmit={handleSendRequest} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">
                      Mentorship Topic *
                    </label>
                    <input
                      type="text"
                      required
                      value={reqTopic}
                      onChange={(e) => setReqTopic(e.target.value)}
                      placeholder="e.g. Summer Internship Resume & Interview Prep"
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
                      Specific Goals
                    </label>
                    <input
                      type="text"
                      value={reqGoals}
                      onChange={(e) => setReqGoals(e.target.value)}
                      placeholder="e.g. Mock interview and architecture review"
                      className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                    />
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
                      placeholder="Introduce your background and what you hope to learn."
                      className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingReq}
                    className="w-full py-2.5 px-4 btn-glow text-[#0B0C0E] text-sm font-semibold rounded-xl btn-press"
                  >
                    {submittingReq ? 'Sending Request...' : 'Request Mentorship'}
                  </button>
                </form>

                <div className="pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setShowBooking((prev) => !prev)}
                    className="w-full py-2.5 px-4 border border-white/15 hover:border-white/35 text-[#F3F4F6] hover:bg-white/5 text-xs font-semibold rounded-xl transition-colors"
                  >
                    {showBooking ? 'Hide Session Scheduler' : 'Schedule 1-on-1 Session'}
                  </button>

                  {showBooking && (
                    <form onSubmit={handleBookSession} className="mt-4 space-y-3 pt-4 border-t border-white/10">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1">Session Title *</label>
                        <input
                          type="text"
                          required
                          value={sessTitle}
                          onChange={(e) => setSessTitle(e.target.value)}
                          placeholder="Portfolio Walkthrough"
                          className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">Date *</label>
                          <input
                            type="date"
                            required
                            value={sessDate}
                            onChange={(e) => setSessDate(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">Time *</label>
                          <input
                            type="time"
                            required
                            value={sessTime}
                            onChange={(e) => setSessTime(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg text-sm tabular-nums dark-input"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1">Meeting Format</label>
                        <select
                          value={sessType}
                          onChange={(e) => setSessType(e.target.value as any)}
                          className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                        >
                          <option value="video">Video Call</option>
                          <option value="in-person">Campus In-Person</option>
                          <option value="phone">Phone Call</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1">Agenda</label>
                        <textarea
                          rows={2}
                          value={sessAgenda}
                          onChange={(e) => setSessAgenda(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={bookingBusy}
                        className="w-full py-2.5 px-4 bg-white/10 hover:bg-white/15 border border-white/15 text-[#F3F4F6] text-xs font-semibold rounded-xl btn-press"
                      >
                        {bookingBusy ? 'Booking...' : 'Confirm Session Booking'}
                      </button>
                    </form>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );

  if (user) {
    return (
      <DashboardShell
        title={detail?.mentor.fullName || 'Mentor Profile'}
        breadcrumb="Mentor Directory / Profile"
      >
        {inner}
      </DashboardShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">{inner}</main>
      <Footer />
    </div>
  );
}
