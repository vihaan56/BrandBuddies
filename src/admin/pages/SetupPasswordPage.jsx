import { useEffect, useId, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { apiRequest } from '../api';

export default function SetupPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';

  const [checking, setChecking] = useState(true);
  const [tokenInfo, setTokenInfo] = useState({ valid: false });
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const pwId = useId();

  useEffect(() => {
    if (!token) {
      setChecking(false);
      setTokenInfo({ valid: false });
      return;
    }
    apiRequest(`/api/auth/verify-token?token=${encodeURIComponent(token)}`)
      .then((data) => setTokenInfo(data))
      .catch(() => setTokenInfo({ valid: false }))
      .finally(() => setChecking(false));
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/api/auth/complete-password-setup', {
        method: 'POST',
        body: { token, newPassword },
      });
      setDone(true);
    } catch (err) {
      setError(err.message || 'Unable to save password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#080808] flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-[460px] border border-[#080808] bg-[#FFFFFF] p-7 sm:p-9">
        <div className="mb-6 flex items-center gap-3">
          <BrandLogo variant="dark" className="h-6 w-auto" decorative />
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
            Brand Buddies Security
          </span>
        </div>

        {checking ? (
          <p className="text-xs uppercase tracking-[0.16em] text-[#595959]">
            Verifying security token...
          </p>
        ) : done ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              <h1 className="font-editorial text-2xl text-[#080808]">Password Configured</h1>
            </div>
            <p className="text-sm text-[#595959]">
              Your account credentials have been secured and active sessions rotated. You may now
              sign in to the Brand Buddies Admin Dashboard.
            </p>
            <Link
              to="/admin/login"
              className="inline-flex min-h-[46px] w-full items-center justify-center bg-[#080808] px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FFFFFF]"
            >
              Proceed to Sign In
            </Link>
          </div>
        ) : !tokenInfo.valid ? (
          <div className="space-y-4">
            <h1 className="font-editorial text-2xl">Link Expired or Invalid</h1>
            <p className="text-sm text-[#595959]">
              This one-time password link has expired, already been used, or is invalid. Please ask
              the Super Admin for a new link or request a fresh password reset.
            </p>
            <Link
              to="/admin/login"
              className="inline-flex min-h-[44px] items-center border border-[#080808] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em]"
            >
              Back to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#595959]">
              <KeyRound aria-hidden="true" className="h-4 w-4" />
              <span>
                {tokenInfo.purpose === 'reset' ? 'Password Reset Verification' : 'Complete Account Setup'}
              </span>
            </div>
            <h1 className="font-editorial text-3xl tracking-tight">Set Your Password</h1>
            <p className="text-sm text-[#595959]">
              Account: <strong className="text-[#080808]">{tokenInfo.name}</strong> ({tokenInfo.maskedEmail})
            </p>

            <div>
              <label htmlFor={pwId} className="block text-xs font-medium uppercase tracking-[0.14em]">
                New Strong Password <span aria-hidden="true">*</span>
              </label>
              <div className="relative mt-1.5">
                <input
                  id={pwId}
                  name="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={12}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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
              <p className="mt-1.5 text-xs text-[#595959]">
                Minimum 12 characters with uppercase, lowercase, number, and symbol.
              </p>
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
              {submitting ? 'Saving...' : 'Save Password & Activate'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
