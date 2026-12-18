import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useRouter } from '../../lib/router';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../ui/BrandLogo';

export function Navbar() {
  const { path, navigate } = useRouter();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'alumni'
      ? '/dashboard/alumni'
      : '/dashboard/student';

  const handleNav = (to: string) => {
    setMobileOpen(false);
    if (to === '/#how-it-works') {
      if (path !== '/') {
        navigate('/');
        window.setTimeout(() => {
          document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate(to);
  };

  const navLinks = user
    ? [
        { label: 'Explore Mentors', to: '/mentors' },
        { label: 'Opportunities', to: '/opportunities' },
        { label: 'How It Works', to: '/#how-it-works' },
        { label: 'About Us', to: '/about' },
        { label: 'Home', to: '/' },
      ]
    : [
        { label: 'Explore Mentors', to: '/mentors' },
        { label: 'Opportunities', to: '/opportunities' },
        { label: 'How It Works', to: '/#how-it-works' },
        { label: 'About Us', to: '/about' },
        { label: 'Login', to: '/login' },
      ];

  return (
    <header className="sticky top-0 z-40 bg-[#0B0C0E]/82 backdrop-blur-xl border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Custom AlumniConnect Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1D5DB] rounded-md"
        >
          <BrandLogo dark />
        </button>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#9CA3AF]">
          {navLinks.map((link) => {
            const active =
              link.to !== '/#how-it-works' &&
              (path === link.to || (link.to !== '/' && path.startsWith(link.to)));
            return (
              <button
                key={link.label}
                type="button"
                onClick={() => handleNav(link.to)}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1D5DB] ${
                  active
                    ? 'border-[#E5E7EB] text-[#F3F4F6] font-semibold'
                    : 'border-transparent hover:text-[#F3F4F6] hover:border-[#D1D5DB]/40'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Join Network CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(user ? dashboardPath : '/register/student')}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-[13px] font-semibold text-[#0B0C0E] btn-glow rounded-lg btn-press whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1D5DB]"
          >
            {user ? 'Open Dashboard' : 'Join Network'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 rounded-lg text-[#F3F4F6] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1D5DB]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#14161A]/98 backdrop-blur-xl border-b border-white/10 px-6 py-4 space-y-1.5 animate-page-enter">
          {navLinks.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => handleNav(link.to)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                path === link.to ? 'bg-white/12 text-white font-semibold' : 'text-[#9CA3AF] hover:bg-white/5 hover:text-white'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => handleNav(user ? dashboardPath : '/register/student')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-[#0B0C0E] btn-glow rounded-lg"
            >
              {user ? 'Open Dashboard' : 'Join Network'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
