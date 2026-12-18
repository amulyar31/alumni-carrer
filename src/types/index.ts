export type UserRole = 'student' | 'alumni' | 'admin';

export interface AuthUser {
  _id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl: string;
}

export interface StudentProfile {
  _id: string;
  userId: string;
  department: string;
  degree: string;
  graduationYear: number;
  cgpa: string;
  skills: string[];
  careerInterests: string[];
  bio: string;
  linkedinUrl: string;
  resumeUrl: string;
  updatedAt: string;
}

export interface AlumniProfile {
  _id: string;
  userId: string;
  graduationYear: number;
  department: string;
  company: string;
  designation: string;
  industry: string;
  experienceYears: number;
  location: string;
  skills: string[];
  bio: string;
  careerAdvice: string;
  isVerified: boolean;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  availableForMentorship: boolean;
  availabilitySlots: string[];
  linkedinUrl: string;
  updatedAt: string;
}

export interface MentorCard {
  userId: string;
  fullName: string;
  email?: string;
  avatarUrl: string;
  graduationYear: number;
  department: string;
  company: string;
  designation: string;
  industry: string;
  experienceYears: number;
  location: string;
  skills: string[];
  bio: string;
  careerAdvice: string;
  isVerified: boolean;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  availableForMentorship: boolean;
  availabilitySlots: string[];
  linkedinUrl: string;
}

export interface MentorshipRequestItem {
  _id: string;
  studentId: string;
  alumniId: string;
  topic: string;
  message: string;
  goals: string;
  preferredTimeline: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  alumniNote: string;
  createdAt: string;
  updatedAt: string;
  studentName?: string;
  studentEmail?: string;
  studentDepartment?: string;
  studentDegree?: string;
  studentGraduationYear?: number | string;
  studentSkills?: string[];
  alumniName?: string;
  alumniAvatar?: string;
  alumniCompany?: string;
  alumniDesignation?: string;
  alumniDepartment?: string;
}

export interface OpportunityItem {
  _id: string;
  postedBy: string;
  posterName: string;
  posterDesignation: string;
  posterVerified: boolean;
  title: string;
  company: string;
  type: 'internship' | 'full-time' | 'part-time';
  location: string;
  mode: 'remote' | 'hybrid' | 'onsite';
  department: string;
  skillsRequired: string[];
  stipendOrSalary: string;
  deadline: string;
  description: string;
  status: 'active' | 'closed';
  createdAt: string;
  applicantCount: number;
  hasApplied: boolean;
  applicants?: Array<{
    studentId: string;
    studentName: string;
    studentEmail: string;
    coverNote: string;
    resumeLink: string;
    status: string;
    appliedAt: string;
  }>;
}

export interface MentorshipSessionItem {
  _id: string;
  studentId: string;
  alumniId: string;
  requestId?: string;
  title: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes: number;
  meetingType: 'video' | 'in-person' | 'phone';
  meetingLink: string;
  agenda: string;
  notes: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
  studentName?: string;
  studentDepartment?: string;
  alumniName?: string;
  alumniCompany?: string;
  alumniDesignation?: string;
  alumniAvatar?: string;
}

export interface CareerAdviceItem {
  _id: string;
  authorId: string;
  title: string;
  category: 'Interview Prep' | 'Resume & Portfolio' | 'Career Transition' | 'Industry Insights' | 'Networking';
  summary: string;
  content: string;
  readTimeMinutes: number;
  helpfulCount: number;
  createdAt: string;
  authorName: string;
  authorAvatar: string;
  authorCompany: string;
  authorDesignation: string;
  authorVerified: boolean;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'request' | 'session' | 'opportunity' | 'verification' | 'system';
  isRead: boolean;
  link: string;
  createdAt: string;
}

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Cybersecurity & Cloud Security',
  'Data Science & AI',
  'Business & Finance',
  'Electronics & Robotics',
  'Mechanical Engineering',
  'Design & Product Management',
];
