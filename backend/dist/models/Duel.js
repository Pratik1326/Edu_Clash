"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const DuelSchema = new mongoose_1.Schema({
    challenger: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    opponent: {
        type: mongoose_1.Schema.Types.ObjectId,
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
                type: mongoose_1.Schema.Types.ObjectId,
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
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    startedAt: { type: Date },
    endsAt: { type: Date }, // used for auto-timeout
    endedAt: { type: Date },
}, {
    timestamps: true,
});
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
DuelSchema.methods.hasUserSubmitted = function (userId) {
    return this.submissions.some((s) => s.userId.equals(userId));
};
/**
 * Indexes for performance
 */
DuelSchema.index({ challenger: 1, status: 1 });
DuelSchema.index({ opponent: 1, status: 1 });
DuelSchema.index({ status: 1, createdAt: -1 });
DuelSchema.index({ endsAt: 1 });
exports.default = mongoose_1.default.model("Duel", DuelSchema);
