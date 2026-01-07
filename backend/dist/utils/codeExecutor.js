"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeCode = void 0;
const child_process_1 = require("child_process");
const util_1 = require("util");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const os_1 = __importDefault(require("os"));
const execAsync = (0, util_1.promisify)(child_process_1.exec);
const SHELL = process.platform === "win32"
    ? "cmd.exe"
    : "/bin/bash";
const executeCode = async (code, language, testCases, timeLimit) => {
    const results = [];
    for (const tc of testCases) {
        results.push(await runTestCase(code, language, tc.input, tc.output, timeLimit));
    }
    return results;
};
exports.executeCode = executeCode;
const runTestCase = async (code, language, input, expectedOutput, timeLimit) => {
    const tempDir = fs_1.default.mkdtempSync(path_1.default.join(os_1.default.tmpdir(), "educlash-"));
    let sourceFile = "";
    let compileCmd = null;
    let runCmd = "";
    try {
        if (language === "python") {
            sourceFile = path_1.default.join(tempDir, "main.py");
            fs_1.default.writeFileSync(sourceFile, code);
            runCmd = `python "${sourceFile}"`;
        }
        if (language === "java") {
            sourceFile = path_1.default.join(tempDir, "Main.java");
            fs_1.default.writeFileSync(sourceFile, normalizeJavaClass(code));
            compileCmd = `javac "${sourceFile}"`;
            runCmd = `java -cp "${tempDir}" Main`;
        }
        if (language === "cpp") {
            sourceFile = path_1.default.join(tempDir, "main.cpp");
            const outputFile = process.platform === "win32"
                ? path_1.default.join(tempDir, "main.exe")
                : path_1.default.join(tempDir, "main");
            fs_1.default.writeFileSync(sourceFile, code);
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
        const pipedCommand = process.platform === "win32"
            ? `echo ${JSON.stringify(input)} | ${runCmd}`
            : `printf "%s" ${JSON.stringify(input)} | ${runCmd}`;
        const { stdout, stderr } = await execAsync(pipedCommand, {
            timeout: timeLimit * 1000,
            maxBuffer: 1024 * 1024,
            shell: SHELL,
        });
        const executionTime = (Date.now() - start) / 1000;
        if (stderr)
            throw new Error(stderr);
        const actual = stdout.trim();
        const expected = expectedOutput.trim();
        return {
            passed: actual === expected,
            input,
            expectedOutput: expected,
            actualOutput: actual,
            executionTime,
        };
    }
    catch (err) {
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
    }
    finally {
        fs_1.default.rmSync(tempDir, { recursive: true, force: true });
    }
};
const normalizeJavaClass = (code) => {
    if (code.includes("public class")) {
        return code.replace(/public\s+class\s+\w+/, "public class Main");
    }
    return `public class Main {\n${code}\n}`;
};
