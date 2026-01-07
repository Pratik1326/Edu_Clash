import mongoose from "mongoose";
import dotenv from "dotenv";
import PracticeProblem from "./models/PracticeProblem";

dotenv.config();

const problems = [
  {
    title: "Two Sum",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.",
    difficulty: "easy",
    category: "Arrays",
    constraints: "2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9",
    inputFormat: "First line: n (number of elements)\nSecond line: n space-separated integers (nums)\nThird line: target",
    outputFormat: "Two space-separated integers (indices)",
    sampleTestCases: [
      {
        input: "4\n2 7 11 15\n9",
        output: "0 1",
        explanation: "nums[0] + nums[1] = 2 + 7 = 9"
      },
      {
        input: "3\n3 2 4\n6",
        output: "1 2",
        explanation: "nums[1] + nums[2] = 2 + 4 = 6"
      }
    ],
    hiddenTestCases: [
      { input: "2\n3 3\n6", output: "0 1" },
      { input: "5\n1 5 3 7 9\n10", output: "1 3" }
    ],
    timeLimit: 3,
    hints: [
      "Try using a hash map to store numbers you've seen",
      "For each number, check if (target - number) exists in the map",
      "Time complexity can be O(n) with a single pass"
    ],
    tags: ["arrays", "hash-table", "easy"],
    solvedBy: []
  },
  {
    title: "Palindrome Number",
    description: "Given an integer x, return true if x is a palindrome, and false otherwise.\n\nAn integer is a palindrome when it reads the same forward and backward.\n\nFor example, 121 is a palindrome while 123 is not.",
    difficulty: "easy",
    category: "Math",
    constraints: "-2^31 <= x <= 2^31 - 1",
    inputFormat: "Single integer x",
    outputFormat: "true or false",
    sampleTestCases: [
      {
        input: "121",
        output: "true",
        explanation: "121 reads as 121 from left to right and right to left"
      },
      {
        input: "-121",
        output: "false",
        explanation: "From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome."
      }
    ],
    hiddenTestCases: [
      { input: "10", output: "false" },
      { input: "12321", output: "true" }
    ],
    timeLimit: 2,
    hints: [
      "Negative numbers cannot be palindromes",
      "Try reversing the integer and comparing",
      "You can also compare digits from both ends"
    ],
    tags: ["math", "easy"],
    solvedBy: []
  },
  {
    title: "Reverse Integer",
    description: "Given a signed 32-bit integer x, return x with its digits reversed. If reversing x causes the value to go outside the signed 32-bit integer range [-2^31, 2^31 - 1], then return 0.\n\nAssume the environment does not allow you to store 64-bit integers (signed or unsigned).",
    difficulty: "medium",
    category: "Math",
    constraints: "-2^31 <= x <= 2^31 - 1",
    inputFormat: "Single integer x",
    outputFormat: "Reversed integer or 0 if overflow",
    sampleTestCases: [
      {
        input: "123",
        output: "321",
        explanation: "The reverse of 123 is 321"
      },
      {
        input: "-123",
        output: "-321",
        explanation: "The reverse of -123 is -321"
      }
    ],
    hiddenTestCases: [
      { input: "120", output: "21" },
      { input: "1534236469", output: "0" } // overflow
    ],
    timeLimit: 3,
    hints: [
      "Build the reversed number digit by digit",
      "Check for overflow before multiplying by 10",
      "Handle negative numbers by preserving the sign"
    ],
    tags: ["math", "medium"],
    solvedBy: []
  },
  {
    title: "Valid Parentheses",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.",
    difficulty: "easy",
    category: "Stack",
    constraints: "1 <= s.length <= 10^4\ns consists of parentheses only '()[]{}'.",
    inputFormat: "Single string s",
    outputFormat: "true or false",
    sampleTestCases: [
      {
        input: "()",
        output: "true"
      },
      {
        input: "()[]{}",
        output: "true"
      },
      {
        input: "(]",
        output: "false"
      }
    ],
    hiddenTestCases: [
      { input: "([)]", output: "false" },
      { input: "{[]}", output: "true" }
    ],
    timeLimit: 2,
    hints: [
      "Use a stack data structure",
      "Push opening brackets onto the stack",
      "When you see a closing bracket, check if it matches the top of the stack"
    ],
    tags: ["stack", "string", "easy"],
    solvedBy: []
  },
  {
    title: "Longest Common Subsequence",
    description: "Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.\n\nA subsequence of a string is a new string generated from the original string with some characters (can be none) deleted without changing the relative order of the remaining characters.\n\nFor example, 'ace' is a subsequence of 'abcde'.",
    difficulty: "hard",
    category: "Dynamic Programming",
    constraints: "1 <= text1.length, text2.length <= 1000\ntext1 and text2 consist of only lowercase English characters.",
    inputFormat: "Two lines: text1 and text2",
    outputFormat: "Integer (length of LCS)",
    sampleTestCases: [
      {
        input: "abcde\nace",
        output: "3",
        explanation: "The longest common subsequence is 'ace' and its length is 3."
      },
      {
        input: "abc\nabc",
        output: "3",
        explanation: "The longest common subsequence is 'abc' and its length is 3."
      }
    ],
    hiddenTestCases: [
      { input: "abc\ndef", output: "0" },
      { input: "abcdefgh\nacdh", output: "4" }
    ],
    timeLimit: 5,
    hints: [
      "This is a classic dynamic programming problem",
      "Create a 2D DP table where dp[i][j] represents LCS of text1[0...i] and text2[0...j]",
      "If characters match, dp[i][j] = dp[i-1][j-1] + 1",
      "If they don't match, dp[i][j] = max(dp[i-1][j], dp[i][j-1])"
    ],
    tags: ["dynamic-programming", "string", "hard"],
    solvedBy: []
  }
];

async function seedProblems() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/educlash");
    console.log("✅ Connected to MongoDB");

    // Clear existing problems
    await PracticeProblem.deleteMany({});
    console.log("🗑️  Cleared existing problems");

    // Insert new problems
    await PracticeProblem.insertMany(problems);
    console.log(`✅ Seeded ${problems.length} practice problems`);

    console.log("\n📊 Problem Summary:");
    const easy = problems.filter(p => p.difficulty === "easy").length;
    const medium = problems.filter(p => p.difficulty === "medium").length;
    const hard = problems.filter(p => p.difficulty === "hard").length;
    console.log(`  Easy: ${easy}`);
    console.log(`  Medium: ${medium}`);
    console.log(`  Hard: ${hard}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding problems:", error);
    process.exit(1);
  }
}

seedProblems();
