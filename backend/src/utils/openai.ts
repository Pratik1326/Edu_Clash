import OpenAI from "openai";

/**
 * This file is SAFE to run without OPENAI_API_KEY.
 * Backend will NEVER crash.
 * When key is added later, AI starts working automatically.
 */

const openai =
  process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim() !== ""
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

export interface GeneratedProblem {
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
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
}

export const generateDuelProblem = async (
  difficulty: "easy" | "medium" | "hard"
): Promise<GeneratedProblem> => {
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
  "difficulty": "${difficulty}",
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

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const text = response.choices[0]?.message?.content;
    if (!text) {
      throw new Error("Empty response from OpenAI");
    }

    return JSON.parse(text) as GeneratedProblem;
  } catch (error) {
    console.error("❌ OpenAI failed, using fallback:", error);
    return getDefaultProblem(difficulty);
  }
};

/**
 * Fallback problems (ALWAYS available)
 */
const getDefaultProblem = (
  difficulty: "easy" | "medium" | "hard"
): GeneratedProblem => {
  const problems: Record<string, GeneratedProblem> = {
    easy: {
      title: "Sum of Two Numbers",
      description: "Given two integers a and b, return their sum.",
      difficulty: "easy",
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
      difficulty: "medium",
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
      difficulty: "hard",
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
