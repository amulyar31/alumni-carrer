import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Briefcase,
  Calendar,
  Compass,
  MapPin,
  Clock,
  CheckCircle2,
  TrendingUp,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Avatar } from '../components/ui/Avatar';
import { CompanyMonogram } from '../components/ui/CompanyMonogram';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { MentorCardSkeleton } from '../components/ui/Skeleton';
import { useRouter } from '../lib/router';
import { apiRequest } from '../lib/api';
import type { MentorCard, OpportunityItem } from '../types';

const INDUSTRY_SECTORS = [
  'Cloud & Infrastructure',
  'Cybersecurity & Defense',
  'Fintech & Payments',
  'AI & Applied ML',
  'Enterprise SaaS',
  'IT Services & Consulting',
];

const PARTNER_COMPANIES = [
  'Google',
  'AWS',
  'Wipro',
  'TCS',
  'Palo Alto Networks',
  'Stripe',
];

const DEMO_TESTIMONIALS = [
  {
    quote:
      'Two architecture review sessions with a Stripe principal architect transformed how I explained my distributed cache project during internship interviews.',
    name: 'Aarav Patel',
    context: 'B.Tech Computer Science · Class of 2027 (Demo Data)',
  },
  {
    quote:
      'Instead of sending cold messages on social media, I booked a 45-minute mock valuation review with an alumna in tech banking and landed my summer analyst offer.',
    name: 'Maya Lin',
    context: 'MBA Finance · Class of 2027 (Demo Data)',
  },
  {
    quote:
      'Reviewing my cloud threat model with a Google security engineer and practicing SOC triage with a Wipro mentor gave me total confidence for my cybersecurity placements.',
    name: 'Karthik Reddy',
    context: 'B.Tech Cybersecurity · Class of 2026 (Demo Data)',
  },
];

export function HomePage() {
  const { navigate } = useRouter();
  const [mentors, setMentors] = useState<MentorCard[]>([]);
  const [allMentorCount, setAllMentorCount] = useState<number>(10);
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [allOppCount, setAllOppCount] = useState<number>(9);
  const [loading, setLoading] = useState(true);
  const [heroImgError, setHeroImgError] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest<{ mentors: MentorCard[] }>('/api/mentors').catch(() => ({ mentors: [] })),
      apiRequest<{ opportunities: OpportunityItem[] }>('/api/opportunities?status=active').catch(() => ({
        opportunities: [],
      })),
    ])
      .then(([mRes, oRes]) => {
        if (mRes.mentors.length > 0) {
          setAllMentorCount(mRes.mentors.length);
          const verified = mRes.mentors.filter((m) => m.isVerified);
          setMentors((verified.length ? verified : mRes.mentors).slice(0, 3));
        }
        if (oRes.opportunities.length > 0) {
          setAllOppCount(oRes.opportunities.length);
          setOpportunities(oRes.opportunities.slice(0, 3));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const heroMentor = mentors[0];
  const heroOpp = opportunities[0];

  const scrollToWorkflow = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E] text-[#F3F4F6] overflow-x-clip">
      <Navbar />

      <main className="flex-1">
        {/* Cinematic Monochrome Grey Hero Composition */}
        <section className="relative overflow-hidden border-b border-white/[0.08]">
          {/* Subtle Silver & Pewter Studio Orbs */}
          <div
            aria-hidden="true"
            className="animate-hero-mesh pointer-events-none absolute -top-36 right-[10%] w-[640px] h-[520px] rounded-full bg-gradient-to-br from-white/[0.11] via-zinc-300/[0.07] to-zinc-600/[0.1] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-32 top-1/3 w-[420px] h-[420px] rounded-full bg-zinc-400/[0.08] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-1/4 -bottom-24 w-[420px] h-[360px] rounded-full bg-zinc-500/[0.08] blur-3xl"
          />

          {/* Architectural Grid Mesh */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(156,163,175,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(156,163,175,0.16) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
              maskImage: 'radial-gradient(ellipse 80% 70% at 55% 45%, black 35%, transparent 100%)',
            }}
          />

          <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Focal Headline, Supporting Text & Primary CTAs */}
            <div className="lg:col-span-6 space-y-6 relative z-20">
              <div className="text-xs sm:text-sm font-semibold tracking-wide text-[#D1D5DB]">
                Connecting Experience. Empowering Futures.
              </div>

              <h1
                className="font-display font-extrabold tracking-tight leading-[1.06] text-balance bg-gradient-to-b from-[#FFFFFF] via-[#E5E7EB] to-[#9CA3AF] bg-clip-text text-transparent pb-1"
                style={{ fontSize: 'clamp(2.35rem, 4.3vw, 3.85rem)' }}
              >
                Your Future Starts With The Right Connection.
              </h1>

              <p className="text-base sm:text-lg text-[#9CA3AF] max-w-xl leading-relaxed">
                Connect with experienced alumni, unlock professional opportunities and discover the guidance that transforms your career journey.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/mentors')}
                  className="group inline-flex items-center gap-2.5 px-6 py-3.5 btn-glow text-[#0B0C0E] text-sm font-semibold rounded-xl btn-press whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1D5DB]"
                >
                  <span>Find Your Mentor</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={scrollToWorkflow}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 hover:border-white/35 text-[#F3F4F6] text-sm font-semibold rounded-xl backdrop-blur-md btn-press whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1D5DB]"
                >
                  <span>Explore Alumni Network</span>
                </button>
              </div>

              {/* Animated Key Metrics Strip */}
              <div className="pt-6 border-t border-white/[0.08] grid grid-cols-3 gap-6 max-w-md">
                <div>
                  <div className="font-mono text-2xl font-bold text-[#F3F4F6]">
                    <AnimatedCounter value={allMentorCount} suffix="+" />
                  </div>
                  <div className="text-xs text-[#9CA3AF] mt-0.5">Alumni Mentors</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-[#E5E7EB]">
                    <AnimatedCounter value={allOppCount} />
                  </div>
                  <div className="text-xs text-[#9CA3AF] mt-0.5">Active Openings</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-[#D1D5DB]">
                    <AnimatedCounter value={100} suffix="%" />
                  </div>
                  <div className="text-xs text-[#9CA3AF] mt-0.5">Admin Verified</div>
                </div>
              </div>
            </div>

            {/* Right Column: Layered Hero Visual Composition */}
            <div className="lg:col-span-6 relative">
              <div className="relative sm:min-h-[470px] flex items-center justify-center">
                {/* Animated Connection Lines SVG */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 560 470"
                  fill="none"
                  className="hidden sm:block pointer-events-none absolute inset-0 w-full h-full z-10"
                >
                  <defs>
                    <linearGradient id="ac-conn-line-1" x1="40" y1="60" x2="480" y2="390" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#F3F4F6" stopOpacity="0.55" />
                      <stop offset="50%" stopColor="#9CA3AF" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#D1D5DB" stopOpacity="0.55" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M65 80 C 175 130, 355 80, 480 120"
                    stroke="url(#ac-conn-line-1)"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                  />
                  <path
                    d="M85 385 C 210 340, 350 400, 475 350"
                    stroke="url(#ac-conn-line-1)"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                  />
                  <circle cx="65" cy="80" r="4" fill="#E5E7EB" />
                  <circle cx="480" cy="120" r="4" fill="#9CA3AF" />
                  <circle cx="85" cy="385" r="4" fill="#D1D5DB" />
                  <circle cx="475" cy="350" r="4" fill="#E5E7EB" />
                </svg>

                {/* Central Large Professional Alumni Portrait Frame */}
                <div className="relative w-full sm:w-[82%] h-[320px] sm:h-[395px] rounded-3xl overflow-hidden glass-panel p-2">
                  <div className="relative w-full h-full rounded-[18px] overflow-hidden bg-[#14161A]">
                    {!heroImgError ? (
                      <img
                        src="/src/assets/images/hero_campus_mentorship_1797571933700.jpg"
                        alt="Alumni mentor guiding a college student during a career strategy session"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#1C1F24] via-[#14161A] to-[#0B0C0E] flex flex-col items-center justify-center p-6 text-center">
                        <GraduationCap className="w-12 h-12 text-[#D1D5DB] mb-3" />
                        <div className="font-display text-lg font-bold text-white">
                          Verified Alumni Mentorship
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/85 via-[#0B0C0E]/20 to-transparent" />
                  </div>
                </div>

                {/* Desktop Floating Translucent Glass Cards */}
                {/* 1. Floating Mentor Profile Card (Top-Left) */}
                <button
                  type="button"
                  onClick={() => navigate(heroMentor ? `/mentors/${heroMentor.userId}` : '/mentors')}
                  className="hidden sm:flex animate-float-subtle glass-panel rounded-2xl p-3.5 w-[248px] text-left absolute left-0 top-2 items-center gap-3 z-20 hover:border-white/35 transition-colors"
                >
                  <Avatar
                    name={heroMentor?.fullName || 'Priya Sharma'}
                    src={heroMentor?.avatarUrl || '/src/assets/images/mentor_avatar_priya_1797571932722.jpg'}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-[#F3F4F6] truncate">
                        {heroMentor?.fullName || 'Priya Sharma'}
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-[#E5E7EB] shrink-0" aria-hidden="true" />
                    </div>
                    <div className="text-[11px] text-[#9CA3AF] truncate">
                      {heroMentor?.designation || 'Principal Systems Architect'}
                    </div>
                    <div className="text-[11px] font-semibold text-[#D1D5DB] truncate mt-0.5 tabular-nums">
                      {heroMentor?.company || 'Stripe'} · Class of {heroMentor?.graduationYear || 2016}
                    </div>
                  </div>
                </button>

                {/* 2. AI Mentor Match Percentage Widget (Top-Right) */}
                <button
                  type="button"
                  onClick={() => navigate('/mentors')}
                  className="hidden sm:flex animate-float-delayed glass-panel rounded-2xl p-3.5 w-[216px] text-left absolute right-0 top-6 items-center gap-3 z-20 hover:border-white/35 transition-colors"
                >
                  <div className="relative w-11 h-11 shrink-0">
                    <svg viewBox="0 0 44 44" className="w-11 h-11 -rotate-90">
                      <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" />
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        fill="none"
                        stroke="#E5E7EB"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray="106 113"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-bold text-[#F3F4F6] tabular-nums">
                      94%
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#F3F4F6]">Mentor Match</div>
                    <div className="text-[11px] text-[#9CA3AF] leading-tight mt-0.5">
                      Skills & dept fit (Demo Data)
                    </div>
                  </div>
                </button>

                {/* 3. Mentorship Request Notification (Bottom-Left) */}
                <button
                  type="button"
                  onClick={() => navigate('/requests')}
                  className="hidden sm:block animate-float-delayed glass-panel rounded-2xl p-3.5 w-[240px] text-left absolute left-0 bottom-2 z-20 hover:border-white/35 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-semibold text-[#D1D5DB]">Mentorship Request</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                  </div>
                  <div className="text-xs font-bold text-[#F3F4F6] leading-snug">
                    1-on-1 Session Confirmed
                  </div>
                  <div className="text-[11px] text-[#9CA3AF] mt-0.5 tabular-nums">
                    System Design Review · 45 min
                  </div>
                </button>

                {/* 4. Career Opportunity Notification (Bottom-Right) */}
                <button
                  type="button"
                  onClick={() => navigate('/opportunities')}
                  className="hidden sm:block animate-float-slow glass-panel rounded-2xl p-3.5 w-[242px] text-left absolute right-0 bottom-4 z-20 hover:border-white/35 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <CompanyMonogram company={heroOpp?.company || 'Stripe'} size="sm" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#D1D5DB] capitalize">
                        {heroOpp ? `${heroOpp.type} · ${heroOpp.mode}` : 'Internship · Hybrid'}
                      </div>
                      <div className="text-xs font-bold text-[#F3F4F6] truncate">
                        {heroOpp?.title || 'Backend Infrastructure Intern'}
                      </div>
                      <div className="text-[11px] text-[#9CA3AF] truncate">
                        {heroOpp?.company || 'Stripe'} · {heroOpp?.location || 'San Francisco'}
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              {/* Mobile-Specific Responsive Floating Cards Grid */}
              <div className="mt-4 grid grid-cols-1 xs:grid-cols-2 sm:hidden gap-3">
                <button
                  type="button"
                  onClick={() => navigate(heroMentor ? `/mentors/${heroMentor.userId}` : '/mentors')}
                  className="glass-panel rounded-2xl p-3.5 text-left flex items-center gap-3"
                >
                  <Avatar
                    name={heroMentor?.fullName || 'Priya Sharma'}
                    src={heroMentor?.avatarUrl || '/src/assets/images/mentor_avatar_priya_1797571932722.jpg'}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#F3F4F6] truncate">
                      {heroMentor?.fullName || 'Priya Sharma'}
                    </div>
                    <div className="text-[11px] text-[#D1D5DB] truncate">
                      {heroMentor?.company || 'Stripe'} · Verified Mentor
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/opportunities')}
                  className="glass-panel rounded-2xl p-3.5 text-left space-y-0.5"
                >
                  <div className="text-[11px] font-semibold text-[#D1D5DB]">Career Opportunity</div>
                  <div className="text-xs font-bold text-[#F3F4F6] truncate">
                    {heroOpp?.title || 'Backend Infrastructure Intern'}
                  </div>
                  <div className="text-[11px] text-[#9CA3AF] truncate">
                    {heroOpp?.company || 'Stripe'} · {heroOpp?.location || 'San Francisco'}
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Industry Sectors & Alumni Employers Bar */}
        <section className="border-b border-white/[0.08] bg-[#14161A]/65">
          <div className="max-w-7xl mx-auto px-6 py-9 space-y-5 text-center">
            <p className="text-xs sm:text-sm font-medium text-[#9CA3AF]">
              Building stronger connections across industries & leading engineering employers
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-center">
              {INDUSTRY_SECTORS.map((sector) => (
                <div
                  key={sector}
                  className="py-2 px-3 text-xs sm:text-sm font-display font-semibold text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors tracking-tight"
                >
                  {sector}
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#6B7280]">
              <span className="font-medium text-[#9CA3AF]">Alumni mentoring from:</span>
              {PARTNER_COMPANIES.map((comp) => (
                <button
                  key={comp}
                  type="button"
                  onClick={() => navigate('/mentors')}
                  className="font-display font-semibold text-[#D1D5DB] hover:text-white transition-colors"
                >
                  {comp}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* How AlumniConnect Works */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl mb-12">
            <div className="text-xs font-semibold text-[#D1D5DB] mb-2">How AlumniConnect Works</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F3F4F6] text-balance">
              Structured mentorship from first question to career offer.
            </h2>
            <p className="text-[#9CA3AF] mt-3 leading-relaxed">
              Replace cold outreach with verified, agenda-driven conversations across your college alumni network.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="saas-card saas-card-hover rounded-2xl p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-[#E5E7EB]">
                  <Compass className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#F3F4F6]">
                  01. Discover Verified Alumni
                </h3>
                <p className="text-sm text-[#9CA3AF] leading-relaxed">
                  Filter graduates by academic department, current company, technical skills, and years of industry experience.
                </p>
              </div>
              <div className="pt-4 border-t border-white/[0.08] text-xs font-medium text-[#D1D5DB]">
                Department · Company · Skill filters
              </div>
            </div>

            <div className="saas-card saas-card-hover rounded-2xl p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-[#E5E7EB]">
                  <Calendar className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#F3F4F6]">
                  02. Request & Schedule 1-on-1s
                </h3>
                <p className="text-sm text-[#9CA3AF] leading-relaxed">
                  Share your career goals, get mentor approval, and book structured 30–60 minute video or campus sessions.
                </p>
              </div>
              <div className="pt-4 border-t border-white/[0.08] text-xs font-medium text-[#D1D5DB]">
                Portfolio reviews · Mock interviews
              </div>
            </div>

            <div className="saas-card saas-card-hover rounded-2xl p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-[#E5E7EB]">
                  <Briefcase className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#F3F4F6]">
                  03. Explore Direct Opportunities
                </h3>
                <p className="text-sm text-[#9CA3AF] leading-relaxed">
                  Browse internships and full-time openings shared directly by alumni hiring managers and apply with your portfolio.
                </p>
              </div>
              <div className="pt-4 border-t border-white/[0.08] text-xs font-medium text-[#D1D5DB]">
                Internships · New-grad placements
              </div>
            </div>
          </div>
        </section>

        {/* Featured Alumni Mentors */}
        <section className="border-y border-white/[0.08] bg-[#14161A]/55">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <div className="text-xs font-semibold text-[#D1D5DB] mb-2">Featured Alumni Mentors</div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F4F6]">
                  Learn from graduates leading high-impact teams
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/mentors')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E5E7EB] hover:text-white whitespace-nowrap transition-colors"
              >
                <span>Explore all mentors</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <MentorCardSkeleton />
                <MentorCardSkeleton />
                <MentorCardSkeleton />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {mentors.map((mentor) => (
                  <article
                    key={mentor.userId}
                    className="saas-card saas-card-hover rounded-2xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-4">
                        <Avatar name={mentor.fullName} src={mentor.avatarUrl} size="lg" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-display text-lg font-bold text-[#F3F4F6] truncate">
                              {mentor.fullName}
                            </h3>
                            {mentor.isVerified && (
                              <ShieldCheck className="w-4 h-4 text-[#E5E7EB] shrink-0" aria-label="Verified Alumni" />
                            )}
                          </div>
                          <p className="text-sm font-medium text-zinc-200 truncate">
                            {mentor.designation}
                          </p>
                          <p className="text-sm font-semibold text-[#D1D5DB] truncate">
                            {mentor.company}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 text-xs text-[#9CA3AF] flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                        <span>{mentor.department}</span>
                        <span aria-hidden="true">·</span>
                        <span>Class of {mentor.graduationYear}</span>
                        <span aria-hidden="true">·</span>
                        <span>{mentor.experienceYears} yrs exp</span>
                      </div>

                      <p className="mt-3 text-sm text-zinc-300 line-clamp-3 leading-relaxed">
                        {mentor.bio}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {mentor.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 text-xs font-medium text-[#F3F4F6] bg-white/[0.06] border border-white/10 rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/mentors/${mentor.userId}`)}
                        className="flex-1 py-2.5 px-3 text-xs font-semibold text-white bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 rounded-lg btn-press whitespace-nowrap"
                      >
                        View Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/mentors/${mentor.userId}`)}
                        className="flex-1 py-2.5 px-3 text-xs font-semibold text-[#0B0C0E] btn-glow rounded-lg btn-press whitespace-nowrap"
                      >
                        Request Mentorship
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Explore Career Opportunities */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-semibold text-[#D1D5DB] mb-2">Explore Career Opportunities</div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F4F6]">
                Internships & new-grad roles shared by alumni
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/opportunities')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E5E7EB] hover:text-white whitespace-nowrap transition-colors"
            >
              <span>View all opportunities</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {opportunities.map((opp) => (
              <article
                key={opp._id}
                className="saas-card saas-card-hover rounded-2xl p-6 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <CompanyMonogram company={opp.company} size="md" />
                    <span className="text-xs font-semibold text-[#D1D5DB] capitalize">
                      {opp.type} · {opp.mode}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-[#F3F4F6] leading-snug">
                      {opp.title}
                    </h3>
                    <div className="text-sm font-medium text-[#9CA3AF] mt-1">{opp.company}</div>
                  </div>

                  <div className="text-xs text-[#9CA3AF] space-y-1.5 tabular-nums">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                      <span>{opp.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                      <span>Apply by {opp.deadline}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {opp.skillsRequired.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 text-xs font-medium text-[#F3F4F6] bg-white/[0.06] border border-white/10 rounded-md"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/opportunities')}
                  className="mt-6 w-full py-2.5 px-4 text-xs font-semibold text-white bg-white/[0.06] hover:bg-white/[0.14] hover:border-white/25 border border-white/10 rounded-lg btn-press"
                >
                  View Details
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Why AlumniConnect */}
        <section className="border-t border-white/[0.08] bg-[#14161A]/55">
          <div className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-semibold text-[#D1D5DB]">Why AlumniConnect</div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F4F6] text-balance">
                Designed for high-trust mentorship, not noisy social feeds.
              </h2>
              <p className="text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
                Every workflow pairs campus verification with focused career tools so students and alumni spend time on meaningful guidance.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="saas-card rounded-2xl p-6 space-y-2.5">
                <ShieldCheck className="w-5 h-5 text-[#E5E7EB]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#F3F4F6]">Verified Alumni Directory</h3>
                <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
                  Campus administrators review alumni credentials before mentors appear in verified search results.
                </p>
              </div>
              <div className="saas-card rounded-2xl p-6 space-y-2.5">
                <TrendingUp className="w-5 h-5 text-[#D1D5DB]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#F3F4F6]">Goal-Tracked Requests</h3>
                <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
                  Students frame clear goals and timelines upfront so mentors can give tailored feedback fast.
                </p>
              </div>
              <div className="saas-card rounded-2xl p-6 space-y-2.5">
                <Calendar className="w-5 h-5 text-[#E5E7EB]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#F3F4F6]">Agenda-Driven Sessions</h3>
                <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
                  Schedule video, phone, or campus in-person mentoring calls with shared notes and status tracking.
                </p>
              </div>
              <div className="saas-card rounded-2xl p-6 space-y-2.5">
                <Layers className="w-5 h-5 text-[#D1D5DB]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#F3F4F6]">Direct Career Playbooks</h3>
                <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
                  Access interview preparation guides and team referrals written directly by alumni practitioners.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Student Success Stories */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-semibold text-[#D1D5DB] mb-2">Student Success Stories</div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F4F6]">
              How structured mentorship accelerates placement outcomes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEMO_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="saas-card rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <p className="text-sm text-zinc-200 leading-relaxed">“{item.quote}”</p>
                <footer className="pt-4 border-t border-white/[0.08]">
                  <div className="text-sm font-bold text-[#F3F4F6]">{item.name}</div>
                  <div className="text-xs text-[#9CA3AF] mt-0.5 tabular-nums">{item.context}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* Join the Network CTA */}
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="relative overflow-hidden glass-panel rounded-3xl p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/[0.09] blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-zinc-500/[0.1] blur-3xl"
            />
            <div className="relative lg:col-span-7 space-y-3">
              <div className="text-xs font-semibold text-[#D1D5DB]">
                Connecting Experience. Empowering Futures.
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F4F6] text-balance">
                Ready to build your career with guidance from verified alumni?
              </h2>
              <p className="text-[#9CA3AF] text-sm sm:text-base max-w-2xl leading-relaxed">
                Create a student profile to connect with mentors, or join our alumni network to guide the next graduating class.
              </p>
            </div>
            <div className="relative lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/mentors')}
                className="px-6 py-3 btn-glow text-[#0B0C0E] text-sm font-semibold rounded-xl btn-press whitespace-nowrap"
              >
                Find Your Mentor
              </button>
              <button
                type="button"
                onClick={() => navigate('/register/alumni')}
                className="px-6 py-3 bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-[#F3F4F6] text-sm font-semibold rounded-xl btn-press whitespace-nowrap"
              >
                Join Network as Alumni
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
