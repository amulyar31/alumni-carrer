import React, { useState } from 'react';
import { GraduationCap, ShieldCheck, Users, Briefcase } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { useRouter } from '../lib/router';

export function AboutPage() {
  const { navigate } = useRouter();
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E] text-[#F3F4F6]">
      <Navbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-white/[0.08]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 right-0 w-96 h-96 rounded-full bg-white/[0.08] blur-3xl"
          />
          <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <div className="text-xs sm:text-sm font-semibold text-[#D1D5DB]">About AlumniConnect</div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F3F4F6] text-balance">
                Connecting Experience. Empowering Futures.
              </h1>
              <p className="text-zinc-300 leading-relaxed">
                AlumniConnect turns a college’s alumni network into an active, structured mentorship ecosystem. Students receive candid portfolio reviews, interview preparation, and career direction directly from graduates working in their target industries.
              </p>
              <p className="text-zinc-300 leading-relaxed">
                Every alumni profile is reviewed and verified by campus administrators so students engage with trusted mentors in a transparent, accountable environment.
              </p>
            </div>

            <div className="lg:col-span-6 flex">
              {!imgError ? (
                <div className="w-full rounded-2xl overflow-hidden border border-white/15 bg-[#14161A] min-h-[280px] relative">
                  <img
                    src="/src/assets/images/about_networking_seminar_1797571935331.jpg"
                    alt="Alumni career roundtable with college students in a seminar room"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/70 via-transparent to-transparent" />
                </div>
              ) : (
                <div className="w-full rounded-2xl border border-white/15 bg-[#14161A] text-white p-8 flex flex-col justify-end min-h-[280px]">
                  <GraduationCap className="w-9 h-9 text-zinc-200 mb-3" />
                  <div className="font-display text-lg font-semibold">Institutional Career Roundtable</div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Three Connected Roles Across One Platform
            </h2>
            <p className="text-zinc-400 mt-2">
              Dedicated workspaces tailored for students, alumni mentors, and campus administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="saas-card saas-card-hover rounded-2xl p-7 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-zinc-200">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">01. Students</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Build an academic and skills profile, filter mentors by department or company, send structured mentorship requests, schedule 1-on-1 sessions, and apply to alumni-posted internships.
              </p>
              <button
                type="button"
                onClick={() => navigate('/register/student')}
                className="text-sm font-semibold text-[#E5E7EB] hover:text-white"
              >
                Create student account
              </button>
            </div>

            <div className="saas-card saas-card-hover rounded-2xl p-7 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-zinc-200">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">02. Alumni Mentors</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Share professional experience and availability, review incoming mentorship requests, host career guidance sessions, publish industry advice, and post internships or new-grad jobs.
              </p>
              <button
                type="button"
                onClick={() => navigate('/register/alumni')}
                className="text-sm font-semibold text-[#E5E7EB] hover:text-white"
              >
                Join as alumni mentor
              </button>
            </div>

            <div className="saas-card saas-card-hover rounded-2xl p-7 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-zinc-200">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">03. Administrators</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Verify alumni employment credentials, manage student and alumni account status, oversee job postings, and analyze department-level mentorship participation.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-sm font-semibold text-[#E5E7EB] hover:text-white"
              >
                Administrator sign in
              </button>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="glass-panel rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-white/[0.08] border border-white/15 text-zinc-200 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Explore live opportunities & career guides
                </h3>
                <p className="text-sm text-zinc-300 mt-1">
                  Browse open internships, full-time roles, and practical career advice shared by verified graduates.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/opportunities')}
                className="px-4 py-2.5 text-xs font-semibold text-[#0B0C0E] btn-glow rounded-lg btn-press whitespace-nowrap"
              >
                Browse Opportunities
              </button>
              <button
                type="button"
                onClick={() => navigate('/guidance')}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg btn-press whitespace-nowrap"
              >
                Career Guidance
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
