"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import api from "@/lib/api";
import { CheckCircle2, Code2, Lightbulb, PlayCircle, Trophy, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import Editor from "@monaco-editor/react";
import Link from "next/link";

interface TestCase {
  input: string;
  output: string;
  explanation?: string;
}

interface Problem {
  _id: string;
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  category: string;
  constraints: string;
  inputFormat: string;
  outputFormat: string;
  sampleTestCases: TestCase[];
  timeLimit: number;
  hints: string[];
  tags: string[];
  solved: boolean;
}

export default function ProblemPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [submitting, setSubmitting] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);
  const [hintsRevealed, setHintsRevealed] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && params.problemId) {
      loadProblem();
    }
  }, [params.problemId, user]);

  const loadProblem = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/practice/${params.problemId}`);
      console.log("Problem response:", res.data);
      
      // Handle both formats: direct problem or wrapped in object
      const problemData = res.data.problem || res.data;
      setProblem(problemData);
      
      // Set default code template
      if (language === "python") {
        setCode("# Write your solution here\ndef solve():\n    pass\n\nsolve()");
      } else if (language === "javascript") {
        setCode("// Write your solution here\nfunction solve() {\n    \n}\n\nsolve();");
      } else if (language === "java") {
        setCode("public class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}");
      }
    } catch (error) {
      console.error("Failed to load problem:", error);
      toast.error("Failed to load problem");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!code.trim()) {
      toast.error("Please write some code first!");
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post(`/practice/${params.problemId}/submit`, {
        code,
        language,
      });

      setTestResults(res.data.results);

      if (res.data.results.allPassed) {
        toast.success(`🎉 All tests passed! +10 XP earned!`);
        // Reload problem to update solved status
        loadProblem();
      } else {
        const failed = res.data.results.testResults.filter((r: any) => !r.passed).length;
        toast.error(`${failed} test(s) failed. Check 'Test Results' tab to see inputs & outputs.`);
      }
    } catch (error: any) {
      console.error("Submit error:", error);
      toast.error(error.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevealHint = async () => {
    if (!problem) return;
    
    try {
      const res = await api.get(`/practice/${params.problemId}/hints`);
      setHintsRevealed(hintsRevealed + 1);
      toast.info(`💡 Hint ${hintsRevealed + 1} revealed!`);
    } catch (error) {
      console.error("Failed to load hints:", error);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-500/20 text-green-400 border-green-500/50";
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "hard":
        return "bg-red-500/20 text-red-400 border-red-500/50";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/50";
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="ml-64 flex-1 p-8">
          <p className="text-gray-400">Problem not found</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-64 flex-1 bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950">
        <div className="h-screen flex flex-col">
          {/* Header */}
          <div className="border-b border-slate-700 bg-slate-900/50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/practice">
                  <Button variant="ghost" size="sm">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                </Link>
                <div>
                  <div className="flex items-center gap-3">
                    {problem.solved && <CheckCircle2 className="w-5 h-5 text-green-400" />}
                    <h1 className="text-2xl font-bold text-white">{problem.title}</h1>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={getDifficultyColor(problem.difficulty)}>
                      {problem.difficulty?.toUpperCase() || 'UNKNOWN'}
                    </Badge>
                    <Badge variant="outline" className="text-blue-400 border-blue-500/50">
                      {problem.category}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="px-4 py-2 rounded-md bg-slate-700 border border-slate-600 text-white"
                >
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="java">Java</option>
                </select>
                <Button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Running...
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-4 h-4 mr-2" />
                      Submit
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex overflow-hidden">
            {/* Left Panel - Problem Description */}
            <div className="w-1/2 overflow-y-auto p-6 border-r border-slate-700">
              <Tabs defaultValue="description" className="w-full">
                <TabsList className="bg-slate-800">
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="hints">Hints ({hintsRevealed}/{problem.hints.length})</TabsTrigger>
                  <TabsTrigger value="results">Test Results</TabsTrigger>
                </TabsList>

                <TabsContent value="description" className="space-y-4">
                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                      <CardTitle className="text-white">Problem Statement</CardTitle>
                    </CardHeader>
                    <CardContent className="text-gray-300 whitespace-pre-wrap">
                      {problem.description}
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                      <CardTitle className="text-white">Constraints</CardTitle>
                    </CardHeader>
                    <CardContent className="text-gray-300 whitespace-pre-wrap text-sm">
                      {problem.constraints}
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                      <CardTitle className="text-white">Input/Output Format</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <p className="text-sm font-semibold text-purple-400">Input:</p>
                        <p className="text-gray-300 text-sm whitespace-pre-wrap">{problem.inputFormat}</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-purple-400">Output:</p>
                        <p className="text-gray-300 text-sm whitespace-pre-wrap">{problem.outputFormat}</p>
                      </div>
                    </CardContent>
                  </Card>

                  {problem.sampleTestCases.map((testCase, idx) => (
                    <Card key={idx} className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="text-white">Example {idx + 1}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div>
                          <p className="text-sm font-semibold text-gray-400">Input:</p>
                          <pre className="bg-slate-900 p-3 rounded text-sm text-gray-300 mt-1">
                            {testCase.input}
                          </pre>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-400">Output:</p>
                          <pre className="bg-slate-900 p-3 rounded text-sm text-gray-300 mt-1">
                            {testCase.output}
                          </pre>
                        </div>
                        {testCase.explanation && (
                          <div>
                            <p className="text-sm font-semibold text-gray-400">Explanation:</p>
                            <p className="text-gray-300 text-sm mt-1">{testCase.explanation}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="hints" className="space-y-4">
                  {hintsRevealed === 0 ? (
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardContent className="py-12 text-center">
                        <Lightbulb className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                        <p className="text-gray-400 mb-4">Stuck? Reveal hints to help you solve the problem!</p>
                        <Button onClick={handleRevealHint} variant="outline">
                          <Lightbulb className="w-4 h-4 mr-2" />
                          Reveal First Hint
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <>
                      {problem.hints.slice(0, hintsRevealed).map((hint, idx) => (
                        <Card key={idx} className="bg-yellow-950/20 border-yellow-800/30">
                          <CardHeader>
                            <CardTitle className="text-yellow-400 flex items-center gap-2">
                              <Lightbulb className="w-5 h-5" />
                              Hint {idx + 1}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="text-gray-300">{hint}</CardContent>
                        </Card>
                      ))}
                      {hintsRevealed < problem.hints.length && (
                        <Button onClick={handleRevealHint} variant="outline" className="w-full">
                          <Lightbulb className="w-4 h-4 mr-2" />
                          Reveal Next Hint ({hintsRevealed}/{problem.hints.length})
                        </Button>
                      )}
                    </>
                  )}
                </TabsContent>

                <TabsContent value="results" className="space-y-4">
                  {!testResults ? (
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardContent className="py-12 text-center">
                        <Code2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">Submit your code to see test results</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <>
                      <Card className={testResults.allPassed ? "bg-green-950/30 border-green-800/50" : "bg-red-950/30 border-red-800/50"}>
                        <CardHeader>
                          <CardTitle className={testResults.allPassed ? "text-green-400" : "text-red-400"}>
                            {testResults.allPassed ? "✅ All Tests Passed!" : "❌ Some Tests Failed"}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-300">
                            Passed: {testResults.passed} / {testResults.total}
                          </p>
                        </CardContent>
                      </Card>

                      {testResults.testResults.map((result: any, idx: number) => (
                        <Card
                          key={idx}
                          className={result.passed ? "bg-slate-800/50 border-slate-700" : "bg-red-950/20 border-red-800/30"}
                        >
                          <CardHeader>
                            <CardTitle className="text-white flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {result.passed ? (
                                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                                ) : (
                                  <span className="text-red-400 text-xl">✗</span>
                                )}
                                <span>Test Case {result.testCase}</span>
                              </div>
                              {result.executionTime && (
                                <span className="text-sm text-gray-400">⏱️ {result.executionTime}ms</span>
                              )}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3 text-sm">
                            {result.input && (
                              <div>
                                <p className="text-gray-400 font-semibold mb-1">📥 Input:</p>
                                <pre className="bg-slate-900 p-3 rounded text-gray-300 border border-slate-700 font-mono text-xs">
                                  {result.input}
                                </pre>
                              </div>
                            )}
                            <div>
                              <p className="text-gray-400 font-semibold mb-1">✅ Expected Output:</p>
                              <pre className="bg-slate-900 p-3 rounded text-green-300 border border-slate-700 font-mono text-xs">
                                {result.expected}
                              </pre>
                            </div>
                            <div>
                              <p className="text-gray-400 font-semibold mb-1">💻 Your Output:</p>
                              <pre className={`p-3 rounded border font-mono text-xs ${
                                result.passed 
                                  ? "bg-slate-900 text-gray-300 border-slate-700" 
                                  : "bg-red-900/30 text-red-300 border-red-800"
                              }`}>
                                {result.actual || result.error || "(No output)"}
                              </pre>
                            </div>
                            {result.error && (
                              <div className="bg-red-950/30 border border-red-800 rounded p-3">
                                <p className="text-red-400 font-semibold mb-1">⚠️ Error:</p>
                                <pre className="text-red-300 text-xs font-mono whitespace-pre-wrap">
                                  {result.error}
                                </pre>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </>
                  )}
                </TabsContent>
              </Tabs>
            </div>

            {/* Right Panel - Code Editor */}
            <div className="w-1/2 flex flex-col bg-slate-900">
              <div className="flex-1">
                <Editor
                  height="100%"
                  language={language}
                  value={code}
                  onChange={(value) => setCode(value || "")}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: "on",
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
