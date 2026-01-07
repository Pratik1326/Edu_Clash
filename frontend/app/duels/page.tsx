'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/lib/context/AuthContext';
import { useSocket } from '@/lib/context/SocketContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sword, Users } from 'lucide-react';
import { useToast } from '@/lib/hooks/use-toast';

export default function DuelsPage() {
  const { user, loading } = useAuth();
  const { socket, connected } = useSocket();
  const router = useRouter();
  const { toast } = useToast();

  const [duels, setDuels] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  /* ---------- AUTH GUARD ---------- */
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  /* ---------- FETCH DATA ---------- */
  const fetchData = async () => {
    try {
      const [duelsRes, usersRes] = await Promise.all([
        api.get('/duels'),
        api.get('/users/challenge'),
      ]);
      setDuels(duelsRes.data.duels);
      setUsers(usersRes.data.users);
    } catch (err) {
      console.error('Failed to fetch duels:', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  /* ---------- SOCKET LIVE UPDATES ---------- */
  useEffect(() => {
    if (!socket || !connected || !user?.id) return;

    // join personal room
    socket.emit('join-user', user.id);

    const refresh = () => fetchData();

    socket.on('duel:challenged', refresh);
    socket.on('duel:started', refresh);
    socket.on('duel:completed', refresh);
    socket.on('duel:cancelled', refresh);
    socket.on('duel:declined', refresh);

    return () => {
      socket.off('duel:challenged', refresh);
      socket.off('duel:started', refresh);
      socket.off('duel:completed', refresh);
      socket.off('duel:cancelled', refresh);
      socket.off('duel:declined', refresh);
    };
  }, [socket, connected, user]);

  /* ---------- CHALLENGE ---------- */
  const handleChallenge = async (opponentId: string, difficulty = 'medium') => {
    try {
      const res = await api.post('/duels/challenge', { opponentId, difficulty });
      toast({
        title: "Challenge Sent!",
        description: "Waiting for opponent to accept...",
      });
      fetchData();
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to send challenge';
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
      
      // If user has existing duel, redirect to it
      if (err.response?.data?.duelId) {
        router.push(`/duels/${err.response.data.duelId}`);
      }
    }
  };

  /* ---------- LOADING ---------- */
  if (loading || loadingData) {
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
        <div className="max-w-6xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Sword className="h-8 w-8" />
              Duels
            </h1>
            <p className="text-muted-foreground mt-2">
              Live challenges • real-time updates
            </p>
          </div>

          <Tabs defaultValue="my-duels">
            <TabsList>
              <TabsTrigger value="my-duels">My Duels</TabsTrigger>
              <TabsTrigger value="challenge">Challenge Users</TabsTrigger>
            </TabsList>

            {/* ---------- MY DUELS ---------- */}
            <TabsContent value="my-duels" className="space-y-4">
              {duels.map((duel) => {
                const isChallenger = duel.challenger._id === user?.id;
                const isOpponent = duel.opponent._id === user?.id;
                
                let buttonText = '';
                let buttonAction = () => router.push(`/duels/${duel._id}`);
                let showButton = true;

                if (duel.status === 'pending') {
                  if (isOpponent) {
                    buttonText = 'Accept Challenge';
                  } else if (isChallenger) {
                    buttonText = 'Resume';
                  }
                } else if (duel.status === 'active') {
                  buttonText = 'Continue Coding';
                } else if (duel.status === 'completed') {
                  buttonText = 'View Result';
                } else {
                  showButton = false;
                }

                return (
                  <Card key={duel._id}>
                    <CardHeader>
                      <CardTitle className="flex justify-between items-center">
                        <span>
                          {duel.challenger.username} vs {duel.opponent.username}
                        </span>
                        <span className={`text-sm font-normal px-3 py-1 rounded ${
                          duel.status === 'pending' ? 'bg-yellow-500/20 text-yellow-600' :
                          duel.status === 'active' ? 'bg-green-500/20 text-green-600' :
                          duel.status === 'completed' ? 'bg-blue-500/20 text-blue-600' :
                          'bg-gray-500/20 text-gray-600'
                        }`}>
                          {duel.status}
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="font-semibold">{duel.problem.title}</p>
                      <p className="text-sm text-muted-foreground mb-4">
                        Difficulty: {duel.problem.difficulty}
                      </p>

                      {showButton && (
                        <Button onClick={buttonAction}>
                          {buttonText}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}

              {duels.length === 0 && (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">
                      No duels yet. Challenge someone!
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* ---------- CHALLENGE USERS ---------- */}
            <TabsContent value="challenge">
              <Card>
                <CardHeader>
                  <CardTitle className="flex gap-2">
                    <Users className="h-5 w-5" />
                    Players
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {users.map((opponent) => (
                    <div
                      key={opponent.id}
                      className="flex justify-between p-3 border rounded"
                    >
                      <div>
                        <p className="font-semibold">{opponent.name}</p>
                        <p className="text-sm text-muted-foreground">
                          @{opponent.username} • {opponent.duelWins} wins
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleChallenge(opponent.id, 'easy')
                          }
                        >
                          Easy
                        </Button>
                        <Button
                          size="sm"
                          onClick={() =>
                            handleChallenge(opponent.id, 'medium')
                          }
                        >
                          Medium
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            handleChallenge(opponent.id, 'hard')
                          }
                        >
                          Hard
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
