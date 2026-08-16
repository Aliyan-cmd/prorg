import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { LogOut, Bell, Search, User, KeyRound, ChevronDown } from 'lucide-react';
import { USER_ROLE_LABELS } from '@prorg/shared';

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fullName = user ? `${user.firstName} ${user.lastName}` : '';
  const initials = user
    ? `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase()
    : '?';
  const roleLabel = user ? (USER_ROLE_LABELS[user.role] ?? user.role) : '';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Search Bar */}
      <div className="flex items-center gap-4 w-96">
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            id="header-search"
            type="search"
            placeholder="Search projects, tasks, materials…"
            className="w-full pl-9 bg-muted/40 text-sm"
          />
        </div>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <Button
          id="header-notifications"
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500" />
        </Button>

        {/* User dropdown */}
        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                id="header-user-menu"
                className="flex items-center gap-2.5 rounded-xl border bg-muted/30 px-3 py-1.5 hover:bg-muted transition-colors outline-none focus:ring-2 focus:ring-ring"
              >
                {/* Avatar initials */}
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 text-white text-xs font-bold shrink-0">
                  {initials}
                </div>
                {/* Name + role */}
                <div className="hidden text-left md:block">
                  <div className="text-sm font-semibold leading-none">{fullName}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{roleLabel}</div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden md:block" />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              {/* User info header */}
              <DropdownMenuLabel>
                <div className="font-semibold text-foreground">{fullName}</div>
                <div className="text-xs text-muted-foreground font-normal mt-0.5">{user.email}</div>
                <Badge
                  variant="secondary"
                  className="mt-1.5 text-[10px] bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300"
                >
                  {roleLabel}
                </Badge>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                id="header-profile-link"
                onClick={() => navigate('/profile')}
              >
                <User className="h-4 w-4 text-muted-foreground" />
                My Profile
              </DropdownMenuItem>

              <DropdownMenuItem
                id="header-change-password-link"
                onClick={() => navigate('/profile#password')}
              >
                <KeyRound className="h-4 w-4 text-muted-foreground" />
                Change Password
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                id="header-logout"
                onClick={handleLogout}
                className="text-destructive focus:text-destructive focus:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
