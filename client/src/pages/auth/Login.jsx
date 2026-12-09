import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Globe, Mail } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PersonaSelector from '../../components/auth/PersonaSelector';
import PasswordInput from '../../components/forms/PasswordInput';
import LoadingSpinner from '../../components/feedback/LoadingSpinner';
import { getAuthErrorMessage } from '../../services/authService';

const dashboardForRole = {
  admin: '/admin/dashboard',
  customer: '/customer/dashboard',
  guide: '/guide/dashboard'
};

const titleForRole = {
  admin: 'Login to Admin Dashboard',
  customer: 'Login to Your Account',
  guide: 'Login to Guide Dashboard'
};

function getPostLoginPath(profile, location) {
  const requested = location.state?.from;
  const path = requested
    ? `${requested.pathname || ''}${requested.search || ''}${requested.hash || ''}`
    : new URLSearchParams(location.search).get('returnTo');
  if (!path || !path.startsWith('/') || path.startsWith('//')) return dashboardForRole[profile.role];
  const rolePrefix = `/${profile.role}`;
  const isRolePath = /^\/(admin|customer|guide)(\/|$)/.test(path);
  return !isRolePath || path === rolePrefix || path.startsWith(`${rolePrefix}/`)
    ? path
    : dashboardForRole[profile.role];
}

export default function Login() {
  const { login, loginWithGoogle, profile, loading, sessionError, clearSessionError } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const alertRef = useRef(null);
  const [persona, setPersona] = useState('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const visibleError = error || sessionError;

  useEffect(() => {
    if (visibleError) alertRef.current?.focus();
  }, [visibleError]);

  if (loading && !busy) return <LoadingSpinner fullScreen label="Checking your secure sign-in…" />;
  if (profile) return <Navigate to={getPostLoginPath(profile, location)} replace />;

  function clearErrors() {
    setError('');
    clearSessionError();
  }

  function validate() {
    const next = {};
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    if (!persona) next.persona = 'Choose a login type.';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    clearErrors();
    if (!validate()) return;
    setBusy(true);
    try {
      const userProfile = await login(email, password, persona, rememberMe);
      navigate(getPostLoginPath(userProfile, location), { replace: true });
    } catch (reason) {
      setError(getAuthErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  async function googleSignIn() {
    clearErrors();
    setBusy(true);
    try {
      const userProfile = await loginWithGoogle(rememberMe);
      navigate(getPostLoginPath(userProfile, location), { replace: true });
    } catch (reason) {
      setError(getAuthErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="bg-[#F5F7FA] px-3 py-4 sm:px-5 sm:py-6 lg:px-8 lg:py-8">
      <div className="mx-auto grid min-h-[calc(100vh-120px)] max-w-[1320px] overflow-hidden rounded-[26px] bg-white shadow-[0_24px_70px_rgba(18,53,91,0.12)] lg:grid-cols-[0.88fr_1.12fr]">
        <aside
          className="relative flex min-h-[190px] items-end overflow-hidden bg-cover bg-center p-6 text-white sm:min-h-[230px] sm:p-9 lg:min-h-[650px] lg:p-12"
          style={{ backgroundImage: "linear-gradient(180deg,rgba(8,33,58,.04),rgba(8,33,58,.77)),url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=85')" }}
          aria-label="Mountain lake destination"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#12355B]/15 via-transparent to-[#0F8B8D]/30" />
          <div className="relative max-w-lg">
            <span className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-teal-100">
              <span className="h-px w-7 bg-[#F59E0B]" /> The world is a little closer
            </span>
            <h1 className="text-3xl font-semibold leading-tight tracking-[-.05em] sm:text-4xl lg:text-5xl">
              Good to have<br />you <em className="font-serif font-normal text-teal-200">back.</em>
            </h1>
            <p className="mt-3 max-w-sm text-sm text-white/85 sm:text-base">Your next story is only a sign-in away.</p>
            <p className="mt-5 hidden text-[9px] font-semibold uppercase tracking-[.18em] text-white/70 sm:block">A thoughtful journey starts right here</p>
          </div>
        </aside>

        <section className="flex items-center justify-center px-4 py-6 sm:px-8 sm:py-9 lg:px-12 lg:py-8">
          <form className="w-full max-w-[640px] space-y-5" onSubmit={submit} noValidate>
            <header>
              <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#0F8B8D]">Welcome back</span>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-.06em] text-[#12355B] sm:text-4xl">{titleForRole[persona]}</h2>
              <p className="mt-2 text-sm text-slate-500">Sign in to pick up right where you left off.</p>
            </header>

            <PersonaSelector
              value={persona}
              onChange={(value) => {
                setPersona(value);
                setFieldErrors((current) => ({ ...current, persona: undefined }));
                clearErrors();
              }}
              disabled={busy}
            />
            {fieldErrors.persona && <p className="-mt-3 text-xs text-rose-700">{fieldErrors.persona}</p>}

            {visibleError && (
              <div
                ref={alertRef}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-800 outline-none focus:ring-4 focus:ring-rose-100"
                role="alert"
                aria-live="polite"
                tabIndex={-1}
              >
                {visibleError}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="mb-2 block text-sm font-semibold text-[#12355B]">Email address</label>
              <div className={`flex h-12 items-center rounded-xl border bg-white px-3 transition focus-within:ring-4 ${fieldErrors.email ? 'border-rose-400 focus-within:ring-rose-100' : 'border-slate-200 focus-within:border-[#0F8B8D] focus-within:ring-teal-50'}`}>
                <Mail className="mr-3 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setFieldErrors((current) => ({ ...current, email: undefined }));
                    clearErrors();
                  }}
                  disabled={busy}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
              </div>
              {fieldErrors.email && <p id="login-email-error" className="mt-1.5 text-xs text-rose-700">{fieldErrors.email}</p>}
            </div>

            <PasswordInput
              value={password}
              onChange={setPassword}
              error={fieldErrors.password}
              disabled={busy}
              onClearError={() => {
                setFieldErrors((current) => ({ ...current, password: undefined }));
                clearErrors();
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0F8B8D] focus-visible:ring-2 focus-visible:ring-[#0F8B8D]"
                />
                Remember me
              </label>
              <Link className="font-semibold text-[#0F8B8D] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F8B8D]" to="/forgot-password">Forgot password?</Link>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0F8B8D] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b7476] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Verifying your account…' : titleForRole[persona]}
              {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>

            {persona === 'customer' && (
              <>
                <div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={googleSignIn}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-[#12355B] transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Globe className="h-4 w-4" aria-hidden="true" /> Continue with Google
                </button>
                <p className="text-center text-sm text-slate-600">
                  New around here? <Link className="font-bold text-[#0F8B8D] underline-offset-4 hover:underline" to="/register">Create a Traveller account</Link>
                </p>
              </>
            )}
            <p className="text-center text-[10px] text-slate-400">Your sign-in is secured by Firebase Authentication.</p>
          </form>
        </section>
      </div>
    </main>
  );
}
