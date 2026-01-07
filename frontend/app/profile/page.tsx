'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/lib/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trophy, Flame, Target, Award, Edit } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/lib/hooks/use-toast';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [profileData, setProfileData] = useState<any>(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    bio: '',
    location: '',
    avatar: ''
  });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Fetch fresh profile data from API
  const fetchProfile = async () => {
    if (!user) return;
    
    try {
      const res = await api.get('/auth/me');
      setProfileData(res.data.user);
      setEditForm({
        name: res.data.user.name || '',
        bio: res.data.user.bio || '',
        location: res.data.user.location || '',
        avatar: res.data.user.avatar || ''
      });
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    setUpdating(true);
    try {
      const res = await api.put('/users/profile', editForm);
      setProfileData(res.data.user);
      setEditDialogOpen(false);
      toast({
        title: 'Success!',
        description: 'Profile updated successfully',
      });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  if (loading || fetchLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !profileData) return null;

  return (
    <div className="flex">
      <Sidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={profileData.avatar} />
                    <AvatarFallback className="text-2xl">{profileData.name?.[0] || 'U'}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-3xl">{profileData.name}</CardTitle>
                    <p className="text-muted-foreground">@{profileData.username}</p>
                    {profileData.bio && <p className="mt-2">{profileData.bio}</p>}
                    {profileData.location && (
                      <p className="text-sm text-muted-foreground mt-1">
                        📍 {typeof profileData.location === 'string' 
                          ? profileData.location 
                          : [profileData.location.district, profileData.location.state, profileData.location.country].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                </div>
                <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Profile</DialogTitle>
                      <DialogDescription>
                        Update your profile information
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                      <div>
                        <label className="text-sm font-medium">Name</label>
                        <Input
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Bio</label>
                        <Textarea
                          value={editForm.bio}
                          onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                          placeholder="Tell us about yourself"
                          rows={3}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Location</label>
                        <Input
                          value={editForm.location}
                          onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                          placeholder="City, Country"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Avatar URL</label>
                        <Input
                          value={editForm.avatar}
                          onChange={(e) => setEditForm({ ...editForm, avatar: e.target.value })}
                          placeholder="https://..."
                        />
                      </div>
                      <div className="flex gap-2 justify-end pt-4">
                        <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleUpdateProfile} disabled={updating}>
                          {updating ? 'Updating...' : 'Save Changes'}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="text-center p-4 border rounded-lg">
                  <Trophy className="h-6 w-6 mx-auto mb-2 text-yellow-500" />
                  <p className="text-2xl font-bold">{profileData.duelWins || 0}</p>
                  <p className="text-sm text-muted-foreground">Wins</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Target className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                  <p className="text-2xl font-bold">{profileData.duelLosses || 0}</p>
                  <p className="text-sm text-muted-foreground">Losses</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Flame className="h-6 w-6 mx-auto mb-2 text-orange-500" />
                  <p className="text-2xl font-bold">{profileData.learningStreak || 0}</p>
                  <p className="text-sm text-muted-foreground">Day Streak</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Award className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                  <p className="text-2xl font-bold">#{profileData.leaderboardRank || 'N/A'}</p>
                  <p className="text-sm text-muted-foreground">Rank</p>
                </div>
              </div>

              {profileData.badges && profileData.badges.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-3">Badges & Achievements</h3>
                  <div className="flex flex-wrap gap-2">
                    {profileData.badges.map((badge: string, idx: number) => (
                      <Badge key={idx} variant="secondary" className="text-sm">
                        🏆 {badge}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {profileData.interests && profileData.interests.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-3">Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {profileData.interests.map((interest: string, idx: number) => (
                      <Badge key={idx} variant="outline">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
