import React, { useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useRouter } from '../lib/router';
import { useAuth } from '../context/AuthContext';
import { apiRequest, ApiError } from '../lib/api';
import { DEPARTMENTS, type AuthUser, type AlumniProfile } from '../types';

export function AlumniRegisterPage() {
  const { navigate } = useRouter();
  const { setSession } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    graduationYear: '2018',
    department: DEPARTMENTS[0],
    company: '',
    designation: '',
    industry: 'Technology',
    experienceYears: '5',
    location: '',
    skills: '',
    availabilitySlots: 'Wed 6:00 PM, Sat 10:00 AM',
    bio: '',
    careerAdvice: '',
    linkedinUrl: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (form.password.length < 8) {
      setFeedback({ type: 'error', text: 'Password must be at least 8 characters long.' });
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest<{ token: string; user: AuthUser; profile: AlumniProfile }>(
        '/api/auth/register/alumni',
        {
          method: 'POST',
          body: JSON.stringify({
            ...form,
            graduationYear: Number(form.graduationYear),
            experienceYears: Number(form.experienceYears),
          }),
        }
      );
      setSession(data.token, data.user, data.profile);
      showToast('success', 'Alumni mentor profile created!');
      navigate('/dashboard/alumni');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Unable to register alumni account.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E] relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full bg-white/[0.06] blur-3xl"
      />
      <Navbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-12 relative z-10">
        <div className="glass-panel rounded-3xl p-6 sm:p-10">
          <div className="mb-8">
            <div className="text-xs font-semibold text-[#D1D5DB] mb-1.5">
              Alumni Mentor Onboarding
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Join Our Alumni Network
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5">
              Guide current students, host mentoring sessions, and share internship or full-time openings. Profiles are verified by an administrator.
            </p>
          </div>

          <div className="mb-6">
            <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="a-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="a-name"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Siddharth Nair"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>

              <div>
                <label htmlFor="a-email" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Professional Email *
                </label>
                <input
                  id="a-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="siddharth@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>

              <div>
                <label htmlFor="a-password" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Password (min 8 chars) *
                </label>
                <input
                  id="a-password"
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>

              <div>
                <label htmlFor="a-dept" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Graduated Department *
                </label>
                <select
                  id="a-dept"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="a-company" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Current Company *
                </label>
                <input
                  id="a-company"
                  type="text"
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="e.g. Microsoft"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>

              <div>
                <label htmlFor="a-desig" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Designation / Title *
                </label>
                <input
                  id="a-desig"
                  type="text"
                  required
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="a-grad" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Grad Year *
                  </label>
                  <input
                    id="a-grad"
                    type="number"
                    min={1970}
                    max={2026}
                    required
                    value={form.graduationYear}
                    onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums dark-input"
                  />
                </div>
                <div>
                  <label htmlFor="a-exp" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Experience (yrs)
                  </label>
                  <input
                    id="a-exp"
                    type="number"
                    min={0}
                    max={50}
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums dark-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="a-location" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Location
                </label>
                <input
                  id="a-location"
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Seattle, WA"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="a-skills" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Expertise & Skills (comma-separated)
              </label>
              <input
                id="a-skills"
                type="text"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="Cloud Architecture, System Design, Engineering Management"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />
            </div>

            <div>
              <label htmlFor="a-slots" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Preferred Mentoring Slots (comma-separated)
              </label>
              <input
                id="a-slots"
                type="text"
                value={form.availabilitySlots}
                onChange={(e) => setForm({ ...form, availabilitySlots: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />
            </div>

            <div>
              <label htmlFor="a-bio" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Professional Summary
              </label>
              <textarea
                id="a-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Briefly describe your career path and how you can help students."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />
            </div>

            <div>
              <label htmlFor="a-advice" className="block text-xs font-semibold text-slate-300 mb-1.5">
                One Key Career Tip for Students
              </label>
              <input
                id="a-advice"
                type="text"
                value={form.careerAdvice}
                onChange={(e) => setForm({ ...form, careerAdvice: e.target.value })}
                placeholder="e.g. Focus on building depth in one domain before chasing every new framework."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />
            </div>

            <div>
              <label htmlFor="a-linkedin" className="block text-xs font-semibold text-slate-300 mb-1.5">
                LinkedIn Profile URL (for verification)
              </label>
              <input
                id="a-linkedin"
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 btn-glow disabled:opacity-60 text-[#0B0C0E] text-sm font-semibold rounded-xl btn-press"
              >
                {submitting ? 'Submitting Profile...' : 'Complete Alumni Registration'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-sm font-semibold text-[#E5E7EB] hover:text-white"
              >
                Already registered? Sign in
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
