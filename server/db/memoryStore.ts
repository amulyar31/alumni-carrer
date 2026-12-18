import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import type { UserRole } from '../models/User.ts';
import type { VerificationStatus } from '../models/AlumniProfile.ts';
import type { RequestStatus } from '../models/MentorshipRequest.ts';

export interface UserDoc {
  _id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  avatarUrl: string;
  isActive: boolean;
  createdAt: string;
}

export interface StudentProfileDoc {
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

export interface AlumniProfileDoc {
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
  verificationStatus: VerificationStatus;
  availableForMentorship: boolean;
  availabilitySlots: string[];
  linkedinUrl: string;
  updatedAt: string;
}

export interface MentorshipRequestDoc {
  _id: string;
  studentId: string;
  alumniId: string;
  topic: string;
  message: string;
  goals: string;
  preferredTimeline: string;
  status: RequestStatus;
  alumniNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicantDoc {
  studentId: string;
  coverNote: string;
  resumeLink: string;
  status: 'submitted' | 'shortlisted' | 'reviewed';
  appliedAt: string;
}

export interface OpportunityDoc {
  _id: string;
  postedBy: string;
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
  applicants: ApplicantDoc[];
  status: 'active' | 'closed';
  createdAt: string;
}

export interface MentorshipSessionDoc {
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
}

export interface NotificationDoc {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'request' | 'session' | 'opportunity' | 'verification' | 'system';
  isRead: boolean;
  link: string;
  createdAt: string;
}

export interface CareerAdviceDoc {
  _id: string;
  authorId: string;
  title: string;
  category: 'Interview Prep' | 'Resume & Portfolio' | 'Career Transition' | 'Industry Insights' | 'Networking';
  summary: string;
  content: string;
  readTimeMinutes: number;
  helpfulCount: number;
  createdAt: string;
}

export function newId(): string {
  return crypto.randomBytes(12).toString('hex');
}

export interface MemoryCollections {
  users: UserDoc[];
  studentProfiles: StudentProfileDoc[];
  alumniProfiles: AlumniProfileDoc[];
  mentorshipRequests: MentorshipRequestDoc[];
  opportunities: OpportunityDoc[];
  mentorshipSessions: MentorshipSessionDoc[];
  notifications: NotificationDoc[];
  careerAdvice: CareerAdviceDoc[];
}

function createInitialData(): MemoryCollections {
  const now = new Date().toISOString();
  const studentPassHash = bcrypt.hashSync('Student@123', 10);
  const alumniPassHash = bcrypt.hashSync('Alumni@123', 10);

  // Sample Students
  const s1Id = '65a000000000000000000101';
  const s2Id = '65a000000000000000000102';

  // Sample Alumni Mentors
  const a1Id = '65a000000000000000000201';
  const a2Id = '65a000000000000000000202';
  const a3Id = '65a000000000000000000203';
  const a4Id = '65a000000000000000000204';
  const a5Id = '65a000000000000000000205';

  const users: UserDoc[] = [
    {
      _id: s1Id,
      email: 'student@alumniconnect.edu',
      passwordHash: studentPassHash,
      fullName: 'Aarav Patel',
      role: 'student',
      avatarUrl: '',
      isActive: true,
      createdAt: now,
    },
    {
      _id: s2Id,
      email: 'maya.lin@alumniconnect.edu',
      passwordHash: studentPassHash,
      fullName: 'Maya Lin',
      role: 'student',
      avatarUrl: '',
      isActive: true,
      createdAt: now,
    },
    {
      _id: a1Id,
      email: 'priya.sharma@alumniconnect.edu',
      passwordHash: alumniPassHash,
      fullName: 'Priya Sharma',
      role: 'alumni',
      avatarUrl: '/src/assets/images/mentor_avatar_priya_1797571932722.jpg',
      isActive: true,
      createdAt: now,
    },
    {
      _id: a2Id,
      email: 'david.okafor@alumniconnect.edu',
      passwordHash: alumniPassHash,
      fullName: 'David Okafor',
      role: 'alumni',
      avatarUrl: '/src/assets/images/mentor_avatar_david_1797571934468.jpg',
      isActive: true,
      createdAt: now,
    },
    {
      _id: a3Id,
      email: 'elena.vance@alumniconnect.edu',
      passwordHash: alumniPassHash,
      fullName: 'Elena Vance',
      role: 'alumni',
      avatarUrl: '/src/assets/images/mentor_avatar_elena_1797571934152.jpg',
      isActive: true,
      createdAt: now,
    },
    {
      _id: a4Id,
      email: 'rohan.mehta@alumniconnect.edu',
      passwordHash: alumniPassHash,
      fullName: 'Rohan Mehta',
      role: 'alumni',
      avatarUrl: '/src/assets/images/mentor_avatar_rohan_1797576626442.jpg',
      isActive: true,
      createdAt: now,
    },
    {
      _id: a5Id,
      email: 'claire.dubois@alumniconnect.edu',
      passwordHash: alumniPassHash,
      fullName: 'Claire Dubois',
      role: 'alumni',
      avatarUrl: '/src/assets/images/mentor_avatar_claire_1797576627864.jpg',
      isActive: true,
      createdAt: now,
    },
  ];

  const studentProfiles: StudentProfileDoc[] = [
    {
      _id: newId(),
      userId: s1Id,
      department: 'Computer Science & Engineering',
      degree: 'B.Tech',
      graduationYear: 2027,
      cgpa: '8.9',
      skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'System Design'],
      careerInterests: ['Backend Engineering', 'Distributed Systems', 'Product Engineering'],
      bio: 'Third-year Computer Science undergraduate building full-stack developer tools and preparing for software engineering summer internships.',
      linkedinUrl: 'https://linkedin.com/in/aarav-patel-demo',
      resumeUrl: 'https://example.com/aarav-resume.pdf',
      updatedAt: now,
    },
    {
      _id: newId(),
      userId: s2Id,
      department: 'Business & Finance',
      degree: 'MBA',
      graduationYear: 2027,
      cgpa: '3.85',
      skills: ['Financial Modeling', 'SQL', 'Valuation', 'Product Strategy'],
      careerInterests: ['Investment Banking', 'Venture Capital', 'Fintech Strategy'],
      bio: 'Graduate finance candidate focused on growth-stage fintech valuation and corporate strategy.',
      linkedinUrl: 'https://linkedin.com/in/maya-lin-demo',
      resumeUrl: '',
      updatedAt: now,
    },
  ];

  const alumniProfiles: AlumniProfileDoc[] = [
    {
      _id: newId(),
      userId: a1Id,
      graduationYear: 2015,
      department: 'Computer Science & Engineering',
      company: 'Stripe',
      designation: 'Principal Software Architect',
      industry: 'Fintech & Payments',
      experienceYears: 11,
      location: 'San Francisco, CA',
      skills: ['Distributed Systems', 'Go', 'TypeScript', 'API Design', 'Cloud Architecture'],
      bio: 'Architecting high-throughput payment ledgers and mentoring final-year engineering students transitioning into large-scale backend teams.',
      careerAdvice: 'Master fundamentals of data modeling and failure recovery before memorizing framework trivia.',
      isVerified: true,
      verificationStatus: 'verified',
      availableForMentorship: true,
      availabilitySlots: ['Tue 5:00 PM', 'Thu 6:30 PM', 'Sat 10:00 AM'],
      linkedinUrl: 'https://linkedin.com/in/priya-sharma-arch',
      updatedAt: now,
    },
    {
      _id: newId(),
      userId: a2Id,
      graduationYear: 2016,
      department: 'Computer Science & Engineering',
      company: 'Atlassian',
      designation: 'Director of Product Engineering',
      industry: 'Enterprise SaaS',
      experienceYears: 10,
      location: 'Austin, TX',
      skills: ['React', 'Engineering Leadership', 'System Design', 'Product Strategy', 'GraphQL'],
      bio: 'Leading multi-team web platform initiatives and conducting mock architectural interviews for aspiring product engineers.',
      careerAdvice: 'Demonstrate product empathy alongside clean code; explain why a technical trade-off matters to users.',
      isVerified: true,
      verificationStatus: 'verified',
      availableForMentorship: true,
      availabilitySlots: ['Mon 6:00 PM', 'Wed 5:30 PM', 'Fri 4:00 PM'],
      linkedinUrl: 'https://linkedin.com/in/david-okafor-eng',
      updatedAt: now,
    },
    {
      _id: newId(),
      userId: a3Id,
      graduationYear: 2013,
      department: 'Business & Finance',
      company: 'Goldman Sachs',
      designation: 'Vice President, Tech Investment Banking',
      industry: 'Investment Banking',
      experienceYears: 13,
      location: 'New York, NY',
      skills: ['Financial Modeling', 'M&A Advisory', 'Valuation', 'Capital Markets', 'Executive Communication'],
      bio: 'Advising enterprise software companies on growth equity and IPO readiness. Happy to guide finance and analytics students.',
      careerAdvice: 'Read S-1 filings of companies you admire—nothing teaches unit economics faster than real disclosures.',
      isVerified: true,
      verificationStatus: 'verified',
      availableForMentorship: true,
      availabilitySlots: ['Wed 7:00 PM', 'Sat 11:00 AM'],
      linkedinUrl: 'https://linkedin.com/in/elena-vance-ib',
      updatedAt: now,
    },
    {
      _id: newId(),
      userId: a4Id,
      graduationYear: 2019,
      department: 'Data Science & AI',
      company: 'Databricks',
      designation: 'Staff Machine Learning Engineer',
      industry: 'Data & AI Infrastructure',
      experienceYears: 7,
      location: 'Seattle, WA',
      skills: ['Python', 'PyTorch', 'Spark', 'MLOps', 'LLM Evaluation'],
      bio: 'Building production training pipelines and evaluation harnesses. Mentoring students on applied ML portfolios and research-to-industry jumps.',
      careerAdvice: 'Build one reproducible end-to-end ML system with clear evaluation benchmarks rather than five notebook clones.',
      isVerified: true,
      verificationStatus: 'verified',
      availableForMentorship: true,
      availabilitySlots: ['Thu 5:00 PM', 'Sun 10:30 AM'],
      linkedinUrl: 'https://linkedin.com/in/rohan-mehta-ml',
      updatedAt: now,
    },
    {
      _id: newId(),
      userId: a5Id,
      graduationYear: 2020,
      department: 'Electronics & Robotics',
      company: 'Rivian',
      designation: 'Senior Embedded Systems Engineer',
      industry: 'Clean Mobility & Hardware',
      experienceYears: 6,
      location: 'Palo Alto, CA',
      skills: ['Embedded C++', 'RTOS', 'CAN Bus', 'Hardware Debugging', 'Firmware Architecture'],
      bio: 'Designing real-time vehicle control firmware. Open to reviewing hardware resumes and guiding robotics capstone teams.',
      careerAdvice: 'Document your debugging methodology in project writeups—employers hire how you isolate root causes.',
      isVerified: false,
      verificationStatus: 'pending',
      availableForMentorship: true,
      availabilitySlots: ['Tue 6:00 PM', 'Sat 2:00 PM'],
      linkedinUrl: 'https://linkedin.com/in/claire-dubois-fw',
      updatedAt: now,
    },
  ];

  const req1Id = newId();
  const req2Id = newId();

  const mentorshipRequests: MentorshipRequestDoc[] = [
    {
      _id: req1Id,
      studentId: s1Id,
      alumniId: a1Id,
      topic: 'Backend Internship Resume & System Design Prep',
      message: 'Hi Priya, I am preparing for summer 2027 backend engineering internships and would value your feedback on my distributed cache project and interview roadmap.',
      goals: 'Refine project bullet points and complete two system design mock reviews.',
      preferredTimeline: 'Next 4 weeks',
      status: 'accepted',
      alumniNote: 'Happy to help, Aarav! Let us book a 45-minute architecture review this week.',
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      _id: req2Id,
      studentId: s1Id,
      alumniId: a2Id,
      topic: 'Frontend-to-Product Engineering Career Path',
      message: 'Hello David, I noticed your work leading product engineering teams at Atlassian and would love guidance on balancing full-stack depth with product sense.',
      goals: 'Understand expectations for new-grad product engineers.',
      preferredTimeline: '2-3 weeks',
      status: 'pending',
      alumniNote: '',
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
  ];

  const opportunities: OpportunityDoc[] = [
    {
      _id: newId(),
      postedBy: a1Id,
      title: 'Software Engineering Intern — Core Payments',
      company: 'Stripe',
      type: 'internship',
      location: 'San Francisco, CA',
      mode: 'hybrid',
      department: 'Computer Science & Engineering',
      skillsRequired: ['TypeScript', 'Node.js', 'Go', 'Distributed Systems'],
      stipendOrSalary: '$8,500 / month',
      deadline: '2027-02-15',
      description: 'Join the Core Payments infrastructure team for a 12-week summer internship building resilient API gateways, idempotent ledger services, and observability tooling.',
      applicants: [],
      status: 'active',
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
    {
      _id: newId(),
      postedBy: a2Id,
      title: 'Associate Product Engineer (New Grad 2027)',
      company: 'Atlassian',
      type: 'full-time',
      location: 'Austin, TX',
      mode: 'remote',
      department: 'Computer Science & Engineering',
      skillsRequired: ['React', 'TypeScript', 'GraphQL', 'System Design'],
      stipendOrSalary: '$138,000 / year',
      deadline: '2027-03-01',
      description: 'Full-time rotational engineering role collaborating directly with design and product managers to ship high-craft collaborative workspaces.',
      applicants: [],
      status: 'active',
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      _id: newId(),
      postedBy: a3Id,
      title: 'Summer Investment Banking Analyst — Tech Coverage',
      company: 'Goldman Sachs',
      type: 'internship',
      location: 'New York, NY',
      mode: 'onsite',
      department: 'Business & Finance',
      skillsRequired: ['Financial Modeling', 'Valuation', 'Excel', 'Presentation'],
      stipendOrSalary: '$9,200 / month',
      deadline: '2027-01-31',
      description: 'Ten-week analyst internship supporting live software M&A transactions, public market comparables, and client pitch preparation.',
      applicants: [],
      status: 'active',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      _id: newId(),
      postedBy: a4Id,
      title: 'Applied Machine Learning Intern',
      company: 'Databricks',
      type: 'internship',
      location: 'Seattle, WA',
      mode: 'hybrid',
      department: 'Data Science & AI',
      skillsRequired: ['Python', 'PyTorch', 'Spark', 'SQL'],
      stipendOrSalary: '$8,800 / month',
      deadline: '2027-02-28',
      description: 'Build automated model evaluation pipelines and benchmark retrieval-augmented inference latency across enterprise datasets.',
      applicants: [],
      status: 'active',
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
  ];

  const mentorshipSessions: MentorshipSessionDoc[] = [
    {
      _id: newId(),
      studentId: s1Id,
      alumniId: a1Id,
      requestId: req1Id,
      title: 'Distributed Systems Portfolio & Resume Review',
      scheduledDate: '2026-12-22',
      scheduledTime: '17:00',
      durationMinutes: 45,
      meetingType: 'video',
      meetingLink: 'https://meet.alumniconnect.edu/session-priya-aarav',
      agenda: '1. Walk through distributed rate-limiter project\n2. Tighten resume impact metrics\n3. Plan 4-week interview prep cadence',
      notes: 'Bring latest resume PDF and architecture diagram.',
      status: 'scheduled',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
  ];

  const notifications: NotificationDoc[] = [
    {
      _id: newId(),
      userId: s1Id,
      title: 'Mentorship Request Accepted',
      message: 'Priya Sharma accepted your mentorship request for Backend Internship Resume & System Design Prep.',
      type: 'request',
      isRead: false,
      link: '/requests',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      _id: newId(),
      userId: s1Id,
      title: 'Upcoming Session Scheduled',
      message: 'Your session with Priya Sharma is scheduled for 2026-12-22 at 17:00.',
      type: 'session',
      isRead: false,
      link: '/sessions',
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
    {
      _id: newId(),
      userId: a2Id,
      title: 'New Mentorship Request',
      message: 'Aarav Patel requested mentorship on Frontend-to-Product Engineering Career Path.',
      type: 'request',
      isRead: false,
      link: '/requests',
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
  ];

  const careerAdvice: CareerAdviceDoc[] = [
    {
      _id: newId(),
      authorId: a1Id,
      title: 'How to Frame Campus Projects for Senior Backend Interviewers',
      category: 'Resume & Portfolio',
      summary: 'Move beyond listing frameworks—show throughput numbers, failure modes handled, and why you chose your storage engine.',
      content: 'Hiring committees read hundreds of resumes listing identical CRUD stacks. What immediately sets an undergraduate candidate apart is engineering reasoning: state the latency budget you targeted, explain how you handled concurrent writes or cache invalidation, and include one concrete metric you measured before and after optimization.',
      readTimeMinutes: 5,
      helpfulCount: 34,
      createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    },
    {
      _id: newId(),
      authorId: a2Id,
      title: 'What Product Engineering Teams Look For in New-Grad Loops',
      category: 'Interview Prep',
      summary: 'Technical execution is only half the rubric; learn how to communicate trade-offs clearly during live pairing sessions.',
      content: 'In product engineering interviews, silence is riskier than an imperfect first draft. Narrate your constraints upfront, ask clarifying questions about edge cases and accessibility, build a working vertical slice early, and reserve the last ten minutes for testing and refactoring.',
      readTimeMinutes: 4,
      helpfulCount: 27,
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
    {
      _id: newId(),
      authorId: a3Id,
      title: 'Breaking Into Tech Investment Banking & Corporate Finance',
      category: 'Career Transition',
      summary: 'A practical 90-day preparation framework covering accounting fluency, public SaaS comps, and alumni coffee chats.',
      content: 'Start by mastering the three financial statements until linking them feels mechanical. Next, pick three public software companies, pull their latest 10-K, and build a clean revenue-and-margin summary. When reaching out to alumni, ask focused questions about their deal team structure rather than generic requests for referrals.',
      readTimeMinutes: 6,
      helpfulCount: 41,
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      _id: newId(),
      authorId: a4Id,
      title: 'Designing Reproducible Machine Learning Portfolios That Stand Out',
      category: 'Industry Insights',
      summary: 'Why evaluation harnesses, latency profiling, and error analysis beat unverified accuracy claims.',
      content: 'Skip generic Kaggle notebooks with 99% accuracy claims. Instead, curate a small realistic dataset, define baseline heuristics, track experiments cleanly, and publish a concise post-mortem on failure cases and inference cost per thousand requests.',
      readTimeMinutes: 5,
      helpfulCount: 22,
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
  ];

  return {
    users,
    studentProfiles,
    alumniProfiles,
    mentorshipRequests,
    opportunities,
    mentorshipSessions,
    notifications,
    careerAdvice,
  };
}

export const memoryStore: MemoryCollections = createInitialData();
