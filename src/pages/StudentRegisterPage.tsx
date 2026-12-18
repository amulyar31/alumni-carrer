import React, { useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useRouter } from '../lib/router';
import { useAuth } from '../context/AuthContext';
import { apiRequest, ApiError } from '../lib/api';
import { DEPARTMENTS, type AuthUser, type StudentProfile } from '../types';

export function StudentRegisterPage() {
  const { navigate } = useRouter();
  const { setSession } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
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
      const data = await apiRequest<{ token: string; user: AuthUser; profile: StudentProfile }>(
        '/api/auth/register/student',
        {
          method: 'POST',
          body: JSON.stringify({
            ...form,
            graduationYear: Number(form.graduationYear),
          }),
        }
      );
      setSession(data.token, data.user, data.profile);
      showToast('success', 'Student account created. Welcome to AlumniConnect!');
      navigate('/dashboard/student');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Unable to register student account.',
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
              Student Onboarding
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Create Your Student Profile
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5">
              Connect with verified alumni mentors, book 1-on-1 guidance sessions, and apply for internships.
            </p>
          </div>

          <div className="mb-6">
            <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="s-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="s-name"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Ananya Rao"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>

              <div>
                <label htmlFor="s-email" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  College Email *
                </label>
                <input
                  id="s-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ananya@university.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>

              <div>
                <label htmlFor="s-password" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Password (min 8 chars) *
                </label>
                <input
                  id="s-password"
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>

              <div>
                <label htmlFor="s-dept" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Department *
                </label>
                <select
                  id="s-dept"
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
                <label htmlFor="s-degree" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Degree Program
                </label>
                <input
                  id="s-degree"
                  type="text"
                  value={form.degree}
                  onChange={(e) => setForm({ ...form, degree: e.target.value })}
                  placeholder="B.Tech / M.Tech / MBA"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="s-grad" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Grad Year *
                  </label>
                  <input
                    id="s-grad"
                    type="number"
                    min={2024}
                    max={2035}
                    required
                    value={form.graduationYear}
                    onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums dark-input"
                  />
                </div>
                <div>
                  <label htmlFor="s-cgpa" className="block text-xs font-semibold text-slate-300 mb-1.5">
                    GPA / CGPA
                  </label>
                  <input
                    id="s-cgpa"
                    type="text"
                    value={form.cgpa}
                    onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                    placeholder="8.8"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm tabular-nums dark-input"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="s-skills" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Skills (comma-separated)
              </label>
              <input
                id="s-skills"
                type="text"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="React, Python, SQL, System Design"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />
            </div>

            <div>
              <label htmlFor="s-interests" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Career Interests (comma-separated)
              </label>
              <input
                id="s-interests"
                type="text"
                value={form.careerInterests}
                onChange={(e) => setForm({ ...form, careerInterests: e.target.value })}
                placeholder="Backend Engineering, Applied ML, Product Management"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />
            </div>

            <div>
              <label htmlFor="s-bio" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Short Academic Bio
              </label>
              <textarea
                id="s-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Share your current coursework, projects, and mentorship goals."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="s-linkedin" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  LinkedIn URL (optional)
                </label>
                <input
                  id="s-linkedin"
                  type="url"
                  value={form.linkedinUrl}
                  onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>
              <div>
                <label htmlFor="s-resume" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Resume Link (optional)
                </label>
                <input
                  id="s-resume"
                  type="url"
                  value={form.resumeUrl}
                  onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 btn-glow disabled:opacity-60 text-[#0B0C0E] text-sm font-semibold rounded-xl btn-press"
              >
                {submitting ? 'Creating Account...' : 'Complete Student Registration'}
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
