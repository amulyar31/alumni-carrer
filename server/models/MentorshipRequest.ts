import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'completed';

export interface IMentorshipRequest extends Document {
  studentId: Types.ObjectId | string;
  alumniId: Types.ObjectId | string;
  topic: string;
  message: string;
  goals: string;
  preferredTimeline: string;
  status: RequestStatus;
  alumniNote: string;
  createdAt: Date;
  updatedAt: Date;
}

const MentorshipRequestSchema = new Schema<IMentorshipRequest>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    alumniId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    goals: { type: String, default: '', trim: true },
    preferredTimeline: { type: String, default: 'Flexible', trim: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed'],
      default: 'pending',
    },
    alumniNote: { type: String, default: '' },
  },
  { timestamps: true }
);

export const MentorshipRequestModel =
  mongoose.models.MentorshipRequest ||
  mongoose.model<IMentorshipRequest>('MentorshipRequest', MentorshipRequestSchema, 'MentorshipRequests');
