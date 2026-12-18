import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export interface IAlumniProfile extends Document {
  userId: Types.ObjectId | string;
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
  updatedAt: Date;
}

const AlumniProfileSchema = new Schema<IAlumniProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    graduationYear: { type: Number, required: true },
    department: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    industry: { type: String, default: 'Technology', trim: true },
    experienceYears: { type: Number, default: 1, min: 0 },
    location: { type: String, default: '', trim: true },
    skills: { type: [String], default: [] },
    bio: { type: String, default: '' },
    careerAdvice: { type: String, default: '' },
    isVerified: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    availableForMentorship: { type: Boolean, default: true },
    availabilitySlots: { type: [String], default: [] },
    linkedinUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const AlumniProfileModel =
  mongoose.models.AlumniProfile ||
  mongoose.model<IAlumniProfile>('AlumniProfile', AlumniProfileSchema, 'AlumniProfiles');
