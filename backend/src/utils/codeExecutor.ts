import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";

const execAsync = promisify(exec);

export interface TestCaseResult {
  passed: boolean;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  executionTime: number;
  error?: string;
}

const SHELL =
  process.platform === "win32"
    ? "cmd.exe"
    : "/bin/bash";

export const executeCode = async (
  code: string,
  language: "java" | "cpp" | "python",
  testCases: { input: string; output: string }[],
  timeLimit: number
): Promise<TestCaseResult[]> => {
  const results: TestCaseResult[] = [];

  for (const tc of testCases) {
    results.push(
      await runTestCase(code, language, tc.input, tc.output, timeLimit)
    );
  }

  return results;
};

const runTestCase = async (
  code: string,
  language: "java" | "cpp" | "python",
  input: string,
  expectedOutput: string,
  timeLimit: number
): Promise<TestCaseResult> => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "educlash-"));

  let sourceFile = "";
  let compileCmd: string | null = null;
  let runCmd = "";

  try {
    if (language === "python") {
      sourceFile = path.join(tempDir, "main.py");
      fs.writeFileSync(sourceFile, code);
      runCmd = `python "${sourceFile}"`;
    }

    if (language === "java") {
      sourceFile = path.join(tempDir, "Main.java");
      fs.writeFileSync(sourceFile, normalizeJavaClass(code));
      compileCmd = `javac "${sourceFile}"`;
      runCmd = `java -cp "${tempDir}" Main`;
    }

    if (language === "cpp") {
      sourceFile = path.join(tempDir, "main.cpp");
      const outputFile =
        process.platform === "win32"
          ? path.join(tempDir, "main.exe")
          : path.join(tempDir, "main");
      fs.writeFileSync(sourceFile, code);
      compileCmd = `g++ "${sourceFile}" -o "${outputFile}"`;
      runCmd = `"${outputFile}"`;
    }

    if (compileCmd) {
      await execAsync(compileCmd, {
        timeout: 10000,
        shell: SHELL,
      });
    }

    const start = Date.now();

    const pipedCommand =
      process.platform === "win32"
        ? `echo ${JSON.stringify(input)} | ${runCmd}`
        : `printf "%s" ${JSON.stringify(input)} | ${runCmd}`;

    const { stdout, stderr } = await execAsync(pipedCommand, {
      timeout: timeLimit * 1000,
      maxBuffer: 1024 * 1024,
      shell: SHELL,
    });

    const executionTime = (Date.now() - start) / 1000;

    if (stderr) throw new Error(stderr);

    const actual = stdout.trim();
    const expected = expectedOutput.trim();

    return {
      passed: actual === expected,
      input,
      expectedOutput: expected,
      actualOutput: actual,
      executionTime,
    };
  } catch (err: any) {
    if (err.killed) {
      return {
        passed: false,
        input,
        expectedOutput,
        actualOutput: "",
        executionTime: timeLimit,
        error: "Time limit exceeded",
      };
    }

    return {
      passed: false,
      input,
      expectedOutput,
      actualOutput: "",
      executionTime: 0,
      error: err.message || "Execution error",
    };
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
};

const normalizeJavaClass = (code: string): string => {
  if (code.includes("public class")) {
    return code.replace(/public\s+class\s+\w+/, "public class Main");
  }
  return `public class Main {\n${code}\n}`;
};
