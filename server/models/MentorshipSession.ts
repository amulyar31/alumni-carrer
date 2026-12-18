import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IMentorshipSession extends Document {
  studentId: Types.ObjectId | string;
  alumniId: Types.ObjectId | string;
  requestId?: Types.ObjectId | string;
  title: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes: number;
  meetingType: 'video' | 'in-person' | 'phone';
  meetingLink: string;
  agenda: string;
  notes: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: Date;
}

const MentorshipSessionSchema = new Schema<IMentorshipSession>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    alumniId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    requestId: { type: Schema.Types.ObjectId, ref: 'MentorshipRequest' },
    title: { type: String, required: true, trim: true },
    scheduledDate: { type: String, required: true },
    scheduledTime: { type: String, required: true },
    durationMinutes: { type: Number, default: 45 },
    meetingType: { type: String, enum: ['video', 'in-person', 'phone'], default: 'video' },
    meetingLink: { type: String, default: '' },
    agenda: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  },
  { timestamps: true }
);

export const MentorshipSessionModel =
  mongoose.models.MentorshipSession ||
  mongoose.model<IMentorshipSession>('MentorshipSession', MentorshipSessionSchema, 'MentorshipSessions');
