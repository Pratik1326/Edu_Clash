'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/lib/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Globe, MapPin } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export default function LeaderboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [globalLeaderboard, setGlobalLeaderboard] = useState<any[]>([]);
  const [regionalLeaderboard, setRegionalLeaderboard] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchLeaderboards = async () => {
      try {
        const [globalRes, regionalRes] = await Promise.all([
          api.get('/leaderboard/global?category=duels'),
          api.get('/leaderboard/regional?category=duels'),
        ]);
        setGlobalLeaderboard(globalRes.data.leaderboard);
        setRegionalLeaderboard(regionalRes.data.leaderboard);
      } catch (error) {
        console.error('Failed to fetch leaderboards:', error);
      } finally {
        setLoadingData(false);
      }
    };

    if (user) {
      fetchLeaderboards();
    }
  }, [user]);

  if (loading || loadingData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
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
              <Trophy className="h-8 w-8" />
              Leaderboards
            </h1>
            <p className="text-muted-foreground mt-2">See where you rank globally and regionally</p>
          </div>

          <Tabs defaultValue="global" className="space-y-4">
            <TabsList>
              <TabsTrigger value="global" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Global
              </TabsTrigger>
              <TabsTrigger value="regional" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Regional
              </TabsTrigger>
            </TabsList>

            <TabsContent value="global">
              <Card>
                <CardHeader>
                  <CardTitle>Global Leaderboard - Duels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {globalLeaderboard.map((entry, idx) => (
                      <div
                        key={entry.username}
                        className={`flex items-center justify-between p-4 border rounded-lg ${
                          entry.username === user?.username ? 'bg-primary/10 border-primary' : ''
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="text-2xl font-bold w-8 text-center">
                            {idx < 3 ? ['🥇', '🥈', '🥉'][idx] : idx + 1}
                          </div>
                          <Avatar>
                            <AvatarImage src={entry.avatar} />
                            <AvatarFallback>{entry.name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{entry.name}</p>
                            <p className="text-sm text-muted-foreground">@{entry.username}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-bold text-lg">{entry.score}</p>
                            <p className="text-xs text-muted-foreground">Wins</p>
                          </div>
                          {entry.badges && entry.badges.length > 0 && (
                            <div className="flex gap-1">
                              {entry.badges.slice(0, 3).map((badge: string, i: number) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {badge}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="regional">
              <Card>
                <CardHeader>
                  <CardTitle>Regional Leaderboard - Duels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {regionalLeaderboard.map((entry, idx) => (
                      <div
                        key={entry.username}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="text-2xl font-bold w-8 text-center">{idx + 1}</div>
                          <Avatar>
                            <AvatarImage src={entry.avatar} />
                            <AvatarFallback>{entry.name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{entry.name}</p>
                            <p className="text-sm text-muted-foreground">@{entry.username}</p>
                            {entry.location && (
                              <p className="text-xs text-muted-foreground">
                                {entry.location.country}
                                {entry.location.state && `, ${entry.location.state}`}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">{entry.score}</p>
                          <p className="text-xs text-muted-foreground">Wins</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}

