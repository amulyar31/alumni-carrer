import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ICareerAdvice extends Document {
  authorId: Types.ObjectId | string;
  title: string;
  category: 'Interview Prep' | 'Resume & Portfolio' | 'Career Transition' | 'Industry Insights' | 'Networking';
  summary: string;
  content: string;
  readTimeMinutes: number;
  helpfulCount: number;
  createdAt: Date;
}

const CareerAdviceSchema = new Schema<ICareerAdvice>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Interview Prep', 'Resume & Portfolio', 'Career Transition', 'Industry Insights', 'Networking'],
      default: 'Industry Insights',
    },
    summary: { type: String, required: true },
    content: { type: String, required: true },
    readTimeMinutes: { type: Number, default: 4 },
    helpfulCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const CareerAdviceModel =
  mongoose.models.CareerAdvice ||
  mongoose.model<ICareerAdvice>('CareerAdvice', CareerAdviceSchema, 'CareerAdvice');
