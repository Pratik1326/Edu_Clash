'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Sword,
  Trophy,
  User,
  Briefcase,
  Code,
  Lock,
  Flame,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/context/AuthContext';
import { useProfile } from '@/lib/context/ProfileContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/home', icon: Home, label: 'Home' },
  { href: '/duels', icon: Sword, label: 'Duels' },
  { href: '/practice', icon: Code, label: 'Practice Arena' },
  { href: '/leaderboard', icon: Trophy, label: 'Leaderboards' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { profile, loading } = useProfile();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r bg-card flex flex-col p-6">
      {/* ---------- BRAND ---------- */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-primary">EduClash</h1>
        <p className="text-sm text-muted-foreground">
          Skills → Opportunities
        </p>
      </div>

      {/* ---------- XP + RANK ---------- */}
      {!loading && profile && (
        <div className="mb-6 rounded-lg border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="secondary">{profile.rank}</Badge>
            <span className="text-xs text-muted-foreground">
              Lv {profile.level}
            </span>
          </div>

          {/* XP BAR */}
          <div>
            <div className="h-2 w-full rounded bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{
                  width: `${(profile.xp / 100) * 100}%`,
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {profile.xp} / 100 XP
            </p>
          </div>

          {/* STREAK */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Flame className="h-4 w-4 text-orange-500" />
            {profile.streak} day streak
          </div>
        </div>
      )}

      {/* ---------- NAV ---------- */}
      <nav className="space-y-2 flex-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}

        {/* ---------- OPPORTUNITIES ---------- */}
        <div className="pt-4 border-t">
          <Link
            href="/opportunities"
            className={cn(
              'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors',
              pathname === '/opportunities'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              !user?.opportunitiesUnlocked &&
                'opacity-50 cursor-not-allowed'
            )}
          >
            {!user?.opportunitiesUnlocked ? (
              <>
                <Lock className="h-5 w-5" />
                Opportunities
              </>
            ) : (
              <>
                <Briefcase className="h-5 w-5" />
                Opportunities
              </>
            )}
          </Link>

          {!user?.opportunitiesUnlocked && (
            <p className="text-xs text-muted-foreground mt-2 px-4">
              Win {5 - (user?.duelWins || 0)} more duels to unlock
            </p>
          )}
        </div>
      </nav>

      {/* ---------- USER INFO & LOGOUT ---------- */}
      <div className="mt-4 pt-4 border-t space-y-2">
        {user && (
          <div className="text-sm text-muted-foreground px-2 py-1">
            @{user.username}
          </div>
        )}
        <Button 
          variant="outline" 
          className="w-full justify-start gap-3"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
