import mongoose, { Schema, Document, Types } from "mongoose";

export interface IPracticeProblem extends Document {
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  category: string; // e.g., "Arrays", "Dynamic Programming", "Graphs"
  constraints: string;
  inputFormat: string;
  outputFormat: string;
  sampleTestCases: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  hiddenTestCases: {
    input: string;
    output: string;
  }[];
  timeLimit: number;
  hints: string[];
  solution?: {
    code: string;
    language: "java" | "cpp" | "python";
    explanation: string;
  };
  tags: string[];
  solvedBy: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const PracticeProblemSchema = new Schema<IPracticeProblem>(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    constraints: String,
    inputFormat: String,
    outputFormat: String,
    sampleTestCases: [
      {
        input: String,
        output: String,
        explanation: String,
      },
    ],
    hiddenTestCases: [
      {
        input: String,
        output: String,
      },
    ],
    timeLimit: {
      type: Number,
      default: 5,
    },
    hints: [String],
    solution: {
      code: String,
      language: {
        type: String,
        enum: ["java", "cpp", "python"],
      },
      explanation: String,
    },
    tags: [String],
    solvedBy: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

PracticeProblemSchema.index({ difficulty: 1, category: 1 });
PracticeProblemSchema.index({ tags: 1 });

export default mongoose.model<IPracticeProblem>("PracticeProblem", PracticeProblemSchema);
