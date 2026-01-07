"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/context/AuthContext";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import api from "@/lib/api";
import { CheckCircle2, Circle, Code, Trophy, Filter } from "lucide-react";

interface PracticeProblem {
  _id: string;
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  category: string;
  tags: string[];
  solved: boolean;
}

export default function PracticePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [problems, setProblems] = useState<PracticeProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      loadProblems();
    }
  }, [filter, categoryFilter, user]);

  const loadProblems = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filter !== "all") params.difficulty = filter;
      if (categoryFilter !== "all") params.category = categoryFilter;

      const res = await api.get("/practice", { params });
      console.log("Practice problems response:", res.data);
      
      // Handle both array and object response formats
      const problemsData = Array.isArray(res.data) ? res.data : (res.data.problems || []);
      setProblems(problemsData);
    } catch (error) {
      console.error("Failed to load problems:", error);
      setProblems([]);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-blue-500 text-white border-0";
      case "medium":
        return "bg-amber-500 text-white border-0";
      case "hard":
        return "bg-red-500 text-white border-0";
      default:
        return "bg-gray-500 text-white border-0";
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const stats = {
    total: problems.length,
    solved: problems.filter((p) => p.solved).length,
    easy: problems.filter((p) => p.difficulty === "easy").length,
    medium: problems.filter((p) => p.difficulty === "medium").length,
    hard: problems.filter((p) => p.difficulty === "hard").length,
  };

  const categories = ["all", ...Array.from(new Set(problems.map((p) => p.category)))];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Code className="w-8 h-8 text-purple-600" />
              <h1 className="text-4xl font-bold text-gray-900">Practice Arena</h1>
            </div>
            <p className="text-gray-600">
              Sharpen your coding skills with curated problems. Earn 10 XP for each problem solved!
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-5 gap-4 mb-8">
            <Card className="bg-white border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-600 font-medium">Total Problems</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-green-700 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Solved
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-900">{stats.solved}</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-blue-700 font-medium">Easy</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-900">{stats.easy}</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-amber-700 font-medium">Medium</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-900">{stats.medium}</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-50 to-rose-50 border-red-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-red-700 font-medium">Hard</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-900">{stats.hard}</div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="bg-white border-gray-200 shadow-sm mb-6">
            <CardHeader>
              <CardTitle className="text-gray-900">Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div>
                  <label className="text-sm text-gray-700 mb-2 block font-medium">Difficulty</label>
                  <div className="flex gap-2">
                    <Button
                      variant={filter === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilter("all")}
                      className={filter === "all" ? "bg-purple-600 hover:bg-purple-700" : ""}
                    >
                      All
                    </Button>
                    <Button
                      variant={filter === "easy" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilter("easy")}
                      className={filter === "easy" ? "bg-blue-500 hover:bg-blue-600" : ""}
                    >
                      Easy
                    </Button>
                    <Button
                      variant={filter === "medium" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilter("medium")}
                      className={filter === "medium" ? "bg-amber-500 hover:bg-amber-600" : ""}
                    >
                      Medium
                    </Button>
                    <Button
                      variant={filter === "hard" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilter("hard")}
                      className={filter === "hard" ? "bg-red-500 hover:bg-red-600" : ""}
                    >
                      Hard
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-gray-700 text-sm mb-2 block font-medium">Category</label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-4 py-2 rounded-md bg-white border border-gray-300 text-gray-900 text-sm hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === "all" ? "All Categories" : cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Problems List */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
              <p className="text-gray-600 mt-4">Loading problems...</p>
            </div>
          ) : problems.length === 0 ? (
            <Card className="bg-white border-gray-200 shadow-sm">
              <CardContent className="py-12 text-center">
                <Circle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-700 text-lg">No problems found</p>
                <p className="text-gray-500 text-sm mt-2">Try adjusting your filters</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {problems.map((problem) => (
                <Card
                  key={problem._id}
                  className="bg-gradient-to-r from-white to-gray-50 border-gray-200 hover:border-purple-400 transition-all hover:shadow-md"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {problem.solved ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-400" />
                          )}
                          <CardTitle className="text-xl text-gray-900">{problem.title}</CardTitle>
                        </div>
                        <CardDescription className="text-gray-600 line-clamp-2">
                          {problem.description}
                        </CardDescription>
                      </div>
                      <Link href={`/practice/${problem._id}`}>
                        <Button className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-md">
                          {problem.solved ? "Solve Again" : "Solve"}
                        </Button>
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={getDifficultyColor(problem.difficulty)}>
                        {problem.difficulty.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-indigo-600 border-indigo-300 bg-indigo-50">
                        {problem.category}
                      </Badge>
                      {problem.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-gray-600 border-gray-300">
                          {tag}
                        </Badge>
                      ))}
                      {problem.solved && (
                        <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 ml-auto shadow-sm">
                          <Trophy className="w-3 h-3 mr-1" />
                          +10 XP
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}


