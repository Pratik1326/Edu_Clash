"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateDuelProblem = void 0;
const openai_1 = __importDefault(require("openai"));
/**
 * This file is SAFE to run without OPENAI_API_KEY.
 * Backend will NEVER crash.
 * When key is added later, AI starts working automatically.
 */
const openai = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim() !== ""
    ? new openai_1.default({ apiKey: process.env.OPENAI_API_KEY })
    : null;
const generateDuelProblem = async (difficulty) => {
    // 🔒 NO API KEY → fallback immediately
    if (!openai) {
        console.warn("⚠️ OPENAI_API_KEY not set, using fallback problem");
        return getDefaultProblem(difficulty);
    }
    try {
        const prompt = `
You are a competitive programming problem setter.

Generate a ${difficulty.toUpperCase()} level coding problem.

Return ONLY valid JSON with this exact structure:
{
  "title": "",
  "description": "",
  "constraints": "",
  "inputFormat": "",
  "outputFormat": "",
  "sampleTestCases": [
    { "input": "", "output": "", "explanation": "" }
  ],
  "hiddenTestCases": [
    { "input": "", "output": "" }
  ],
  "timeLimit": ${difficulty === "easy" ? 3 : difficulty === "medium" ? 5 : 8}
}

Rules:
- Suitable for Java, C++, Python
- No markdown
- No extra text
`;
        const response = await openai.responses.create({
            model: "gpt-4.1-mini",
            input: prompt,
            temperature: 0.7,
        });
        const text = response.output_text;
        if (!text) {
            throw new Error("Empty response from OpenAI");
        }
        return JSON.parse(text);
    }
    catch (error) {
        console.error("❌ OpenAI failed, using fallback:", error);
        return getDefaultProblem(difficulty);
    }
};
exports.generateDuelProblem = generateDuelProblem;
/**
 * Fallback problems (ALWAYS available)
 */
const getDefaultProblem = (difficulty) => {
    const problems = {
        easy: {
            title: "Sum of Two Numbers",
            description: "Given two integers a and b, return their sum.",
            constraints: "1 ≤ a, b ≤ 1000",
            inputFormat: "Two space-separated integers",
            outputFormat: "Single integer (sum)",
            sampleTestCases: [
                { input: "5 3", output: "8", explanation: "5 + 3 = 8" },
                { input: "10 20", output: "30", explanation: "10 + 20 = 30" }
            ],
            hiddenTestCases: [
                { input: "1 1", output: "2" },
                { input: "999 1", output: "1000" }
            ],
            timeLimit: 3
        },
        medium: {
            title: "Find Maximum Element",
            description: "Find the maximum element in an array.",
            constraints: "1 ≤ n ≤ 1000",
            inputFormat: "n followed by n integers",
            outputFormat: "Maximum integer",
            sampleTestCases: [
                { input: "5\n1 5 3 9 2", output: "9", explanation: "9 is largest" }
            ],
            hiddenTestCases: [
                { input: "1\n42", output: "42" }
            ],
            timeLimit: 5
        },
        hard: {
            title: "Longest Increasing Subsequence",
            description: "Return the length of the LIS.",
            constraints: "1 ≤ n ≤ 1000",
            inputFormat: "n then array",
            outputFormat: "Length of LIS",
            sampleTestCases: [
                { input: "6\n10 9 2 5 3 7", output: "3", explanation: "LIS = [2,3,7]" }
            ],
            hiddenTestCases: [
                { input: "5\n1 2 3 4 5", output: "5" }
            ],
            timeLimit: 8
        }
    };
    return problems[difficulty];
};
