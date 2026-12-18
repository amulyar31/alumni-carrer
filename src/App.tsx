import React from 'react';
import { RouterProvider, useRouter } from './lib/router';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { StudentRegisterPage } from './pages/StudentRegisterPage';
import { AlumniRegisterPage } from './pages/AlumniRegisterPage';
import { LoginPage } from './pages/LoginPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { AlumniDashboardPage } from './pages/AlumniDashboardPage';
import { MentorDirectoryPage } from './pages/MentorDirectoryPage';
import { MentorProfilePage } from './pages/MentorProfilePage';
import { MentorshipRequestsPage } from './pages/MentorshipRequestsPage';
import { CareerGuidancePage } from './pages/CareerGuidancePage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { SessionSchedulingPage } from './pages/SessionSchedulingPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function AppRoutes() {
  const { path } = useRouter();
  const { user } = useAuth();

  if (path === '/' || path === '') {
    return <HomePage />;
  }
  if (path === '/about') {
    return <AboutPage />;
  }
  if (path === '/register/student') {
    return <StudentRegisterPage />;
  }
  if (path === '/register/alumni') {
    return <AlumniRegisterPage />;
  }
  if (path === '/login') {
    return <LoginPage />;
  }
  if (path === '/mentors') {
    return <MentorDirectoryPage />;
  }
  if (path.startsWith('/mentors/')) {
    const mentorId = path.replace('/mentors/', '').split('/')[0];
    return <MentorProfilePage mentorId={mentorId} />;
  }
  if (path === '/guidance') {
    return <CareerGuidancePage />;
  }
  if (path === '/opportunities') {
    return <OpportunitiesPage />;
  }

  // Protected role routes
  if (path === '/dashboard/student') {
    if (!user) return <LoginPage />;
    if (user.role !== 'student') {
      return user.role === 'alumni' ? <AlumniDashboardPage /> : <AdminDashboardPage />;
    }
    return <StudentDashboardPage />;
  }

  if (path === '/dashboard/alumni') {
    if (!user) return <LoginPage />;
    if (user.role !== 'alumni') {
      return user.role === 'student' ? <StudentDashboardPage /> : <AdminDashboardPage />;
    }
    return <AlumniDashboardPage />;
  }

  if (path === '/dashboard/admin') {
    if (!user) return <LoginPage />;
    if (user.role !== 'admin') {
      return user.role === 'alumni' ? <AlumniDashboardPage /> : <StudentDashboardPage />;
    }
    return <AdminDashboardPage />;
  }

  if (path === '/requests') {
    return user ? <MentorshipRequestsPage /> : <LoginPage />;
  }

  if (path === '/sessions') {
    return user ? <SessionSchedulingPage /> : <LoginPage />;
  }

  return <HomePage />;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider>
          <PageTransitionWrapper />
        </RouterProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

function PageTransitionWrapper() {
  const { path } = useRouter();
  return (
    <div key={path} className="animate-page-enter">
      <AppRoutes />
    </div>
  );
}
