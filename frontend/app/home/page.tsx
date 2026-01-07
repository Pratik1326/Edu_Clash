'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/lib/context/AuthContext';
import { useProfile } from '@/lib/context/ProfileContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useToast } from '@/lib/hooks/use-toast';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import {
  Heart,
  MessageCircle,
  Play,
  Sword,
  Code,
  Flame,
  Plus,
  Image as ImageIcon,
  Send,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

/* ---------- TYPES ---------- */

interface Post {
  _id: string;
  type: 'video' | 'post' | 'thread' | 'poll';
  title: string;
  content?: string;
  videoUrl?: string;
  thumbnail?: string;
  author: {
    username: string;
    name: string;
    avatar?: string;
  };
  likes: string[];
  comments: any[];
  createdAt: string;
}

/* ---------- PAGE ---------- */

export default function HomePage() {
  const { user, loading } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const router = useRouter();
  const { toast } = useToast();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', videoUrl: '' });
  const [submitting, setSubmitting] = useState(false);
  const [commentText, setCommentText] = useState<{ [key: string]: string }>({});
  const [expandedPosts, setExpandedPosts] = useState<{ [key: string]: boolean }>({});
  const [commentSubmitting, setCommentSubmitting] = useState<{ [key: string]: boolean }>({});

  /* ---------- AUTH GUARD ---------- */
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  /* ---------- FETCH POSTS ---------- */
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await api.get('/posts');
        setPosts(res.data.posts);
      } catch (err) {
        console.error('Failed to fetch posts:', err);
      } finally {
        setLoadingPosts(false);
      }
    };

    if (user) fetchPosts();
  }, [user]);

  /* ---------- HANDLE START DUEL ---------- */
  const handleStartDuel = async () => {
    try {
      setLoadingPosts(true);
      // Check for existing pending/active duel
      const res = await api.get('/duels');
      const duels = res.data.duels;
      
      const liveDuel = duels.find(
        (d: any) => d.status === 'pending' || d.status === 'active'
      );

      if (liveDuel) {
        toast({
          title: "Existing Duel Found",
          description: "Redirecting to your active duel...",
        });
        router.push(`/duels/${liveDuel._id}`);
      } else {
        router.push('/duels');
      }
    } catch (err) {
      console.error('Failed to check duels:', err);
      toast({
        title: "Error",
        description: "Failed to check duels. Redirecting anyway...",
        variant: "destructive",
      });
      router.push('/duels');
    } finally {
      setLoadingPosts(false);
    }
  };

  /* ---------- CREATE POST ---------- */
  const handleCreatePost = async () => {
    if (!newPost.title.trim()) {
      toast({
        title: "Error",
        description: "Please enter a title for your post",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmitting(true);
      
      // Convert YouTube URL to embed format if provided
      let videoUrl = newPost.videoUrl.trim();
      let thumbnail = '';
      const postType = videoUrl ? 'video' : 'post';
      
      if (videoUrl) {
        // Extract video ID from YouTube URL
        const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const match = videoUrl.match(youtubeRegex);
        
        if (match && match[1]) {
          const videoId = match[1];
          videoUrl = `https://www.youtube.com/embed/${videoId}`;
          thumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
        } else {
          toast({
            title: "Invalid URL",
            description: "Please enter a valid YouTube URL",
            variant: "destructive",
          });
          setSubmitting(false);
          return;
        }
      }
      
      const res = await api.post('/posts', {
        type: postType,
        title: newPost.title,
        content: newPost.content,
        videoUrl: videoUrl || undefined,
        thumbnail: thumbnail || undefined,
      });

      // Add new post to the beginning of the list
      setPosts([res.data.post, ...posts]);
      
      // Reset form and close dialog
      setNewPost({ title: '', content: '', videoUrl: '' });
      setCreateDialogOpen(false);
      
      toast({
        title: "Success!",
        description: videoUrl ? "Your video has been shared" : "Your post has been created",
      });
    } catch (err) {
      console.error('Failed to create post:', err);
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- LIKE POST ---------- */
  const handleLike = async (postId: string) => {
    try {
      await api.post(`/posts/${postId}/like`);
      
      // Update local state
      setPosts(posts.map(post => {
        if (post._id === postId) {
          const isLiked = post.likes.includes(user?.id || '');
          return {
            ...post,
            likes: isLiked 
              ? post.likes.filter(id => id !== user?.id)
              : [...post.likes, user?.id || '']
          };
        }
        return post;
      }));
    } catch (err) {
      console.error('Failed to like post:', err);
    }
  };

  /* ---------- COMMENT ON POST ---------- */
  const handleComment = async (postId: string) => {
    const text = commentText[postId]?.trim();
    if (!text) return;

    setCommentSubmitting({ ...commentSubmitting, [postId]: true });
    try {
      const response = await api.post(`/posts/${postId}/comment`, { content: text });
      
      // Update posts with new comment
      setPosts(
        posts.map((p) =>
          p._id === postId
            ? { ...p, comments: [...p.comments, response.data.comment] }
            : p
        )
      );
      
      // Clear comment input
      setCommentText({ ...commentText, [postId]: '' });
      
      toast({
        title: 'Success',
        description: 'Comment posted!',
      });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || 'Failed to post comment',
        variant: 'destructive',
      });
    } finally {
      setCommentSubmitting({ ...commentSubmitting, [postId]: false });
    }
  };

  const toggleComments = (postId: string) => {
    setExpandedPosts({ ...expandedPosts, [postId]: !expandedPosts[postId] });
  };

  if (loading || loadingPosts || profileLoading) {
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
        <div className="max-w-5xl mx-auto space-y-10">

          {/* ================= PROGRESS DASHBOARD ================= */}
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h1 className="text-3xl font-bold">
                    Welcome back, {user?.name} 👋
                  </h1>
                  <p className="text-muted-foreground">
                    Keep your streak alive and climb the ranks
                  </p>
                </div>

                <Badge className="text-lg px-4 py-2">
                  {profile?.rank}
                </Badge>
              </div>

              {/* XP + LEVEL */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Level {profile?.level}</span>
                  <span>{profile?.xp} / 100 XP</span>
                </div>
                <Progress value={(profile?.xp || 0)} />
              </div>

              {/* STREAK */}
              <div className="flex items-center gap-2 text-orange-500 font-semibold">
                <Flame className="h-5 w-5" />
                {profile?.streak} day learning streak
              </div>
            </CardContent>
          </Card>

          {/* ================= QUICK ACTIONS ================= */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card 
              className="hover:shadow-lg transition cursor-pointer"
              onClick={handleStartDuel}
            >
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">Start a Duel</h3>
                  <p className="text-muted-foreground">
                    Challenge others and earn XP
                  </p>
                </div>
                <Sword className="h-8 w-8 text-primary" />
              </CardContent>
            </Card>

            <Card 
              className="hover:shadow-lg transition cursor-pointer"
              onClick={() => router.push('/practice')}
            >
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">Practice Arena</h3>
                  <p className="text-muted-foreground">
                    Improve skills, no pressure
                  </p>
                </div>
                <Code className="h-8 w-8 text-primary" />
              </CardContent>
            </Card>
          </div>

          {/* ================= FEED ================= */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Community Feed</h2>
              
              <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Post
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create a New Post</DialogTitle>
                    <DialogDescription>
                      Share your thoughts, questions, or achievements with the community
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4 py-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Title</label>
                      <Input
                        placeholder="What's on your mind?"
                        value={newPost.title}
                        onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                        maxLength={200}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {newPost.title.length}/200 characters
                      </p>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">YouTube Video URL (Optional)</label>
                      <Input
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={newPost.videoUrl}
                        onChange={(e) => setNewPost({ ...newPost, videoUrl: e.target.value })}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Paste a YouTube link to share a video with the community
                      </p>
                      
                      {/* Video Preview */}
                      {newPost.videoUrl && (() => {
                        const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
                        const match = newPost.videoUrl.match(youtubeRegex);
                        if (match && match[1]) {
                          return (
                            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                              <p className="text-sm text-green-700 font-medium">✓ Valid YouTube URL detected</p>
                              <p className="text-xs text-green-600 mt-1">Video will be embedded in your post</p>
                            </div>
                          );
                        } else if (newPost.videoUrl.trim()) {
                          return (
                            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                              <p className="text-sm text-amber-700 font-medium">⚠ Invalid YouTube URL</p>
                              <p className="text-xs text-amber-600 mt-1">Please enter a valid YouTube link</p>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Description (Optional)</label>
                      <Textarea
                        placeholder="Add more details..."
                        value={newPost.content}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewPost({ ...newPost, content: e.target.value })}
                        rows={6}
                        maxLength={2000}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {newPost.content.length}/2000 characters
                      </p>
                    </div>
                    
                    <div className="flex gap-2 pt-4 justify-end">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setCreateDialogOpen(false);
                          setNewPost({ title: '', content: '', videoUrl: '' });
                        }}
                        disabled={submitting}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleCreatePost} disabled={submitting}>
                        {submitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                            Posting...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Post
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {posts.map((post) => (
              <Card key={post._id}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={post.author.avatar} />
                      <AvatarFallback>
                        {post.author.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-semibold">{post.author.name}</p>
                      <p className="text-sm text-muted-foreground">
                        @{post.author.username}
                      </p>
                    </div>
                    {post.type === 'video' && (
                      <Badge variant="secondary" className="bg-red-50 text-red-700 border-red-200">
                        <Play className="h-3 w-3 mr-1" />
                        Video
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent>
                  <CardTitle className="mb-2">{post.title}</CardTitle>

                  {post.type === 'video' && post.videoUrl && (
                    <div className="relative aspect-video bg-black rounded-lg mb-4 overflow-hidden">
                      <iframe
                        src={post.videoUrl}
                        title={post.title}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                  {post.content && (
                    <p className="text-muted-foreground mb-4">
                      {post.content}
                    </p>
                  )}

                  <div className="flex items-center gap-4 pb-3 border-b">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleLike(post._id)}
                      className={post.likes.includes(user?.id || '') ? 'text-red-500' : ''}
                    >
                      <Heart 
                        className={`h-4 w-4 mr-2 ${post.likes.includes(user?.id || '') ? 'fill-current' : ''}`}
                      />
                      {post.likes.length}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleComments(post._id)}
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      {post.comments.length}
                    </Button>
                  </div>

                  {/* Comment Section */}
                  {expandedPosts[post._id] && (
                    <div className="mt-4 space-y-4">
                      {/* Comment Input */}
                      <div className="flex gap-2">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback>{user?.name?.[0] || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 flex gap-2">
                          <Input
                            placeholder="Write a comment..."
                            value={commentText[post._id] || ''}
                            onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleComment(post._id);
                              }
                            }}
                            disabled={commentSubmitting[post._id]}
                          />
                          <Button
                            size="sm"
                            onClick={() => handleComment(post._id)}
                            disabled={!commentText[post._id]?.trim() || commentSubmitting[post._id]}
                          >
                            {commentSubmitting[post._id] ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                            ) : (
                              <Send className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>

                      {/* Comments List */}
                      <div className="space-y-3">
                        {post.comments.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            No comments yet. Be the first to comment!
                          </p>
                        ) : (
                          post.comments.map((comment: any, idx: number) => (
                            <div key={idx} className="flex gap-2">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback>{comment.author?.name?.[0] || 'U'}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1 bg-muted rounded-lg p-3">
                                <p className="font-semibold text-sm">{comment.author?.name || 'Anonymous'}</p>
                                <p className="text-sm mt-1">{comment.content}</p>
                                <p className="text-xs text-muted-foreground mt-2">
                                  {new Date(comment.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {posts.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">
                    No posts yet. Be the first to share!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
