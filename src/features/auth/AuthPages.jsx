import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Eye,
  EyeOff,
  ShieldAlert,
  CheckCircle2,
  MailCheck,
  UserCheck,
  HeartHandshake,
  Users,
  Shield,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/api';
import Navbar from '../../components/layout/Navbar';
import Button from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const registerSchema = z
  .object({
    name: z.string().min(2, 'Full name is required.'),
    email: z.string().email('Valid email address is required.'),
    phone: z.string().min(8, 'Valid phone number is required.'),
    role: z.enum(['beneficiary', 'volunteer', 'caregiver'], {
      errorMap: () => ({ message: 'Select a valid public registration role.' }),
    }),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

const DEMO_ROLE_CARDS = [
  { role: 'beneficiary', label: 'Need Help', desc: 'Ananya Rao — My Assistance', icon: UserCheck },
  { role: 'volunteer', label: 'Helper', desc: 'Karthik Sharma — Assignments & calendar', icon: HeartHandshake },
  { role: 'caregiver', label: 'Family & Caregiver', desc: 'Lakshmi Devi — Consent-based booking', icon: Users },
  { role: 'admin', label: 'Administrator', desc: 'Ops Admin — Governance & logs', icon: Shield },
];

function PasswordInput({ label, error, registerProps, placeholder = '••••••••' }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        label={label}
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        error={error}
        required
        className="pr-12"
        {...registerProps}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? `Hide ${label}` : `Show ${label}`}
        className="touch-target absolute right-2 top-[30px] inline-flex items-center justify-center rounded-lg text-ink-secondary hover:text-ink-main px-2"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

export function LoginPage() {
  const { t } = useTranslation();
  const { login, loginAsDemoRole, register: registerDemoAccount, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState('');
  const [showDemoCreator, setShowDemoCreator] = useState(false);
  const [demoName, setDemoName] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const [demoRole, setDemoRole] = useState('beneficiary');
  const [demoCreatorErr, setDemoCreatorErr] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data) => {
    setAuthError('');
    try {
      const user = await login(data.email, data.password);
      navigate(`/dashboard/${user.role}`);
    } catch (err) {
      setAuthError(err.message || 'Sign in failed.');
    }
  };

  const handleDemoSignIn = (role) => {
    const user = loginAsDemoRole(role);
    if (user) navigate(`/dashboard/${user.role}`);
  };

  const handlePrefillDemo = (role) => {
    setValue('email', `${role}.demo@scribemate.example`, { shouldValidate: true });
    setValue('password', 'demo1234', { shouldValidate: true });
    setAuthError('');
  };

  const handleCreateCustomDemo = async (e) => {
    e.preventDefault();
    setDemoCreatorErr('');
    if (!demoName.trim() || !demoEmail.includes('@')) {
      setDemoCreatorErr('Please enter a name and valid email address.');
      return;
    }
    try {
      const created = await registerDemoAccount({
        name: demoName.trim(),
        email: demoEmail.trim(),
        phone: '+91 90000 00999',
        role: demoRole,
        password: 'demo1234',
      });
      navigate(`/dashboard/${created.role}`);
    } catch (err) {
      setDemoCreatorErr(err.message || 'Could not create demo account.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg">
      <Navbar showSiteLinks={false} />
      <main id="main-content" className="flex-1 max-w-5xl mx-auto w-full px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-surface-border shadow-soft p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold text-ink-main">{t('auth.loginTitle')}</h1>
          <p className="text-sm text-ink-secondary mt-1 mb-6">{t('auth.loginSubtitle')}</p>

          {authError && (
            <div role="alert" className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-semantic-error font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Input
              label={t('auth.email')}
              type="email"
              required
              placeholder={isDemoMode ? 'beneficiary.demo@scribemate.example' : 'you@example.com'}
              error={errors.email?.message}
              {...register('email')}
            />
            <PasswordInput
              label={t('auth.password')}
              error={errors.password?.message}
              registerProps={register('password')}
            />
            <div className="flex items-center justify-between text-sm">
              <Link to="/forgot-password" className="font-semibold text-primary hover:underline">
                {t('auth.forgotPassword')}
              </Link>
              <Link to="/register" className="font-semibold text-ink-secondary hover:text-primary">
                {t('auth.noAccount')} Register
              </Link>
            </div>
            <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
              {t('auth.signIn')}
            </Button>
          </form>

          {isDemoMode && (
            <div className="mt-6 pt-5 border-t border-surface-border space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink-main">Create a Custom Demo Login</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowDemoCreator((v) => !v)}
                >
                  {showDemoCreator ? 'Hide' : 'Create Demo Account'}
                </Button>
              </div>
              {showDemoCreator && (
                <form onSubmit={handleCreateCustomDemo} className="p-4 rounded-xl bg-surface-bg border border-surface-border space-y-3">
                  {demoCreatorErr && (
                    <p role="alert" className="text-xs font-semibold text-semantic-error">
                      {demoCreatorErr}
                    </p>
                  )}
                  <Select
                    label="Demo Role"
                    value={demoRole}
                    onChange={(e) => setDemoRole(e.target.value)}
                  >
                    <option value="beneficiary">Need Help</option>
                    <option value="volunteer">Helper (Volunteer)</option>
                    <option value="caregiver">Family &amp; Caregiver</option>
                  </Select>
                  <Input
                    label="Demo Display Name"
                    required
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                    placeholder="e.g., Kiran Kumar"
                  />
                  <Input
                    label="Demo Email"
                    type="email"
                    required
                    value={demoEmail}
                    onChange={(e) => setDemoEmail(e.target.value)}
                    placeholder="kiran.demo@example.com"
                  />
                  <p className="text-xs text-ink-muted">
                    Saved locally in Demo Mode (password: <code>demo1234</code>). Administrator accounts cannot be self-created.
                  </p>
                  <Button type="submit" variant="secondary" className="w-full">
                    Create & Sign In Demo Login
                  </Button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Demo Mode Role Explorer or Live Firebase Guide */}
        {isDemoMode ? (
          <div className="lg:col-span-6 bg-white rounded-2xl border border-surface-border shadow-soft p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink-main">Quick Role Preview (Demo Mode)</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                Synthetic Data
              </span>
            </div>
            <p className="text-sm text-ink-secondary">
              Click a role card to sign in immediately, or click <strong>Fill</strong> to populate the login form with demo credentials (password: <code>demo1234</code>). Administrator accounts are backend-provisioned only in production.
            </p>
            <div className="space-y-2.5">
              {DEMO_ROLE_CARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.role}
                    className="p-3.5 rounded-xl border border-surface-border hover:border-primary hover:bg-primary-50/40 transition flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleDemoSignIn(item.role)}
                      className="flex-1 touch-target flex items-center gap-3 text-left"
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-ink-main">{item.label}</p>
                        <p className="text-xs text-ink-secondary">{item.desc}</p>
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handlePrefillDemo(item.role)}
                        aria-label={`Fill ${item.label} demo credentials`}
                        className="px-2.5 py-1.5 rounded-lg border border-surface-border bg-white text-xs font-semibold text-ink-secondary hover:text-primary"
                      >
                        Fill
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDemoSignIn(item.role)}
                        className="px-2.5 py-1.5 rounded-lg bg-primary-50 text-xs font-bold text-primary hover:bg-primary hover:text-white transition"
                      >
                        Enter →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-6 bg-white rounded-2xl border border-surface-border shadow-soft p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink-main">Connected to Firebase</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-semantic-success">
                Live Project
              </span>
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">
              ScribeMate is connected to Firebase project <strong>scribe-mate-f7b5e</strong>. Sign in with your registered email and password, or create a new Need Help, Helper, or Family &amp; Caregiver account.
            </p>
            <div className="p-4 rounded-xl bg-surface-bg border border-surface-border text-xs text-ink-secondary space-y-2">
              <p className="font-bold text-ink-main">Checklist in Firebase Console:</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Authentication → Sign-in method → Enable <strong>Email/Password</strong></li>
                <li>Firestore Database → Create database &amp; deploy <code>firestore.rules</code></li>
                <li>Storage → Enable Firebase Storage for disability certificates</li>
              </ul>
            </div>
            <Button variant="outline" className="w-full" onClick={() => navigate('/register')}>
              Create a New Account →
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

export function RegisterPage() {
  const { t } = useTranslation();
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = ['beneficiary', 'volunteer', 'caregiver'].includes(
    params.get('role')
  )
    ? params.get('role')
    : 'beneficiary';

  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: initialRole },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await registerUser(data);
      navigate('/verify-email');
    } catch (err) {
      setServerError(err.message || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg">
      <Navbar showSiteLinks={false} />
      <main id="main-content" className="flex-1 max-w-xl mx-auto w-full px-4 py-10">
        <div className="bg-white rounded-2xl border border-surface-border shadow-soft p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold text-ink-main">{t('auth.registerTitle')}</h1>
          <p className="text-sm text-ink-secondary mt-1 mb-6">{t('auth.registerSubtitle')}</p>

          <div className="mb-5 p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-ink-main">
            <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t('auth.adminNote')}</span>
          </div>

          {serverError && (
            <div role="alert" className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-semantic-error">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Select
              label={t('auth.role')}
              required
              error={errors.role?.message}
              {...register('role')}
            >
              <option value="beneficiary">Need Help (Looking for Assistance)</option>
              <option value="volunteer">Become a Helper (Volunteer)</option>
              <option value="caregiver">Family &amp; Caregiver</option>
            </Select>

            <Input
              label={t('auth.fullName')}
              required
              error={errors.name?.message}
              {...register('name')}
              placeholder="Enter full name"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('auth.email')}
                type="email"
                required
                error={errors.email?.message}
                {...register('email')}
                placeholder="name@example.com"
              />
              <Input
                label={t('auth.phone')}
                type="tel"
                required
                error={errors.phone?.message}
                {...register('phone')}
                placeholder="+91 90000 00000"
              />
            </div>

            <PasswordInput
              label={t('auth.password')}
              error={errors.password?.message}
              registerProps={register('password')}
            />
            <PasswordInput
              label={t('auth.confirmPassword')}
              error={errors.confirmPassword?.message}
              registerProps={register('confirmPassword')}
            />

            <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
              {t('auth.createAccount')}
            </Button>

            <p className="text-center text-sm text-ink-secondary pt-2">
              {t('auth.hasAccount')}{' '}
              <Link to="/login" className="font-semibold text-primary hover:underline">
                {t('auth.signIn')}
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authService.sendResetLink(email);
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg">
      <Navbar />
      <main id="main-content" className="flex-1 max-w-md mx-auto w-full px-4 py-12">
        <div className="bg-white rounded-2xl border border-surface-border shadow-soft p-6 sm:p-8 space-y-5">
          <h1 className="text-2xl font-extrabold text-ink-main">Forgot Password</h1>
          <p className="text-sm text-ink-secondary">
            Enter your registered email to receive password recovery instructions.
          </p>
          {sent ? (
            <div role="status" className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-semantic-success space-y-3">
              <p className="font-bold">Reset instructions prepared (Demo)</p>
              <p>If an account exists for {email}, recovery instructions have been dispatched.</p>
              <Link to="/reset-password" className="inline-block font-bold text-primary underline">
                Continue to Reset Password screen →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                required
                value={email}
                error={error}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" loading={loading} className="w-full">
                Send Reset Link
              </Button>
            </form>
          )}
          <Link to="/login" className="block text-center text-sm font-semibold text-primary hover:underline">
            ← Back to Sign In
          </Link>
        </div>
      </main>
    </div>
  );
}

export function ResetPasswordPage() {
  const [done, setDone] = useState(false);
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pw.length < 8) {
      setErr('Password must be at least 8 characters.');
      return;
    }
    if (pw !== confirm) {
      setErr('Passwords do not match.');
      return;
    }
    setErr('');
    setDone(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg">
      <Navbar />
      <main id="main-content" className="flex-1 max-w-md mx-auto w-full px-4 py-12">
        <div className="bg-white rounded-2xl border border-surface-border shadow-soft p-6 sm:p-8 space-y-5">
          <h1 className="text-2xl font-extrabold text-ink-main">Reset Password</h1>
          {done ? (
            <div role="status" className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-semantic-success space-y-3">
              <p className="font-bold">Password updated (Demo)</p>
              <Link to="/login" className="inline-block font-bold text-primary underline">
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {err && <p role="alert" className="text-xs font-semibold text-semantic-error">{err}</p>}
              <Input
                label="New Password"
                type="password"
                required
                value={pw}
                onChange={(e) => setPw(e.target.value)}
              />
              <Input
                label="Confirm New Password"
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
              <Button type="submit" className="w-full">
                Update Password
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export function EmailVerificationPage() {
  const { user, updateCurrentUser, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [resent, setResent] = useState(false);

  const handleContinue = () => {
    if (isDemoMode) {
      updateCurrentUser({ emailVerified: true });
    }
    navigate('/complete-profile');
  };

  const handleResend = async () => {
    try {
      await authService.resendVerificationEmail();
      setResent(true);
    } catch {
      setResent(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg">
      <Navbar />
      <main id="main-content" className="flex-1 max-w-md mx-auto w-full px-4 py-12">
        <div className="bg-white rounded-2xl border border-surface-border shadow-soft p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-primary-50 text-primary flex items-center justify-center mx-auto">
            <MailCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold text-ink-main">Verify Your Email</h1>
          <p className="text-sm text-ink-secondary">
            {isDemoMode
              ? `We prepared a verification step for ${user?.email || 'your account'}. In Demo Mode, click below to simulate confirming your email and continue onboarding.`
              : `A verification link has been sent to ${user?.email || 'your email'}. Please check your inbox and continue to complete your profile.`}
          </p>
          {resent && (
            <p role="status" className="text-xs font-semibold text-semantic-success">
              Verification email re-sent.
            </p>
          )}
          <Button className="w-full" onClick={handleContinue}>
            {isDemoMode ? 'Simulate Email Verified & Continue' : 'Continue to Complete Profile'}
          </Button>
          {!isDemoMode && (
            <Button variant="outline" className="w-full" onClick={handleResend}>
              Resend Verification Email
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}

export function CompleteProfilePage() {
  const { user, updateCurrentUser } = useAuth();
  const navigate = useNavigate();
  const [city, setCity] = useState(user?.city || 'Hyderabad');
  const [language, setLanguage] = useState(user?.preferredLanguage || 'English');
  const [notes, setNotes] = useState('');

  const role = user?.role || 'beneficiary';

  const handleComplete = (e) => {
    e.preventDefault();
    updateCurrentUser({
      city,
      preferredLanguage: language,
      onboardingNotes: notes,
      profileCompleted: true,
    });
    navigate(`/dashboard/${role}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg">
      <Navbar />
      <main id="main-content" className="flex-1 max-w-xl mx-auto w-full px-4 py-12">
        <div className="bg-white rounded-2xl border border-surface-border shadow-soft p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-secondary font-bold text-xs uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            <span>Role-Specific Onboarding: {role}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-ink-main">Complete Your Profile</h1>
          <p className="text-sm text-ink-secondary">
            {role === 'beneficiary' && 'Share your city, preferred language, and accessibility preferences so helpers can prepare respectfully.'}
            {role === 'volunteer' && 'Set your primary city and languages. You will upload identity and academic verification documents in your dashboard.'}
            {role === 'caregiver' && 'Set your contact preferences before sending Family & Caregiver connection requests.'}
          </p>

          <form onSubmit={handleComplete} className="space-y-4">
            <Input
              label="City / Service Area"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <Select
              label="Preferred Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="English">English</option>
              <option value="Telugu">Telugu (తెలుగు)</option>
              <option value="English, Telugu">English & Telugu</option>
              <option value="Hindi">Hindi</option>
            </Select>
            <Textarea
              label={
                role === 'beneficiary'
                  ? 'Accessibility Preferences (e.g., screen reader, extra time, quiet room)'
                  : role === 'volunteer'
                  ? 'Highest Qualification & Relevant Skills'
                  : 'Additional Onboarding Details'
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional details..."
            />
            <Button type="submit" className="w-full" size="lg">
              Save & Go to Dashboard
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
