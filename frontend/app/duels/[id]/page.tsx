'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/lib/context/AuthContext';
import { useSocket } from '@/lib/context/SocketContext';
import { useProfile } from '@/lib/context/ProfileContext';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useToast } from '@/lib/hooks/use-toast';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

export default function DuelDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { socket, connected } = useSocket();
  const { refreshProfile } = useProfile();
  const { toast } = useToast();

  const [duel, setDuel] = useState<any>(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<'java' | 'cpp' | 'python'>('python');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const duelId = params.id as string;

  /* ---------- DEFAULT CODE ---------- */
  const defaultCodes = {
    python: `def solve():
    # Write your solution here
    pass

if __name__ == "__main__":
    solve()`,
    java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Write your solution here
    }
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    // Write your solution here
    return 0;
}`,
  };

  /* ---------- AUTH GUARD ---------- */
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  /* ---------- FETCH DUEL ---------- */
  const fetchDuel = async () => {
    try {
      const res = await api.get(`/duels/${duelId}`);
      setDuel(res.data.duel);
    } catch (err) {
      console.error('Failed to fetch duel:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && duelId) fetchDuel();
  }, [user, duelId]);

  /* ---------- SOCKET JOIN + LISTEN ---------- */
  useEffect(() => {
    if (!socket || !connected || !duelId) return;

    socket.emit('join-duel', duelId);

    socket.on('duel:started', (updatedDuel) => {
      if (updatedDuel._id === duelId) {
        setDuel(updatedDuel);
      }
    });

    socket.on('duel:submission', (data) => {
      if (data.duelId === duelId) {
        fetchDuel();
      }
    });

    socket.on('duel:completed', (data) => {
      if (data.duelId === duelId) {
        fetchDuel();
        // Refresh profile to show updated XP, level, and streak
        refreshProfile();
        
        // Show victory/defeat toast
        // Backend sends MongoDB ObjectId as string, compare with user.id
        const isWinner = data.winner?.toString() === user?.id;
        toast({
          title: isWinner ? "🎉 Victory!" : "💪 Good Try!",
          description: isWinner 
            ? "+50 XP earned! Check your profile for achievements!" 
            : "+20 XP earned! Keep practicing to improve!",
          duration: 5000,
        });
      }
    });

    return () => {
      socket.emit('leave-duel', duelId);
      socket.off('duel:started');
      socket.off('duel:submission');
      socket.off('duel:completed');
    };
  }, [socket, connected, duelId]);

  /* ---------- DEFAULT CODE INIT ---------- */
  useEffect(() => {
    if (!code) setCode(defaultCodes[language]);
  }, [language]);

  /* ---------- SUBMIT ---------- */
  const handleSubmit = async () => {
    if (!code.trim()) {
      toast({
        title: "No Code",
        description: "Please write some code first",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/duels/${duelId}/submit`, { code, language });
      toast({
        title: "Success!",
        description: "Code submitted successfully!",
      });
      fetchDuel();
    } catch (err: any) {
      const message = err.response?.data?.message || 'Submission failed';
      toast({
        title: "Submission Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- ACCEPT DUEL ---------- */
  const handleAccept = async () => {
    try {
      await api.post(`/duels/${duelId}/accept`);
      toast({
        title: "Duel Accepted!",
        description: "Start coding now. Good luck!",
      });
      fetchDuel();
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to accept duel';
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    }
  };

  /* ---------- CANCEL DUEL ---------- */
  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this challenge?')) return;
    
    try {
      await api.post(`/duels/${duelId}/cancel`);
      toast({
        title: "Challenge Cancelled",
        description: "You've cancelled the challenge",
      });
      router.push('/duels');
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to cancel';
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    }
  };

  /* ---------- DECLINE DUEL ---------- */
  const handleDecline = async () => {
    if (!confirm('Decline this challenge?')) return;
    
    try {
      await api.post(`/duels/${duelId}/decline`);
      toast({
        title: "Challenge Declined",
        description: "You've declined the challenge",
      });
      router.push('/duels');
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to decline';
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    }
  };

  /* ---------- LOADING ---------- */
  if (loading || authLoading || !duel) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />

      <main className="ml-64 flex-1 p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{duel.problem.title}</h1>
            <p className="text-muted-foreground mt-2">
              Difficulty: <b>{duel.problem.difficulty}</b> • Status:{' '}
              <b className={
                duel.status === 'pending' ? 'text-yellow-600' :
                duel.status === 'active' ? 'text-green-600' :
                duel.status === 'completed' ? 'text-blue-600' :
                'text-gray-600'
              }>
                {duel.status.toUpperCase()}
              </b>
            </p>
          </div>

          {/* ========== STATE-BASED MESSAGES ========== */}
          {duel.status === 'pending' && (
            <Card className="bg-yellow-500/10 border-yellow-500/20">
              <CardContent className="p-4">
                {duel.opponent._id === user?.id ? (
                  <div className="flex justify-between items-center">
                    <p className="font-semibold">
                      {duel.challenger.username} has challenged you!
                    </p>
                    <div className="flex gap-2">
                      <Button onClick={handleAccept}>Accept Challenge</Button>
                      <Button variant="outline" onClick={handleDecline}>Decline</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center">
                    <p className="font-semibold">
                      Waiting for {duel.opponent.username} to accept...
                    </p>
                    <Button variant="outline" onClick={handleCancel}>Cancel Challenge</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {duel.status === 'active' && (
            <Card className="bg-green-500/10 border-green-500/20">
              <CardContent className="p-4">
                <p className="font-semibold text-green-700">
                  Duel is live! Code your best solution.
                </p>
              </CardContent>
            </Card>
          )}

          {duel.status === 'completed' && (
            <Card className="bg-blue-500/10 border-blue-500/20">
              <CardContent className="p-4">
                <p className="font-semibold text-blue-700">
                  Duel completed! Winner: {
                    duel.winner?.toString() === user?.id ? 'You 🎉' : 
                    duel.winner?.toString() === duel.challenger?._id?.toString() ? duel.challenger.username : 
                    duel.opponent.username
                  }
                </p>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Problem</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="whitespace-pre-wrap">{duel.problem.description}</p>

                <div>
                  <h3 className="font-semibold">Constraints</h3>
                  <p>{duel.problem.constraints}</p>
                </div>

                <div>
                  <h3 className="font-semibold">Sample Test Cases</h3>
                  <div className="space-y-2">
                    {duel.problem.sampleTestCases.map((tc: any, idx: number) => (
                      <div
                        key={`${idx}-${tc.input}`}
                        className="p-3 bg-muted rounded-lg"
                      >
                        <pre className="text-sm">Input: {tc.input}</pre>
                        <pre className="text-sm">Output: {tc.output}</pre>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex justify-between items-center">
                <CardTitle>Code Editor</CardTitle>

                <div className="flex gap-2">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as any)}
                    className="border px-2 py-1 rounded"
                    disabled={duel.status !== 'active'}
                  >
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                  </select>

                  <Button
                    onClick={handleSubmit}
                    disabled={submitting || duel.status !== 'active'}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {duel.status === 'pending'
                      ? 'Waiting...'
                      : duel.status === 'completed'
                      ? 'Completed'
                      : submitting
                      ? 'Submitting...'
                      : 'Submit Solution'}
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
                <MonacoEditor
                  height="500px"
                  language={language}
                  value={code}
                  onChange={(v) => setCode(v || '')}
                  theme="vs-dark"
                  options={{ 
                    minimap: { enabled: false },
                    readOnly: duel.status !== 'active'
                  }}
                />

                {duel.status === 'completed' && duel.submissions.length > 0 && (
                  <div className="mt-4 p-4 bg-primary/10 rounded space-y-2">
                    <h3 className="font-semibold text-lg">Results</h3>

                    {duel.submissions.map((s: any, i: number) => {
                      const isCurrentUser = s.userId === user?.id;
                      const username = isCurrentUser ? 'You' : 
                        (s.userId === duel.challenger._id ? duel.challenger.username : duel.opponent.username);
                      
                      return (
                        <div key={`${s.userId}-${i}`} className="p-3 bg-background rounded">
                          <p className="font-semibold">{username}</p>
                          <p>Test Cases: {s.testCasesPassed}/{s.totalTestCases}</p>
                          <p>Execution Time: {s.executionTime}ms</p>
                        </div>
                      );
                    })}

                    <Button 
                      className="mt-4 w-full" 
                      onClick={() => router.push('/duels')}
                    >
                      Back to Duels
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
