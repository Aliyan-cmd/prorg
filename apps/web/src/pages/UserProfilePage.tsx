import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import {
  User,
  Mail,
  Phone,
  Lock,
  Shield,
  CheckCircle,
  AlertCircle,
  Save,
} from 'lucide-react';
import { USER_ROLE_LABELS } from '@prorg/shared';

// ── Schemas ───────────────────────────────────────────────────────────────────

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  phone: z.string().optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

// ── Toast helper ──────────────────────────────────────────────────────────────

type Toast = { type: 'success' | 'error'; message: string };

function ToastBanner({ toast }: { toast: Toast | null }) {
  if (!toast) return null;
  const isSuccess = toast.type === 'success';
  return (
    <div
      className={`flex items-center gap-3 rounded-lg border p-4 ${
        isSuccess
          ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200'
          : 'border-destructive/30 bg-destructive/10 text-destructive'
      }`}
    >
      {isSuccess ? (
        <CheckCircle className="h-4 w-4 shrink-0" />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0" />
      )}
      <p className="text-sm">{toast.message}</p>
    </div>
  );
}

// ── Avatar initials ───────────────────────────────────────────────────────────

function AvatarInitials({ name }: { name: string }) {
  const parts = name.trim().split(' ');
  const initials = parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`
    : name.slice(0, 2);
  return (
    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-white text-2xl font-bold shadow-lg">
      {initials.toUpperCase()}
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

export function UserProfilePage() {
  const { user, updateProfile, changePassword } = useAuth();
  const [profileToast, setProfileToast] = useState<Toast | null>(null);
  const [passwordToast, setPasswordToast] = useState<Toast | null>(null);

  const fullName = user ? `${user.firstName} ${user.lastName}` : '';
  const roleLabel = user ? (USER_ROLE_LABELS[user.role] ?? user.role) : '';

  // ── Profile form ──────────────────────────────────────────────────────────
  const {
    register: profileRegister,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: profileSubmitting, isDirty: profileDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      phone: user?.phone ?? '',
    },
  });

  const onProfileSubmit = async (data: ProfileFormValues) => {
    setProfileToast(null);
    try {
      await updateProfile(data);
      setProfileToast({ type: 'success', message: 'Profile updated successfully.' });
    } catch (err: any) {
      setProfileToast({
        type: 'error',
        message: err?.response?.data?.error || 'Failed to update profile.',
      });
    }
  };

  // ── Password form ─────────────────────────────────────────────────────────
  const {
    register: pwRegister,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: pwErrors, isSubmitting: pwSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  const onPasswordSubmit = async (data: PasswordFormValues) => {
    setPasswordToast(null);
    try {
      await changePassword(data);
      resetPassword();
      setPasswordToast({ type: 'success', message: 'Password changed successfully.' });
    } catch (err: any) {
      setPasswordToast({
        type: 'error',
        message: err?.response?.data?.error || 'Failed to change password. Check your current password.',
      });
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your personal information and security.</p>
      </div>

      {/* Identity card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            <AvatarInitials name={fullName || 'U'} />
            <div className="space-y-1">
              <h2 className="text-xl font-bold">{fullName}</h2>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>{user?.email}</span>
              </div>
              {user?.phone && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{user.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 pt-1">
                <Shield className="h-4 w-4 text-orange-500" />
                <Badge
                  variant="secondary"
                  className="text-xs bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300"
                >
                  {roleLabel}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile info edit */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-orange-500" />
            <CardTitle>Personal Information</CardTitle>
          </div>
          <CardDescription>Update your name and contact details.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-5" noValidate>
            <ToastBanner toast={profileToast} />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="profile-firstName">First name</Label>
                <Input
                  id="profile-firstName"
                  placeholder="John"
                  {...profileRegister('firstName')}
                />
                {profileErrors.firstName && (
                  <p className="text-xs text-destructive">{profileErrors.firstName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-lastName">Last name</Label>
                <Input
                  id="profile-lastName"
                  placeholder="Doe"
                  {...profileRegister('lastName')}
                />
                {profileErrors.lastName && (
                  <p className="text-xs text-destructive">{profileErrors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-email">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="profile-email"
                  type="email"
                  value={user?.email ?? ''}
                  disabled
                  className="pl-10 bg-muted/40 text-muted-foreground cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-muted-foreground">Email address cannot be changed.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-phone">Phone number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="profile-phone"
                  type="tel"
                  placeholder="+1 555-0100"
                  className="pl-10"
                  {...profileRegister('phone')}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                id="profile-save"
                type="submit"
                disabled={profileSubmitting || !profileDirty}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                {profileSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Saving…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Save className="h-4 w-4" /> Save Changes
                  </span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Change password */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-orange-500" />
            <CardTitle>Change Password</CardTitle>
          </div>
          <CardDescription>
            Use a strong password with at least 8 characters, one uppercase letter, and one number.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-5" noValidate>
            <ToastBanner toast={passwordToast} />

            <div className="space-y-2">
              <Label htmlFor="pw-current">Current password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="pw-current"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your current password"
                  className="pl-10"
                  {...pwRegister('currentPassword')}
                />
              </div>
              {pwErrors.currentPassword && (
                <p className="text-xs text-destructive">{pwErrors.currentPassword.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="pw-new">New password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="pw-new"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="pl-10"
                  {...pwRegister('newPassword')}
                />
              </div>
              {pwErrors.newPassword && (
                <p className="text-xs text-destructive">{pwErrors.newPassword.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="pw-confirm">Confirm new password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="pw-confirm"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="pl-10"
                  {...pwRegister('confirmPassword')}
                />
              </div>
              {pwErrors.confirmPassword && (
                <p className="text-xs text-destructive">{pwErrors.confirmPassword.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <Button
                id="password-save"
                type="submit"
                disabled={pwSubmitting}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                {pwSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Changing…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Lock className="h-4 w-4" /> Change Password
                  </span>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
