import mongoose, { Schema, Document } from 'mongoose';

export interface IOpportunity extends Document {
  title: string;
  company: string;
  type: 'internship' | 'job' | 'scholarship';
  description: string;
  requirements: {
    minDuelsWon: number;
    minLeaderboardRank: number;
    skills: string[];
  };
  location: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OpportunitySchema: Schema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['internship', 'job', 'scholarship'],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    requirements: {
      minDuelsWon: {
        type: Number,
        default: 0,
      },
      minLeaderboardRank: {
        type: Number,
        default: 0,
      },
      skills: [String],
    },
    location: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

OpportunitySchema.index({ isActive: 1, type: 1 });

export default mongoose.model<IOpportunity>('Opportunity', OpportunitySchema);

