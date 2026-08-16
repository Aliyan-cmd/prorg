import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  HardHat,
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  Building2,
  BarChart3,
  Users,
} from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@prorg.com', password: 'admin123' },
  { label: 'Manager', email: 'manager@prorg.com', password: 'manager123' },
  { label: 'Site Eng.', email: 'site@prorg.com', password: 'site123' },
];

const FEATURES = [
  { icon: Building2, text: 'Manage multiple construction projects' },
  { icon: BarChart3, text: 'Track budgets, expenses & progress' },
  { icon: Users, text: 'Coordinate teams & labour schedules' },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isInitializing } = useAuth();

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (!isInitializing && isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, isInitializing, navigate]);

  const onSubmit = async (data: LoginFormValues) => {
    try {
      await login(data.email, data.password);
      navigate('/');
    } catch (err: any) {
      const message =
        err?.response?.data?.error || 'Invalid email or password. Please try again.';
      setError('root', { message });
    }
  };

  const fillDemo = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <div className="flex min-h-screen">
      {/* ── Left brand panel ── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 p-12 text-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 -left-20 w-96 h-96 rounded-full bg-orange-500 blur-3xl" />
          <div className="absolute bottom-20 -right-20 w-80 h-80 rounded-full bg-amber-500 blur-3xl" />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 shadow-lg">
              <HardHat className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">PRORG</span>
          </div>
          <p className="text-slate-400 text-sm">Construction Project Management</p>
        </div>

        {/* Headline */}
        <div className="relative z-10 space-y-6">
          <div>
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Build smarter.<br />
              <span className="text-orange-400">Manage better.</span>
            </h1>
            <p className="text-slate-300 text-lg leading-relaxed">
              The complete platform for construction teams — from foundation to handover.
            </p>
          </div>

          <div className="space-y-3">
            {FEATURES.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="h-4 w-4 text-orange-400" />
                </div>
                <span className="text-slate-300 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-slate-500 text-xs">© 2026 Prorg Construction Platform</p>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex flex-1 flex-col items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500">
              <HardHat className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">PRORG</span>
          </div>

          {/* Heading */}
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Welcome back</h2>
            <p className="mt-1 text-muted-foreground">
              Sign in to your account to continue.
            </p>
          </div>

          {/* Error banner */}
          {errors.root && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <p className="text-sm text-destructive">{errors.root.message}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="login-email">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  className="pl-10"
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="pl-10"
                  {...register('password')}
                />
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button
              id="login-submit"
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Signing in…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign In <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>

          {/* Register link */}
          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-orange-500 hover:text-orange-600 transition-colors"
            >
              Create one
            </Link>
          </p>

          {/* Demo credentials quick-fill */}
          <div className="rounded-xl border bg-muted/40 p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Demo accounts — click to fill
            </p>
            <div className="flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map(({ label, email, password }) => (
                <button
                  key={email}
                  type="button"
                  onClick={() => fillDemo(email, password)}
                  className="rounded-md border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>admin@prorg.com / admin123</p>
              <p>manager@prorg.com / manager123</p>
              <p>site@prorg.com / site123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
