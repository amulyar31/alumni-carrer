import React, { useEffect, useState, useCallback } from 'react';
import { ThumbsUp, Search, ExternalLink, ShieldCheck } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { DashboardShell } from '../components/layout/DashboardShell';
import { Avatar } from '../components/ui/Avatar';
import { MentorCardSkeleton } from '../components/ui/Skeleton';
import { FeedbackBanner, useToast, type FeedbackMessage } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { apiRequest, ApiError } from '../lib/api';
import type { CareerAdviceItem } from '../types';

const CATEGORIES = [
  'All',
  'Interview Prep',
  'Resume & Portfolio',
  'Career Transition',
  'Industry Insights',
  'Networking',
] as const;

interface PublicIndustryLeader {
  name: string;
  company: string;
  role: string;
  domain: string;
  summary: string;
  sourceLabel: string;
  sourceUrl: string;
}

const PUBLIC_INDUSTRY_LEADERS: PublicIndustryLeader[] = [
  {
    name: 'Phil Venables',
    company: 'Google',
    role: 'VP & Chief Information Security Officer (CISO), Google Cloud',
    domain: 'Cloud Security & Enterprise Risk',
    summary:
      'Leads Google Cloud security, compliance, and privacy strategy. Publishes strategic frameworks on cloud risk management and operational resilience.',
    sourceLabel: 'LinkedIn Profile',
    sourceUrl: 'https://www.linkedin.com/in/philvenables',
  },
  {
    name: 'Tim Willis',
    company: 'Google',
    role: 'Head of Google Project Zero',
    domain: 'Zero-Day Vulnerability Research',
    summary:
      'Directs Google’s zero-day vulnerability research team and coordinates industry-wide 90-day responsible disclosure policies.',
    sourceLabel: 'Project Zero Blog',
    sourceUrl: 'https://googleprojectzero.blogspot.com/',
  },
  {
    name: 'Stephen Schmidt',
    company: 'AWS',
    role: 'Former AWS CISO (12 yrs) & Amazon Chief Security Officer',
    domain: 'Cloud Infrastructure & Compliance',
    summary:
      'Architected AWS’s foundational security and compliance programs for enterprise and government adoption after leading FBI cyber intrusion units.',
    sourceLabel: 'AWS Security',
    sourceUrl: 'https://aws.amazon.com/security/',
  },
  {
    name: 'Hart Rossman',
    company: 'AWS',
    role: 'VP of Global Services Security, AWS',
    domain: 'DevSecOps & Incident Response',
    summary:
      'Leads global AWS Professional Services security practices, guiding enterprises on secure cloud architectures, incident readiness, and DevSecOps.',
    sourceLabel: 'AWS Security',
    sourceUrl: 'https://aws.amazon.com/security/',
  },
  {
    name: 'Aarti Bansal Lamba',
    company: 'Wipro',
    role: 'Head – Cyber Risk Governance, Wipro',
    domain: 'Cyber Risk Governance & AI Risk',
    summary:
      'Directs global cyber risk governance, regulatory compliance, and AI-assisted automated enterprise risk frameworks at Wipro.',
    sourceLabel: 'Wipro Cybersecurity',
    sourceUrl: 'https://www.wipro.com/cybersecurity/',
  },
  {
    name: 'Aathir Ahad',
    company: 'Wipro',
    role: 'Chief Information Security Officer (CISO), Wipro',
    domain: 'Enterprise Cyber Resilience',
    summary:
      'Speaks and advises on modern CISO leadership, balancing enterprise digital transformation with secure cloud and AI adoption.',
    sourceLabel: 'Wipro Cybersecurity',
    sourceUrl: 'https://www.wipro.com/cybersecurity/',
  },
  {
    name: 'Ganesa Vaikuntam',
    company: 'TCS',
    role: 'Former Global Head of Cybersecurity Practice, TCS',
    domain: 'Cyber Defence & AI Threat Detection',
    summary:
      'Led TCS’s global cybersecurity practice and enterprise Cyber Defence Suite initiatives across banking, healthcare, and cloud transformation.',
    sourceLabel: 'TCS Cybersecurity',
    sourceUrl: 'https://www.tcs.com/what-we-do/services/cybersecurity',
  },
  {
    name: 'Narayan Sharma',
    company: 'TCS',
    role: 'Global Head of Identity & Access Management (IAM), TCS',
    domain: 'Identity & Access Management',
    summary:
      'Leads global IAM security engineering practices at TCS and shares insights on long-term enterprise cybersecurity career growth.',
    sourceLabel: 'TCS Cybersecurity',
    sourceUrl: 'https://www.tcs.com/what-we-do/services/cybersecurity',
  },
];

export function CareerGuidancePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [articles, setArticles] = useState<CareerAdviceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('All');
  const [q, setQ] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const [showPublish, setShowPublish] = useState(false);
  const [title, setTitle] = useState('');
  const [adviceCategory, setAdviceCategory] = useState<string>('Interview Prep');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [publishing, setPublishing] = useState(false);

  const loadGuidance = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (q.trim()) params.set('q', q.trim());
      const res = await apiRequest<{ articles: CareerAdviceItem[] }>(`/api/guidance?${params.toString()}`);
      setArticles(res.articles);
    } catch {
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, [category, q]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadGuidance();
    }, 150);
    return () => clearTimeout(t);
  }, [loadGuidance]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    setFeedback(null);
    try {
      await apiRequest('/api/guidance', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category: adviceCategory,
          summary,
          content: body,
        }),
      });
      setTitle('');
      setSummary('');
      setBody('');
      setShowPublish(false);
      const msg = 'Career guidance article published.';
      setFeedback({ type: 'success', text: msg });
      showToast('success', msg);
      await loadGuidance();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to publish article.';
      setFeedback({ type: 'error', text: msg });
      showToast('error', msg);
    } finally {
      setPublishing(false);
    }
  };

  const handleHelpful = async (id: string) => {
    if (!user) {
      showToast('error', 'Please sign in to mark guidance helpful.');
      return;
    }
    try {
      const res = await apiRequest<{ article: CareerAdviceItem }>(`/api/guidance/${id}/helpful`, {
        method: 'POST',
      });
      setArticles((prev) =>
        prev.map((a) => (a._id === id ? { ...a, helpfulCount: res.article.helpfulCount } : a))
      );
      showToast('success', 'Marked guide as helpful.');
    } catch {
      // ignore
    }
  };

  const inner = (
    <div className="space-y-6">
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

      {(user?.role === 'alumni' || user?.role === 'admin') && showPublish && (
        <section className="saas-card rounded-2xl p-6 animate-page-enter">
          <h2 className="font-display text-lg font-bold text-[#F3F4F6] mb-4">
            Share Career Advice
          </h2>
          <form onSubmit={handlePublish} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Article Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Preparing for Behavioral & Architecture Loops"
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Category</label>
                <select
                  value={adviceCategory}
                  onChange={(e) => setAdviceCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm dark-input"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Summary *</label>
              <input
                type="text"
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="One-sentence takeaway for students"
                className="w-full px-3 py-2 rounded-lg text-sm dark-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Full Guidance *</label>
              <textarea
                rows={4}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share actionable frameworks, examples, and common mistakes to avoid."
                className="w-full px-3 py-2 rounded-lg text-sm dark-input"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowPublish(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-300 border border-white/15 rounded-lg hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={publishing}
                className="px-5 py-2 text-xs font-semibold text-[#0B0C0E] btn-glow rounded-lg btn-press"
              >
                {publishing ? 'Publishing...' : 'Publish Advice'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="saas-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14161A] border border-white/10 rounded-xl">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                category === c ? 'btn-glow text-[#0B0C0E]' : 'text-zinc-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#D1D5DB] absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search career guides..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-sm dark-input"
          />
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MentorCardSkeleton />
          <MentorCardSkeleton />
        </div>
      ) : articles.length === 0 ? (
        <div className="saas-card rounded-2xl p-10 text-center text-sm text-zinc-400">
          No guidance articles matched your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((article) => {
            const isExpanded = expandedId === article._id;
            return (
              <article
                key={article._id}
                className="saas-card saas-card-hover rounded-2xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-zinc-400 tabular-nums">
                    <span className="font-semibold text-[#D1D5DB]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTimeMinutes} min read</span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-[#F3F4F6] leading-snug">
                    {article.title}
                  </h2>

                  <p className="text-sm text-zinc-300 leading-relaxed">{article.summary}</p>

                  {isExpanded && (
                    <div className="pt-3 border-t border-white/10 text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
                      {article.content}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={article.authorName} src={article.authorAvatar} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#F3F4F6] truncate">
                        {article.authorName}
                      </div>
                      <div className="text-xs text-zinc-400 truncate">
                        {article.authorDesignation} {article.authorCompany ? `· ${article.authorCompany}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleHelpful(article._id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white tabular-nums"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{article.helpfulCount}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : article._id)}
                      className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
                    >
                      {isExpanded ? 'Collapse' : 'Read guide'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Real-World Public Cybersecurity & Cloud Leaders Spotlight */}
      <section className="pt-6 border-t border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#D1D5DB] mb-1">
              Public Industry Reference
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F3F4F6]">
              Real Cybersecurity & Cloud Leaders at Google, AWS, Wipro & TCS
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-3xl">
              Publicly documented security leaders and their areas of expertise for career research. Direct 1-on-1 mentorship booking is available only for registered alumni accounts.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PUBLIC_INDUSTRY_LEADERS.map((leader) => (
            <article
              key={`${leader.name}-${leader.company}`}
              className="saas-card saas-card-hover rounded-2xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#E5E7EB]">{leader.company}</span>
                  <ShieldCheck className="w-4 h-4 text-[#D1D5DB] shrink-0" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#F3F4F6]">
                    {leader.name}
                  </h3>
                  <div className="text-xs font-medium text-zinc-300 mt-0.5 leading-snug">
                    {leader.role}
                  </div>
                </div>
                <div className="text-[11px] font-medium text-zinc-400">{leader.domain}</div>
                <p className="text-xs text-zinc-300 leading-relaxed">{leader.summary}</p>
              </div>

              <div className="pt-3 border-t border-white/10">
                <a
                  href={leader.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5E7EB] hover:text-white"
                >
                  <span>{leader.sourceLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );

  if (user) {
    return (
      <DashboardShell
        title="Career Guidance"
        subtitle="Playbooks, interview preparation tips, and industry advice written by alumni"
        breadcrumb="Resources / Career Guidance"
        actions={
          user.role === 'alumni' || user.role === 'admin' ? (
            <button
              type="button"
              onClick={() => setShowPublish((prev) => !prev)}
              className="px-4 py-2 text-xs font-semibold btn-glow text-[#0B0C0E] rounded-lg btn-press whitespace-nowrap"
            >
              {showPublish ? 'Close Form' : 'Publish Career Advice'}
            </button>
          ) : null
        }
      >
        {inner}
      </DashboardShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <div className="text-xs font-semibold text-[#D1D5DB] mb-1.5">Playbooks & Insights</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F3F4F6]">
            Career Guidance
          </h1>
          <p className="text-zinc-400 mt-1.5">
            Practical playbooks written by verified alumni across engineering, finance, and data science.
          </p>
        </div>
        {inner}
      </main>
      <Footer />
    </div>
  );
}
