import { useEffect, useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';

// Keep preview sign-in on the working production host until DNS is switched.
const liveAdminOrigin = 'https://brand-buddies-six.vercel.app';

export default function AdminLoginPage() {
  const { user, refreshAuth } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'mfa' | 'forgot' | 'setup'
  const [setupInfo, setSetupInfo] = useState({ setupRequired: false, initialTokenConfigured: false });
  const [databaseMissing, setDatabaseMissing] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // MFA challenge state
  const [mfaCode, setMfaCode] = useState('');
  const [useRecovery, setUseRecovery] = useState(false);

  // Initial setup state (only when setupRequired && initialTokenConfigured)
  const [setupToken, setSetupToken] = useState('');
  const [setupName, setSetupName] = useState('');

  // Feedback
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const emailId = useId();
  const pwId = useId();
  const mfaId = useId();
  const setupTokenId = useId();
  const setupNameId = useId();

  useEffect(() => {
    if (user) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    apiRequest('/api/auth/status')
      .then((data) => {
        setSetupInfo({
          setupRequired: Boolean(data.setupRequired),
          initialTokenConfigured: Boolean(data.initialTokenConfigured),
        });
        if (data.setupRequired) {
          setMode('setup');
        }
      })
      .catch((err) => {
        if (err.code === 'DATABASE_NOT_CONFIGURED') setDatabaseMissing(true);
      })
      .finally(() => setStatusLoading(false));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (data.mfaRequired) {
        setMode('mfa');
        setMfaCode('');
        return;
      }
      await refreshAuth();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/api/auth/login-mfa', {
        method: 'POST',
        body: useRecovery ? { recoveryCode: mfaCode } : { code: mfaCode },
      });
      await refreshAuth();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'MFA verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      setNotice(data.message);
    } catch (err) {
      setError(err.message || 'Unable to process password reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInitialSetup = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/api/auth/setup-super-admin', {
        method: 'POST',
        body: { setupToken, name: setupName, email, password },
      });
      await refreshAuth();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Initial Super Admin setup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#080808] flex flex-col justify-between px-5 py-10">
      <div className="mx-auto w-full max-w-[460px]">
        <div className="mb-8 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-3">
            <BrandLogo variant="dark" className="h-7 w-auto" decorative />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#080808]">
              Brand Buddies
            </span>
          </Link>
          <span className="inline-flex items-center gap-1.5 border border-[#D4D4D4] bg-[#FFFFFF] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#595959]">
            <Lock aria-hidden="true" className="h-3 w-3" />
            Protected
          </span>
        </div>

        <div className="border border-[#080808] bg-[#FFFFFF] p-7 sm:p-9">
          {statusLoading ? (
            <p className="text-xs uppercase tracking-[0.16em] text-[#595959]">
              Verifying security status...
            </p>
          ) : databaseMissing ? (
            <div role="alert" className="space-y-5">
              <h1 className="font-editorial text-3xl">Sign-in unavailable here</h1>
              <p>This deployment has no database connection.</p>
              {window.location.origin !== liveAdminOrigin ? (
                <a className="inline-block bg-black px-5 py-3 text-white"
                   href={liveAdminOrigin + '/admin'}>Open live Brand Buddies dashboard</a>
              ) : (
                <button className="underline" onClick={() => window.location.reload()}>Try again</button>
              )}
            </div>
          ) : mode === 'setup' && setupInfo.setupRequired ? (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#080808]">
                <ShieldAlert aria-hidden="true" className="h-4 w-4" />
                <span>Initial Super Admin Provisioning</span>
              </div>
              <h1 className="mt-3 font-editorial text-3xl tracking-tight">
                Provision Root Authority
              </h1>
              {!setupInfo.initialTokenConfigured ? (
                <div className="mt-4 space-y-4 text-sm text-[#595959]">
                  <p className="leading-relaxed">
                    No Super Admin account has been provisioned yet, and{' '}
                    <code className="bg-[#F5F4F0] px-1.5 py-0.5 text-xs text-[#080808]">
                      INITIAL_SETUP_TOKEN
                    </code>{' '}
                    is not set on the server.
                  </p>
                  <div className="border border-[#E5E5E5] bg-[#F5F4F0] p-4 text-xs leading-relaxed text-[#080808]">
                    <p className="font-semibold uppercase tracking-[0.14em]">
                      Recommended CLI Setup
                    </p>
                    <pre className="mt-2 overflow-x-auto font-mono text-[11px]">
                      npm run provision:super-admin
                    </pre>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-xs font-medium uppercase tracking-[0.14em] text-[#080808] underline underline-offset-4"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInitialSetup} className="mt-6 space-y-4">
                  <p className="text-xs leading-relaxed text-[#595959]">
                    Enter your server-configured setup token and credentials to create the initial
                    Super Admin account. This screen locks permanently once completed.
                  </p>

                  <div>
                    <label
                      htmlFor={setupTokenId}
                      className="block text-xs font-medium uppercase tracking-[0.14em]"
                    >
                      Server Setup Token <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id={setupTokenId}
                      type="password"
                      required
                      value={setupToken}
                      onChange={(e) => setSetupToken(e.target.value)}
                      className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={setupNameId}
                      className="block text-xs font-medium uppercase tracking-[0.14em]"
                    >
                      Full Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id={setupNameId}
                      type="text"
                      required
                      autoComplete="name"
                      value={setupName}
                      onChange={(e) => setSetupName(e.target.value)}
                      className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={emailId}
                      className="block text-xs font-medium uppercase tracking-[0.14em]"
                    >
                      Super Admin Email <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id={emailId}
                      name="email"
                      type="email"
                      required
                      autoComplete="username"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={pwId}
                      className="block text-xs font-medium uppercase tracking-[0.14em]"
                    >
                      Password (12+ chars, strong) <span aria-hidden="true">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id={pwId}
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={12}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="bb-field-control w-full border border-[#D4D4D4] px-3 py-2 pr-11 text-sm"
                      />
                      <button
                        type="button"
                        aria-pressed={showPassword}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#595959] hover:text-[#080808]"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[48px] bg-[#080808] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FFFFFF] hover:bg-[#262626] disabled:opacity-50"
                  >
                    {submitting ? 'Provisioning...' : 'Create Super Admin Account'}
                  </button>
                </form>
              )}
            </div>
          ) : mode === 'mfa' ? (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]">
                <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                <span>Two-Factor Verification</span>
              </div>
              <h1 className="mt-3 font-editorial text-3xl tracking-tight">Verify Identity</h1>
              <p className="mt-2 text-sm text-[#595959]">
                {useRecovery
                  ? 'Enter one of your single-use MFA recovery codes.'
                  : 'Enter the 6-digit code from your authenticator application.'}
              </p>

              <form onSubmit={handleMfaSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor={mfaId} className="block text-xs font-medium uppercase tracking-[0.14em]">
                    {useRecovery ? 'Recovery Code' : 'Authenticator Code'}{' '}
                    <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id={mfaId}
                    type="text"
                    required
                    autoFocus
                    inputMode={useRecovery ? 'text' : 'numeric'}
                    autoComplete="one-time-code"
                    spellCheck={false}
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder={useRecovery ? 'XXXX-XXXX' : '000000'}
                    className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm tracking-[0.2em]"
                  />
                </div>

                {error && (
                  <div role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] bg-[#080808] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FFFFFF] hover:bg-[#262626] disabled:opacity-50"
                >
                  {submitting ? 'Verifying...' : 'Verify & Sign In'}
                </button>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setUseRecovery((v) => !v);
                      setMfaCode('');
                      setError('');
                    }}
                    className="text-[#080808] underline underline-offset-4"
                  >
                    {useRecovery ? 'Use authenticator code' : 'Use a recovery code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className="text-[#595959] hover:text-[#080808]"
                  >
                    Back to Sign In
                  </button>
                </div>
              </form>
            </div>
          ) : mode === 'forgot' ? (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]">
                <KeyRound aria-hidden="true" className="h-4 w-4" />
                <span>Account Recovery</span>
              </div>
              <h1 className="mt-3 font-editorial text-3xl tracking-tight">Reset Password</h1>
              <p className="mt-2 text-sm text-[#595959]">
                Enter your work email address to receive a single-use verification link.
              </p>

              <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
                <div>
                  <label htmlFor={emailId} className="block text-xs font-medium uppercase tracking-[0.14em]">
                    Work Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id={emailId}
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                  />
                </div>

                {error && (
                  <div role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                    {error}
                  </div>
                )}
                {notice && (
                  <div role="status" className="border border-[#D4D4D4] bg-[#F5F4F0] p-3 text-xs text-[#080808]">
                    {notice}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] bg-[#080808] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FFFFFF] hover:bg-[#262626] disabled:opacity-50"
                >
                  {submitting ? 'Sending...' : 'Request Password Reset'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setNotice('');
                  }}
                  className="block text-xs text-[#595959] underline underline-offset-4 hover:text-[#080808]"
                >
                  Return to Sign In
                </button>
              </form>
            </div>
          ) : (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#595959]">
                Studio Governance
              </p>
              <h1 className="mt-2 font-editorial text-3xl tracking-tight">Admin Sign In</h1>
              <p className="mt-2 text-sm text-[#595959]">
                Sign in with your provisioned Brand Buddies administrator or employee credentials.
              </p>

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label htmlFor={emailId} className="block text-xs font-medium uppercase tracking-[0.14em]">
                    Email Address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id={emailId}
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor={pwId} className="block text-xs font-medium uppercase tracking-[0.14em]">
                      Password <span aria-hidden="true">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setNotice('');
                      }}
                      className="text-xs text-[#595959] underline underline-offset-4 hover:text-[#080808]"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id={pwId}
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      enterKeyHint="done"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bb-field-control w-full border border-[#D4D4D4] px-3 py-2 pr-11 text-sm"
                    />
                    <button
                      type="button"
                      aria-pressed={showPassword}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#595959] hover:text-[#080808]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] bg-[#080808] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FFFFFF] hover:bg-[#262626] disabled:opacity-50"
                >
                  {submitting ? 'Authenticating...' : 'Sign In'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      <p className="mt-8 text-center text-[11px] uppercase tracking-[0.18em] text-[#595959]">
        Brand Buddies RBAC &middot; Argon2id &amp; Server-Enforced Permissions
      </p>
    </div>
  );
}
