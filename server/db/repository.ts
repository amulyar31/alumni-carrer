import { isMongoConnected } from './connection.ts';
import {
  memoryStore,
  newId,
  type UserDoc,
  type StudentProfileDoc,
  type AlumniProfileDoc,
  type MentorshipRequestDoc,
  type OpportunityDoc,
  type MentorshipSessionDoc,
  type NotificationDoc,
  type CareerAdviceDoc,
} from './memoryStore.ts';
import { UserModel } from '../models/User.ts';
import { StudentProfileModel } from '../models/StudentProfile.ts';
import { AlumniProfileModel } from '../models/AlumniProfile.ts';
import { MentorshipRequestModel } from '../models/MentorshipRequest.ts';
import { OpportunityModel } from '../models/Opportunity.ts';
import { MentorshipSessionModel } from '../models/MentorshipSession.ts';
import { NotificationModel } from '../models/Notification.ts';
import { CareerAdviceModel } from '../models/CareerAdvice.ts';

function toPlain<T>(doc: any): T {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (obj._id) obj._id = String(obj._id);
  if (obj.userId) obj.userId = String(obj.userId);
  if (obj.studentId) obj.studentId = String(obj.studentId);
  if (obj.alumniId) obj.alumniId = String(obj.alumniId);
  if (obj.postedBy) obj.postedBy = String(obj.postedBy);
  if (obj.authorId) obj.authorId = String(obj.authorId);
  if (obj.requestId) obj.requestId = String(obj.requestId);
  if (Array.isArray(obj.applicants)) {
    obj.applicants = obj.applicants.map((a: any) => ({
      ...a,
      studentId: String(a.studentId),
    }));
  }
  return obj as T;
}

export const db = {
  // ---- USERS ----
  async findUserByEmail(email: string): Promise<UserDoc | null> {
    const normalized = email.toLowerCase().trim();
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({ email: normalized }).lean();
      return doc ? toPlain<UserDoc>(doc) : null;
    }
    return memoryStore.users.find((u) => u.email.toLowerCase() === normalized) || null;
  },

  async findUserById(id: string): Promise<UserDoc | null> {
    if (isMongoConnected()) {
      try {
        const doc = await UserModel.findById(id).lean();
        return doc ? toPlain<UserDoc>(doc) : null;
      } catch {
        return null;
      }
    }
    return memoryStore.users.find((u) => u._id === id) || null;
  },

  async listUsers(): Promise<UserDoc[]> {
    if (isMongoConnected()) {
      const docs = await UserModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => toPlain<UserDoc>(d));
    }
    return [...memoryStore.users].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async hasAdminUser(): Promise<boolean> {
    if (isMongoConnected()) {
      const count = await UserModel.countDocuments({ role: 'admin' });
      return count > 0;
    }
    return memoryStore.users.some((u) => u.role === 'admin');
  },

  async findFirstAdminUser(): Promise<UserDoc | null> {
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({ role: 'admin' }).lean();
      return doc ? toPlain<UserDoc>(doc) : null;
    }
    return memoryStore.users.find((u) => u.role === 'admin') || null;
  },

  async createUser(data: Omit<UserDoc, '_id' | 'createdAt'>): Promise<UserDoc> {
    if (isMongoConnected()) {
      const created = await UserModel.create({
        ...data,
        email: data.email.toLowerCase().trim(),
      });
      return toPlain<UserDoc>(created);
    }
    const doc: UserDoc = {
      _id: newId(),
      ...data,
      email: data.email.toLowerCase().trim(),
      createdAt: new Date().toISOString(),
    };
    memoryStore.users.push(doc);
    return doc;
  },

  async updateUser(id: string, patch: Partial<Pick<UserDoc, 'fullName' | 'isActive' | 'avatarUrl' | 'passwordHash'>>): Promise<UserDoc | null> {
    if (isMongoConnected()) {
      const updated = await UserModel.findByIdAndUpdate(id, { $set: patch }, { new: true }).lean();
      return updated ? toPlain<UserDoc>(updated) : null;
    }
    const idx = memoryStore.users.findIndex((u) => u._id === id);
    if (idx === -1) return null;
    memoryStore.users[idx] = { ...memoryStore.users[idx], ...patch };
    return memoryStore.users[idx];
  },

  // ---- STUDENT PROFILES ----
  async findStudentProfileByUserId(userId: string): Promise<StudentProfileDoc | null> {
    if (isMongoConnected()) {
      const doc = await StudentProfileModel.findOne({ userId }).lean();
      return doc ? toPlain<StudentProfileDoc>(doc) : null;
    }
    return memoryStore.studentProfiles.find((p) => p.userId === userId) || null;
  },

  async listStudentProfiles(): Promise<StudentProfileDoc[]> {
    if (isMongoConnected()) {
      const docs = await StudentProfileModel.find().lean();
      return docs.map((d) => toPlain<StudentProfileDoc>(d));
    }
    return [...memoryStore.studentProfiles];
  },

  async upsertStudentProfile(
    userId: string,
    data: Omit<StudentProfileDoc, '_id' | 'userId' | 'updatedAt'>
  ): Promise<StudentProfileDoc> {
    if (isMongoConnected()) {
      const doc = await StudentProfileModel.findOneAndUpdate(
        { userId },
        { $set: { ...data, userId } },
        { upsert: true, new: true }
      ).lean();
      return toPlain<StudentProfileDoc>(doc);
    }
    const idx = memoryStore.studentProfiles.findIndex((p) => p.userId === userId);
    const now = new Date().toISOString();
    if (idx === -1) {
      const created: StudentProfileDoc = { _id: newId(), userId, ...data, updatedAt: now };
      memoryStore.studentProfiles.push(created);
      return created;
    }
    memoryStore.studentProfiles[idx] = { ...memoryStore.studentProfiles[idx], ...data, updatedAt: now };
    return memoryStore.studentProfiles[idx];
  },

  // ---- ALUMNI PROFILES ----
  async findAlumniProfileByUserId(userId: string): Promise<AlumniProfileDoc | null> {
    if (isMongoConnected()) {
      const doc = await AlumniProfileModel.findOne({ userId }).lean();
      return doc ? toPlain<AlumniProfileDoc>(doc) : null;
    }
    return memoryStore.alumniProfiles.find((p) => p.userId === userId) || null;
  },

  async listAlumniProfiles(): Promise<AlumniProfileDoc[]> {
    if (isMongoConnected()) {
      const docs = await AlumniProfileModel.find().lean();
      return docs.map((d) => toPlain<AlumniProfileDoc>(d));
    }
    return [...memoryStore.alumniProfiles];
  },

  async upsertAlumniProfile(
    userId: string,
    data: Partial<Omit<AlumniProfileDoc, '_id' | 'userId' | 'updatedAt'>>
  ): Promise<AlumniProfileDoc> {
    if (isMongoConnected()) {
      const doc = await AlumniProfileModel.findOneAndUpdate(
        { userId },
        { $set: { ...data, userId } },
        { upsert: true, new: true }
      ).lean();
      return toPlain<AlumniProfileDoc>(doc);
    }
    const idx = memoryStore.alumniProfiles.findIndex((p) => p.userId === userId);
    const now = new Date().toISOString();
    if (idx === -1) {
      const created: AlumniProfileDoc = {
        _id: newId(),
        userId,
        graduationYear: data.graduationYear ?? new Date().getFullYear() - 3,
        department: data.department ?? 'Computer Science & Engineering',
        company: data.company ?? '',
        designation: data.designation ?? '',
        industry: data.industry ?? 'Technology',
        experienceYears: data.experienceYears ?? 1,
        location: data.location ?? '',
        skills: data.skills ?? [],
        bio: data.bio ?? '',
        careerAdvice: data.careerAdvice ?? '',
        isVerified: data.isVerified ?? false,
        verificationStatus: data.verificationStatus ?? 'pending',
        availableForMentorship: data.availableForMentorship ?? true,
        availabilitySlots: data.availabilitySlots ?? [],
        linkedinUrl: data.linkedinUrl ?? '',
        updatedAt: now,
      };
      memoryStore.alumniProfiles.push(created);
      return created;
    }
    memoryStore.alumniProfiles[idx] = { ...memoryStore.alumniProfiles[idx], ...data, updatedAt: now };
    return memoryStore.alumniProfiles[idx];
  },

  // ---- MENTORSHIP REQUESTS ----
  async listMentorshipRequests(): Promise<MentorshipRequestDoc[]> {
    if (isMongoConnected()) {
      const docs = await MentorshipRequestModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => toPlain<MentorshipRequestDoc>(d));
    }
    return [...memoryStore.mentorshipRequests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async findMentorshipRequestById(id: string): Promise<MentorshipRequestDoc | null> {
    if (isMongoConnected()) {
      try {
        const doc = await MentorshipRequestModel.findById(id).lean();
        return doc ? toPlain<MentorshipRequestDoc>(doc) : null;
      } catch {
        return null;
      }
    }
    return memoryStore.mentorshipRequests.find((r) => r._id === id) || null;
  },

  async createMentorshipRequest(
    data: Omit<MentorshipRequestDoc, '_id' | 'createdAt' | 'updatedAt'>
  ): Promise<MentorshipRequestDoc> {
    if (isMongoConnected()) {
      const created = await MentorshipRequestModel.create(data);
      return toPlain<MentorshipRequestDoc>(created);
    }
    const now = new Date().toISOString();
    const doc: MentorshipRequestDoc = { _id: newId(), ...data, createdAt: now, updatedAt: now };
    memoryStore.mentorshipRequests.unshift(doc);
    return doc;
  },

  async updateMentorshipRequest(
    id: string,
    patch: Partial<Pick<MentorshipRequestDoc, 'status' | 'alumniNote'>>
  ): Promise<MentorshipRequestDoc | null> {
    if (isMongoConnected()) {
      const updated = await MentorshipRequestModel.findByIdAndUpdate(
        id,
        { $set: patch },
        { new: true }
      ).lean();
      return updated ? toPlain<MentorshipRequestDoc>(updated) : null;
    }
    const idx = memoryStore.mentorshipRequests.findIndex((r) => r._id === id);
    if (idx === -1) return null;
    memoryStore.mentorshipRequests[idx] = {
      ...memoryStore.mentorshipRequests[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return memoryStore.mentorshipRequests[idx];
  },

  // ---- OPPORTUNITIES ----
  async listOpportunities(): Promise<OpportunityDoc[]> {
    if (isMongoConnected()) {
      const docs = await OpportunityModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => toPlain<OpportunityDoc>(d));
    }
    return [...memoryStore.opportunities].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async findOpportunityById(id: string): Promise<OpportunityDoc | null> {
    if (isMongoConnected()) {
      try {
        const doc = await OpportunityModel.findById(id).lean();
        return doc ? toPlain<OpportunityDoc>(doc) : null;
      } catch {
        return null;
      }
    }
    return memoryStore.opportunities.find((o) => o._id === id) || null;
  },

  async createOpportunity(
    data: Omit<OpportunityDoc, '_id' | 'createdAt' | 'applicants'>
  ): Promise<OpportunityDoc> {
    if (isMongoConnected()) {
      const created = await OpportunityModel.create({ ...data, applicants: [] });
      return toPlain<OpportunityDoc>(created);
    }
    const doc: OpportunityDoc = {
      _id: newId(),
      ...data,
      applicants: [],
      createdAt: new Date().toISOString(),
    };
    memoryStore.opportunities.unshift(doc);
    return doc;
  },

  async updateOpportunity(
    id: string,
    patch: Partial<Pick<OpportunityDoc, 'status' | 'applicants'>>
  ): Promise<OpportunityDoc | null> {
    if (isMongoConnected()) {
      const updated = await OpportunityModel.findByIdAndUpdate(id, { $set: patch }, { new: true }).lean();
      return updated ? toPlain<OpportunityDoc>(updated) : null;
    }
    const idx = memoryStore.opportunities.findIndex((o) => o._id === id);
    if (idx === -1) return null;
    memoryStore.opportunities[idx] = { ...memoryStore.opportunities[idx], ...patch };
    return memoryStore.opportunities[idx];
  },

  // ---- MENTORSHIP SESSIONS ----
  async listSessions(): Promise<MentorshipSessionDoc[]> {
    if (isMongoConnected()) {
      const docs = await MentorshipSessionModel.find().sort({ scheduledDate: 1 }).lean();
      return docs.map((d) => toPlain<MentorshipSessionDoc>(d));
    }
    return [...memoryStore.mentorshipSessions].sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  },

  async findSessionById(id: string): Promise<MentorshipSessionDoc | null> {
    if (isMongoConnected()) {
      try {
        const doc = await MentorshipSessionModel.findById(id).lean();
        return doc ? toPlain<MentorshipSessionDoc>(doc) : null;
      } catch {
        return null;
      }
    }
    return memoryStore.mentorshipSessions.find((s) => s._id === id) || null;
  },

  async createSession(data: Omit<MentorshipSessionDoc, '_id' | 'createdAt'>): Promise<MentorshipSessionDoc> {
    if (isMongoConnected()) {
      const created = await MentorshipSessionModel.create(data);
      return toPlain<MentorshipSessionDoc>(created);
    }
    const doc: MentorshipSessionDoc = {
      _id: newId(),
      ...data,
      createdAt: new Date().toISOString(),
    };
    memoryStore.mentorshipSessions.push(doc);
    return doc;
  },

  async updateSession(
    id: string,
    patch: Partial<Pick<MentorshipSessionDoc, 'status' | 'notes' | 'scheduledDate' | 'scheduledTime'>>
  ): Promise<MentorshipSessionDoc | null> {
    if (isMongoConnected()) {
      const updated = await MentorshipSessionModel.findByIdAndUpdate(
        id,
        { $set: patch },
        { new: true }
      ).lean();
      return updated ? toPlain<MentorshipSessionDoc>(updated) : null;
    }
    const idx = memoryStore.mentorshipSessions.findIndex((s) => s._id === id);
    if (idx === -1) return null;
    memoryStore.mentorshipSessions[idx] = { ...memoryStore.mentorshipSessions[idx], ...patch };
    return memoryStore.mentorshipSessions[idx];
  },

  // ---- NOTIFICATIONS ----
  async listNotificationsByUser(userId: string): Promise<NotificationDoc[]> {
    if (isMongoConnected()) {
      const docs = await NotificationModel.find({ userId }).sort({ createdAt: -1 }).limit(30).lean();
      return docs.map((d) => toPlain<NotificationDoc>(d));
    }
    return memoryStore.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createNotification(data: Omit<NotificationDoc, '_id' | 'createdAt'>): Promise<NotificationDoc> {
    if (isMongoConnected()) {
      const created = await NotificationModel.create(data);
      return toPlain<NotificationDoc>(created);
    }
    const doc: NotificationDoc = {
      _id: newId(),
      ...data,
      createdAt: new Date().toISOString(),
    };
    memoryStore.notifications.unshift(doc);
    return doc;
  },

  async markNotificationsRead(userId: string, id?: string): Promise<void> {
    if (isMongoConnected()) {
      if (id) {
        await NotificationModel.updateOne({ _id: id, userId }, { $set: { isRead: true } });
      } else {
        await NotificationModel.updateMany({ userId }, { $set: { isRead: true } });
      }
      return;
    }
    for (const n of memoryStore.notifications) {
      if (n.userId === userId && (!id || n._id === id)) {
        n.isRead = true;
      }
    }
  },

  // ---- CAREER ADVICE ----
  async listCareerAdvice(): Promise<CareerAdviceDoc[]> {
    if (isMongoConnected()) {
      const docs = await CareerAdviceModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => toPlain<CareerAdviceDoc>(d));
    }
    return [...memoryStore.careerAdvice].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createCareerAdvice(data: Omit<CareerAdviceDoc, '_id' | 'createdAt' | 'helpfulCount'>): Promise<CareerAdviceDoc> {
    if (isMongoConnected()) {
      const created = await CareerAdviceModel.create({ ...data, helpfulCount: 0 });
      return toPlain<CareerAdviceDoc>(created);
    }
    const doc: CareerAdviceDoc = {
      _id: newId(),
      ...data,
      helpfulCount: 0,
      createdAt: new Date().toISOString(),
    };
    memoryStore.careerAdvice.unshift(doc);
    return doc;
  },

  async incrementAdviceHelpful(id: string): Promise<CareerAdviceDoc | null> {
    if (isMongoConnected()) {
      const updated = await CareerAdviceModel.findByIdAndUpdate(
        id,
        { $inc: { helpfulCount: 1 } },
        { new: true }
      ).lean();
      return updated ? toPlain<CareerAdviceDoc>(updated) : null;
    }
    const idx = memoryStore.careerAdvice.findIndex((c) => c._id === id);
    if (idx === -1) return null;
    memoryStore.careerAdvice[idx].helpfulCount += 1;
    return memoryStore.careerAdvice[idx];
  },
};
