import mongoose, { Schema, Document, Types } from "mongoose";

export type DuelStatus =
  | "pending"
  | "active"
  | "completed"
  | "cancelled"
  | "expired";

export interface IDuelSubmission {
  userId: Types.ObjectId;
  code: string;
  language: "java" | "cpp" | "python";
  testCasesPassed: number;
  totalTestCases: number;
  executionTime: number;
  submittedAt: Date;
}

export interface IDuelProblem {
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  constraints: string;
  inputFormat: string;
  outputFormat: string;
  sampleTestCases: {
    input: string;
    output: string;
  }[];
  hiddenTestCases: {
    input: string;
    output: string;
  }[];
  timeLimit: number; // seconds
}

export interface IDuel extends Document {
  challenger: Types.ObjectId;
  opponent: Types.ObjectId;
  status: DuelStatus;

  problem: IDuelProblem;

  submissions: IDuelSubmission[];

  winner?: Types.ObjectId | null;

  startedAt?: Date;
  endsAt?: Date;
  endedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const DuelSchema = new Schema<IDuel>(
  {
    challenger: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    opponent: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "active",
        "completed",
        "cancelled",
        "expired",
      ],
      default: "pending",
      index: true,
    },

    problem: {
      title: { type: String, required: true },
      description: { type: String, required: true },
      difficulty: {
        type: String,
        enum: ["easy", "medium", "hard"],
        required: true,
      },
      constraints: { type: String, required: true },
      inputFormat: { type: String, required: true },
      outputFormat: { type: String, required: true },

      sampleTestCases: [
        {
          input: { type: String, required: true },
          output: { type: String, required: true },
        },
      ],

      hiddenTestCases: [
        {
          input: { type: String, required: true },
          output: { type: String, required: true },
        },
      ],

      timeLimit: { type: Number, required: true },
    },

    submissions: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        code: { type: String, required: true },
        language: {
          type: String,
          enum: ["java", "cpp", "python"],
          required: true,
        },
        testCasesPassed: { type: Number, required: true },
        totalTestCases: { type: Number, required: true },
        executionTime: { type: Number, required: true },
        submittedAt: { type: Date, default: Date.now },
      },
    ],

    winner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    startedAt: { type: Date },
    endsAt: { type: Date }, // used for auto-timeout
    endedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

/**
 * ❗ CRITICAL SAFETY RULES
 */

// Prevent same user challenging themselves
DuelSchema.pre("validate", function () {
  if (this.challenger && this.opponent && this.challenger.equals(this.opponent)) {
    throw new Error("Challenger and opponent cannot be the same user");
  }
});


// Ensure only one submission per user
DuelSchema.methods.hasUserSubmitted = function (userId: Types.ObjectId) {
  return this.submissions.some((s: IDuelSubmission) =>
    s.userId.equals(userId)
  );
};

/**
 * Indexes for performance
 */
DuelSchema.index({ challenger: 1, status: 1 });
DuelSchema.index({ opponent: 1, status: 1 });
DuelSchema.index({ status: 1, createdAt: -1 });
DuelSchema.index({ endsAt: 1 });

export default mongoose.model<IDuel>("Duel", DuelSchema);
