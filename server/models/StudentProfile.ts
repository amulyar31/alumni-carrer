import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IStudentProfile extends Document {
  userId: Types.ObjectId | string;
  department: string;
  degree: string;
  graduationYear: number;
  cgpa: string;
  skills: string[];
  careerInterests: string[];
  bio: string;
  linkedinUrl: string;
  resumeUrl: string;
  updatedAt: Date;
}

const StudentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    department: { type: String, required: true, trim: true },
    degree: { type: String, default: 'B.Tech', trim: true },
    graduationYear: { type: Number, required: true },
    cgpa: { type: String, default: '' },
    skills: { type: [String], default: [] },
    careerInterests: { type: [String], default: [] },
    bio: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const StudentProfileModel =
  mongoose.models.StudentProfile ||
  mongoose.model<IStudentProfile>('StudentProfile', StudentProfileSchema, 'StudentProfiles');
