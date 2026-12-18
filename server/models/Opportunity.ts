import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IApplicant {
  studentId: Types.ObjectId | string;
  coverNote: string;
  resumeLink: string;
  status: 'submitted' | 'shortlisted' | 'reviewed';
  appliedAt: Date;
}

export interface IOpportunity extends Document {
  postedBy: Types.ObjectId | string;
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
  applicants: IApplicant[];
  status: 'active' | 'closed';
  createdAt: Date;
}

const ApplicantSchema = new Schema<IApplicant>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    coverNote: { type: String, required: true },
    resumeLink: { type: String, default: '' },
    status: { type: String, enum: ['submitted', 'shortlisted', 'reviewed'], default: 'submitted' },
    appliedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const OpportunitySchema = new Schema<IOpportunity>(
  {
    postedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    type: { type: String, enum: ['internship', 'full-time', 'part-time'], required: true },
    location: { type: String, required: true, trim: true },
    mode: { type: String, enum: ['remote', 'hybrid', 'onsite'], default: 'hybrid' },
    department: { type: String, required: true, trim: true },
    skillsRequired: { type: [String], default: [] },
    stipendOrSalary: { type: String, default: '' },
    deadline: { type: String, required: true },
    description: { type: String, required: true },
    applicants: { type: [ApplicantSchema], default: [] },
    status: { type: String, enum: ['active', 'closed'], default: 'active' },
  },
  { timestamps: true }
);

export const OpportunityModel =
  mongoose.models.Opportunity ||
  mongoose.model<IOpportunity>('Opportunity', OpportunitySchema, 'Opportunities');
