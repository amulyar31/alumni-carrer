import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useRouter } from '../lib/router';
import { useAuth } from '../context/AuthContext';
import { apiRequest, ApiError } from '../lib/api';
import type { AuthUser, StudentProfile, AlumniProfile } from '../types';

export function LoginPage() {
  const { navigate } = useRouter();
  const { setSession } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'member' | 'admin'>('member');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [adminStatus, setAdminStatus] = useState<{
    hasEnvPasscode: boolean;
    hasClaimedAdmin: boolean;
  } | null>(null);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminName, setAdminName] = useState('Campus Career Admin');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  useEffect(() => {
    apiRequest<{ hasEnvPasscode: boolean; hasClaimedAdmin: boolean }>('/api/auth/admin-status')
      .then((res) => setAdminStatus(res))
      .catch(() => {});
  }, []);

  const handleMemberLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const data = await apiRequest<{
        token: string;
        user: AuthUser;
        profile: StudentProfile | AlumniProfile | null;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setSession(data.token, data.user, data.profile);
      showToast('success', `Welcome back, ${data.user.fullName}.`);
      navigate(data.user.role === 'alumni' ? '/dashboard/alumni' : '/dashboard/student');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to sign in.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const data = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/admin/claim', {
        method: 'POST',
        body: JSON.stringify({
          fullName: adminName,
          email: adminEmail,
          password: adminPassword,
        }),
      });
      setSession(data.token, data.user, null);
      showToast('success', 'Administrator workspace configured.');
      navigate('/dashboard/admin');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Administrator setup failed.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const body = adminStatus?.hasEnvPasscode
        ? { passcode: adminPasscode }
        : { email: adminEmail, password: adminPassword };
      const data = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setSession(data.token, data.user, null);
      showToast('success', 'Signed in to Administrator Control Center.');
      navigate('/dashboard/admin');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Administrator sign in failed.',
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

      <main className="flex-1 flex items-center justify-center px-6 py-12 relative z-10">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 glass-panel rounded-3xl overflow-hidden">
          {/* Left Panel */}
          <div className="lg:col-span-5 bg-[#14161A]/95 text-white p-8 flex flex-col justify-between space-y-8 border-b lg:border-b-0 lg:border-r border-white/10">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl btn-glow flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#0B0C0E]" aria-hidden="true" />
              </div>
              <div className="text-xs font-semibold text-[#D1D5DB]">
                Connecting Experience. Empowering Futures.
              </div>
              <h2 className="font-display text-2xl font-bold leading-snug">
                Your Future Starts With The Right Connection.
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Sign in to manage mentorship requests, schedule 1-on-1 guidance sessions, or browse alumni-referred roles.
              </p>
            </div>

            <div className="space-y-3 pt-6 border-t border-white/10 text-xs text-zinc-300">
              <div className="font-semibold text-[#E5E7EB]">New to AlumniConnect?</div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/register/student')}
                  className="inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/12 text-white font-medium transition-colors"
                >
                  <span>Create Student Account</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D1D5DB]" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/register/alumni')}
                  className="inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/12 text-white font-medium transition-colors"
                >
                  <span>Join Our Alumni Network</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D1D5DB]" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 bg-[#101215]/95 p-7 sm:p-10">
            <h1 className="font-display text-2xl font-bold text-white">Sign In</h1>
            <p className="text-sm text-zinc-400 mt-1">
              Choose your portal below to continue.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-1 p-1 bg-[#0B0C0E] border border-white/10 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setTab('member');
                  setFeedback(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  tab === 'member' ? 'btn-glow text-[#0B0C0E]' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Student & Alumni
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('admin');
                  setFeedback(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  tab === 'admin' ? 'btn-glow text-[#0B0C0E]' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Administrator
              </button>
            </div>

            <div className="mt-5">
              <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />
            </div>

            {tab === 'member' ? (
              <form onSubmit={handleMemberLogin} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 btn-glow disabled:opacity-60 text-[#0B0C0E] text-sm font-semibold rounded-xl btn-press"
                >
                  {submitting ? 'Signing In...' : 'Sign In'}
                </button>

                <div className="pt-4 border-t border-white/10 space-y-2.5">
                  <div className="text-xs font-medium text-zinc-400">
                    Demo accounts for live walkthrough (Demo Data)
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEmail('student@alumniconnect.edu');
                        setPassword('Student@123');
                      }}
                      className="py-2 px-3 border border-white/15 hover:border-white/35 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold text-white transition-colors"
                    >
                      Fill Demo Student
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail('priya.sharma@alumniconnect.edu');
                        setPassword('Alumni@123');
                      }}
                      className="py-2 px-3 border border-white/15 hover:border-white/35 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold text-white transition-colors"
                    >
                      Fill Demo Alumni
                    </button>
                  </div>
                </div>
              </form>
            ) : adminStatus && !adminStatus.hasEnvPasscode && !adminStatus.hasClaimedAdmin ? (
              <form onSubmit={handleAdminClaim} className="mt-5 space-y-4">
                <div className="p-3.5 bg-white/[0.06] border border-white/15 rounded-xl text-xs text-zinc-200 leading-relaxed">
                  First-run setup: Create the initial administrator account for this workspace. Setup locks automatically once claimed.
                </div>
                <div>
                  <label htmlFor="adm-name" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Administrator Name
                  </label>
                  <input
                    id="adm-name"
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                  />
                </div>
                <div>
                  <label htmlFor="adm-email" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Administrator Email
                  </label>
                  <input
                    id="adm-email"
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@university.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                  />
                </div>
                <div>
                  <label htmlFor="adm-pass" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Password (min 8 chars)
                  </label>
                  <input
                    id="adm-pass"
                    type="password"
                    required
                    minLength={8}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 btn-glow disabled:opacity-60 text-[#0B0C0E] text-sm font-semibold rounded-xl btn-press"
                >
                  {submitting ? 'Setting Up Admin...' : 'Claim Administrator Account'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
                {adminStatus?.hasEnvPasscode ? (
                  <div>
                    <label htmlFor="adm-passcode" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Administrator Passcode
                    </label>
                    <input
                      id="adm-passcode"
                      type="password"
                      required
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label htmlFor="adm-login-email" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        Administrator Email
                      </label>
                      <input
                        id="adm-login-email"
                        type="email"
                        required
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="adm-login-pass" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        Administrator Password
                      </label>
                      <input
                        id="adm-login-pass"
                        type="password"
                        required
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm dark-input"
                      />
                    </div>
                  </>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 btn-glow disabled:opacity-60 text-[#0B0C0E] text-sm font-semibold rounded-xl btn-press"
                >
                  {submitting ? 'Verifying...' : 'Sign In as Administrator'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
