'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/lib/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Lock } from 'lucide-react';

export default function OpportunitiesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        const response = await api.get('/opportunities');
        setOpportunities(response.data.opportunities || []);
      } catch (error) {
        console.error('Failed to fetch opportunities:', error);
      } finally {
        setLoadingData(false);
      }
    };

    if (user) {
      fetchOpportunities();
    }
  }, [user]);

  if (loading || loadingData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user?.opportunitiesUnlocked) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="ml-64 flex-1 p-8">
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-6 w-6" />
                  Opportunities Locked
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Win 5 duels to unlock access to internships and job opportunities!
                </p>
                <p className="text-sm">
                  Current wins: <span className="font-bold">{user?.duelWins || 0}/5</span>
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="ml-64 flex-1 p-8 bg-gray-50">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Briefcase className="h-8 w-8 text-purple-600" />
              Opportunities
            </h1>
            <p className="text-muted-foreground mt-2">
              Exclusive internships and job opportunities for top performers
            </p>
          </div>

          <div className="grid gap-4">
            {opportunities.map((opp) => (
              <Card key={opp._id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{opp.title}</CardTitle>
                      <p className="text-muted-foreground mt-1 font-medium">{opp.company}</p>
                    </div>
                    <Badge variant="secondary" className="text-sm capitalize">
                      {opp.type}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-muted-foreground">{opp.description}</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      ✓ {opp.requirements?.minDuelsWon || 0} wins required
                    </Badge>
                    {opp.location && (
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        📍 {opp.location}
                      </Badge>
                    )}
                    {opp.stipend && (
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                        💰 {opp.stipend}
                      </Badge>
                    )}
                  </div>
                  <div className="mt-4">
                    <a
                      href={opp.applyLink || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-purple-600 text-white hover:bg-purple-700 h-10 px-4 py-2 transition-colors"
                    >
                      Apply Now
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
            {opportunities.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Briefcase className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No opportunities available at the moment.</p>
                  <p className="text-sm text-muted-foreground mt-2">Check back soon for new opportunities!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

