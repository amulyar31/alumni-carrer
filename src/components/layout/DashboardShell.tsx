import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Briefcase,
  Calendar,
  BookOpen,
  ShieldCheck,
  Bell,
  LogOut,
  Menu,
  X,
  Home,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { useRouter } from '../../lib/router';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../lib/api';
import type { NotificationItem } from '../../types';
import { Avatar } from '../ui/Avatar';
import { BrandLogo } from '../ui/BrandLogo';

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  breadcrumb: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({ title, subtitle, breadcrumb, actions, children }: DashboardShellProps) {
  const { path, navigate } = useRouter();
  const { user, unreadNotifications, refreshMe, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const accountRef = useRef<HTMLDivElement | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const data = await apiRequest<{ notifications: NotificationItem[] }>('/api/notifications');
      setNotifications(data.notifications);
    } catch {
      // ignore transient error
    }
  }, [user]);

  useEffect(() => {
    if (notifOpen) {
      void loadNotifications();
    }
  }, [notifOpen, loadNotifications]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const markAllRead = async () => {
    try {
      const data = await apiRequest<{ notifications: NotificationItem[] }>('/api/notifications/read', {
        method: 'PATCH',
        body: JSON.stringify({}),
      });
      setNotifications(data.notifications);
      await refreshMe();
    } catch {
      // ignore
    }
  };

  if (!user) {
    return null;
  }

  const navItems =
    user.role === 'admin'
      ? [
          { label: 'Admin Analytics', to: '/dashboard/admin', Icon: ShieldCheck },
          { label: 'Mentor Directory', to: '/mentors', Icon: Users },
          { label: 'Mentorship Requests', to: '/requests', Icon: MessageSquare },
          { label: 'Opportunities', to: '/opportunities', Icon: Briefcase },
          { label: 'Sessions', to: '/sessions', Icon: Calendar },
          { label: 'Career Guidance', to: '/guidance', Icon: BookOpen },
        ]
      : user.role === 'alumni'
      ? [
          { label: 'Overview', to: '/dashboard/alumni', Icon: LayoutDashboard },
          { label: 'Mentorship Requests', to: '/requests', Icon: MessageSquare },
          { label: 'Sessions', to: '/sessions', Icon: Calendar },
          { label: 'Opportunities', to: '/opportunities', Icon: Briefcase },
          { label: 'Career Guidance', to: '/guidance', Icon: BookOpen },
          { label: 'Mentor Directory', to: '/mentors', Icon: Users },
        ]
      : [
          { label: 'Overview', to: '/dashboard/student', Icon: LayoutDashboard },
          { label: 'Find Mentors', to: '/mentors', Icon: Users },
          { label: 'Requests', to: '/requests', Icon: MessageSquare },
          { label: 'Sessions', to: '/sessions', Icon: Calendar },
          { label: 'Opportunities', to: '/opportunities', Icon: Briefcase },
          { label: 'Career Guidance', to: '/guidance', Icon: BookOpen },
        ];

  const handleNav = (to: string) => {
    setSidebarOpen(false);
    setAccountOpen(false);
    navigate(to);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleLabel =
    user.role === 'admin' ? 'Administrator Workspace' : user.role === 'alumni' ? 'Alumni Workspace' : 'Student Workspace';

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#111317] text-[#9CA3AF] border-r border-white/[0.08]">
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/[0.08]">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1D5DB] rounded-md"
        >
          <BrandLogo dark />
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded text-[#9CA3AF] hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 pt-6 pb-2 text-xs font-semibold text-[#9CA3AF]">
        {roleLabel}
      </div>

      <nav className="flex-1 px-3 py-1 space-y-1 overflow-y-auto">
        {navItems.map(({ label, to, Icon }) => {
          const active = path === to || (to !== '/' && path.startsWith(to + '/'));
          return (
            <button
              key={to}
              type="button"
              onClick={() => handleNav(to)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                active
                  ? 'bg-gradient-to-r from-white/[0.14] to-white/[0.05] text-[#F3F4F6] border border-white/20 shadow-sm'
                  : 'text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#E5E7EB]' : 'text-[#9CA3AF]'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>
              </span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-[#E5E7EB] shrink-0" aria-hidden="true" />}
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6] transition-colors"
          >
            <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>
      </nav>

      <div className="p-4 border-t border-white/[0.08] bg-[#0B0C0E] space-y-3">
        <div className="flex items-center gap-3">
          <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#F3F4F6] truncate">{user.fullName}</div>
            <div className="text-xs text-[#D1D5DB] capitalize">{user.role}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#F3F4F6] bg-white/[0.05] hover:bg-white/[0.1] rounded-lg transition-colors border border-white/10 btn-press"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F3F4F6] flex relative overflow-x-clip">
      {/* Subtle Ambient Silver & Graphite Workspace Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-48 right-0 w-[620px] h-[620px] rounded-full bg-white/[0.045] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-64 w-[480px] h-[480px] rounded-full bg-zinc-400/[0.04] blur-3xl"
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-20">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{SidebarContent}</div>
          <div className="flex-1 bg-black/70 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="sticky top-0 z-30 bg-[#0B0C0E]/85 backdrop-blur-xl border-b border-white/[0.08] px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#F3F4F6] hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs font-medium text-[#9CA3AF] truncate">{breadcrumb}</div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {actions}

            {/* Notifications Dropdown */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setAccountOpen(false);
                }}
                aria-label="Toggle notifications"
                className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/12 bg-white/[0.05] text-[#F3F4F6] hover:bg-white/[0.1] hover:border-white/30 transition-colors btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1D5DB]"
              >
                <Bell className="w-4 h-4 text-[#F3F4F6]" />
                {unreadNotifications > 0 && (
                  <span className="text-xs font-mono font-semibold text-[#E5E7EB] tabular-nums">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="animate-toast-in absolute right-0 top-12 w-80 sm:w-96 bg-[#14161A] border border-white/15 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl">
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-[#111317]">
                    <span className="text-sm font-semibold text-white">Notifications</span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-xs font-semibold text-[#E5E7EB] hover:text-white"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-white/10">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-zinc-400">
                        You are all caught up.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-white/5 transition-colors ${
                            n.isRead ? 'bg-transparent' : 'bg-white/[0.06]'
                          }`}
                        >
                          <div className="text-xs font-semibold text-white">{n.title}</div>
                          <div className="text-xs text-zinc-300 mt-0.5 leading-relaxed">{n.message}</div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Account Menu Dropdown */}
            <div ref={accountRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  setAccountOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-white/12 bg-white/[0.05] hover:bg-white/[0.1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1D5DB]"
              >
                <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
                <span className="text-xs font-semibold text-[#F3F4F6] max-w-[120px] truncate">
                  {user.fullName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF]" aria-hidden="true" />
              </button>

              {accountOpen && (
                <div className="animate-toast-in absolute right-0 top-12 w-56 bg-[#14161A] border border-white/15 rounded-xl shadow-2xl z-50 py-1.5">
                  <div className="px-3.5 py-2 border-b border-white/10">
                    <div className="text-xs font-semibold text-[#F3F4F6] truncate">{user.fullName}</div>
                    <div className="text-[11px] text-[#D1D5DB] capitalize truncate">{user.role} account</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleNav(
                        user.role === 'admin'
                          ? '/dashboard/admin'
                          : user.role === 'alumni'
                          ? '/dashboard/alumni'
                          : '/dashboard/student'
                      )
                    }
                    className="w-full text-left px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/5"
                  >
                    Dashboard Overview
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('/mentors')}
                    className="w-full text-left px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/5"
                  >
                    Mentor Directory
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/15 border-t border-white/10 mt-1"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 animate-page-enter">
          <div className="mb-7">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {title}
            </h1>
            {subtitle && <p className="text-sm text-zinc-400 mt-1">{subtitle}</p>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
