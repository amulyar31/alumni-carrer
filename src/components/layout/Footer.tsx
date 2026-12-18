import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useRouter } from '../../lib/router';
import { BrandLogo } from '../ui/BrandLogo';

export function Footer() {
  const { navigate } = useRouter();

  return (
    <footer className="bg-[#0B0C0E] text-[#9CA3AF] border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <BrandLogo dark />
          <p className="text-sm text-[#9CA3AF] max-w-md leading-relaxed">
            Connecting Experience. Empowering Futures. A dedicated alumni mentorship and career guidance network linking students with verified graduates for 1-on-1 guidance and alumni-referred opportunities.
          </p>
        </div>

        <div className="md:col-span-2 space-y-3">
          <div className="text-xs font-semibold text-[#E5E7EB]">Network</div>
          <ul className="space-y-2.5 text-sm text-[#9CA3AF]">
            <li>
              <button type="button" onClick={() => navigate('/mentors')} className="hover:text-[#F3F4F6] transition-colors">
                Explore Mentors
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/opportunities')} className="hover:text-[#F3F4F6] transition-colors">
                Opportunities
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/guidance')} className="hover:text-[#F3F4F6] transition-colors">
                Career Guidance
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <div className="text-xs font-semibold text-[#E5E7EB]">Platform</div>
          <ul className="space-y-2.5 text-sm text-[#9CA3AF]">
            <li>
              <button type="button" onClick={() => navigate('/about')} className="hover:text-[#F3F4F6] transition-colors">
                About Us
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/register/student')} className="hover:text-[#F3F4F6] transition-colors">
                Join as Student
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/register/alumni')} className="hover:text-[#F3F4F6] transition-colors">
                Join as Alumni
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <div className="text-xs font-semibold text-[#E5E7EB]">Workspaces</div>
          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            Sign in to access personalized Student, Alumni Mentor, and Administrator dashboards.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B0C0E] btn-glow rounded-lg btn-press"
          >
            <span>Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280]">
          <span>AlumniConnect — Connecting Experience. Empowering Futures.</span>
          <span>Alumni Mentorship & Career Guidance Network</span>
        </div>
      </div>
    </footer>
  );
}
