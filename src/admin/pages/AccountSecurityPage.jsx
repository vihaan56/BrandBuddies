import { useId, useState } from 'react';
import { KeyRound, ShieldCheck, ShieldOff } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';

export default function AccountSecurityPage() {
  const { user, refreshAuth, isSuperAdmin } = useAuth();

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });

  // MFA setup state
  const [mfaReauthPw, setMfaReauthPw] = useState('');
  const [mfaSetup, setMfaSetup] = useState(null); // { qrDataUrl, manualSecret }
  const [totpCode, setTotpCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState(null);
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaMsg, setMfaMsg] = useState({ type: '', text: '' });

  // MFA disable / regen state
  const [disablePw, setDisablePw] = useState('');
  const [disableTotp, setDisableTotp] = useState('');

  const curPwId = useId();
  const newPwId = useId();
  const mfaPwId = useId();
  const totpId = useId();

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg({ type: '', text: '' });
    setPwBusy(true);
    try {
      const data = await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setPwMsg({ type: 'ok', text: data.message || 'Password updated securely.' });
    } catch (err) {
      setPwMsg({ type: 'err', text: err.message });
    } finally {
      setPwBusy(false);
    }
  };

  const startMfaSetup = async (e) => {
    e.preventDefault();
    setMfaMsg({ type: '', text: '' });
    setMfaBusy(true);
    try {
      const data = await apiRequest('/api/auth/mfa/setup', {
        method: 'POST',
        body: { reauthPassword: mfaReauthPw },
      });
      setMfaSetup({ qrDataUrl: data.qrDataUrl, manualSecret: data.manualSecret });
      setMfaReauthPw('');
    } catch (err) {
      setMfaMsg({ type: 'err', text: err.message });
    } finally {
      setMfaBusy(false);
    }
  };

  const confirmEnableMfa = async (e) => {
    e.preventDefault();
    setMfaMsg({ type: '', text: '' });
    setMfaBusy(true);
    try {
      const data = await apiRequest('/api/auth/mfa/enable', {
        method: 'POST',
        body: { code: totpCode },
      });
      setMfaSetup(null);
      setTotpCode('');
      setRecoveryCodes(data.recoveryCodes || []);
      await refreshAuth();
      setMfaMsg({ type: 'ok', text: 'Two-factor authentication is now enabled.' });
    } catch (err) {
      setMfaMsg({ type: 'err', text: err.message });
    } finally {
      setMfaBusy(false);
    }
  };

  const handleDisableMfa = async (e) => {
    e.preventDefault();
    setMfaMsg({ type: '', text: '' });
    setMfaBusy(true);
    try {
      await apiRequest('/api/auth/reauthenticate', {
        method: 'POST',
        body: { password: disablePw, totpCode: disableTotp },
      });
      await apiRequest('/api/auth/mfa/disable', {
        method: 'POST',
        body: {},
      });
      setDisablePw('');
      setDisableTotp('');
      setRecoveryCodes(null);
      await refreshAuth();
      setMfaMsg({ type: 'ok', text: 'Multi-factor authentication has been disabled.' });
    } catch (err) {
      setMfaMsg({ type: 'err', text: err.message });
    } finally {
      setMfaBusy(false);
    }
  };

  const handleRegenerateRecovery = async () => {
    setMfaMsg({ type: '', text: '' });
    if (!disablePw || !disableTotp) {
      setMfaMsg({
        type: 'err',
        text: 'Enter your current password and 6-digit MFA code below to regenerate recovery codes.',
      });
      return;
    }
    setMfaBusy(true);
    try {
      await apiRequest('/api/auth/reauthenticate', {
        method: 'POST',
        body: { password: disablePw, totpCode: disableTotp },
      });
      const data = await apiRequest('/api/auth/mfa/regenerate-recovery', {
        method: 'POST',
        body: {},
      });
      setRecoveryCodes(data.recoveryCodes || []);
      setDisablePw('');
      setDisableTotp('');
      setMfaMsg({ type: 'ok', text: 'New recovery codes generated. Save them securely now.' });
    } catch (err) {
      setMfaMsg({ type: 'err', text: err.message });
    } finally {
      setMfaBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="border-b border-[#E5E5E5] pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#595959]">
          Personal Security
        </p>
        <h1 className="mt-2 font-editorial text-3xl tracking-tight">{isSuperAdmin ? 'Account & MFA Settings' : 'Account Settings'}</h1>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[repeat(auto-fit,minmax(min(100%,25rem),1fr))]">
        {/* Change Password */}
        <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
          <div className="flex items-center gap-2 border-b border-[#F0F0F0] pb-4">
            <KeyRound aria-hidden="true" className="h-4 w-4" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">Change Password</h2>
          </div>

          <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
            <div>
              <label htmlFor={curPwId} className="block text-xs font-medium uppercase tracking-[0.14em]">
                Current Password
              </label>
              <input
                id={curPwId}
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor={newPwId} className="block text-xs font-medium uppercase tracking-[0.14em]">
                New Password (12+ chars, strong)
              </label>
              <input
                id={newPwId}
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>

            {pwMsg.text && (
              <p
                role={pwMsg.type === 'err' ? 'alert' : 'status'}
                className={`p-3 text-xs ${
                  pwMsg.type === 'err'
                    ? 'border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                    : 'border border-[#D4D4D4] bg-[#F5F4F0] text-[#080808]'
                }`}
              >
                {pwMsg.text}
              </p>
            )}

            <button
              type="submit"
              disabled={pwBusy}
              className="min-h-[44px] bg-[#080808] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] hover:bg-[#262626] disabled:opacity-50"
            >
              {pwBusy ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>

        {isSuperAdmin && (
        <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
          <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">
                Multi-Factor Authentication (TOTP)
              </h2>
            </div>
            <span
              className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                user?.mfaEnabled
                  ? 'bg-[#080808] text-[#FFFFFF]'
                  : 'border border-[#D4D4D4] text-[#595959]'
              }`}
            >
              {user?.mfaEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {mfaMsg.text && (
              <p
                role={mfaMsg.type === 'err' ? 'alert' : 'status'}
                className={`p-3 text-xs ${
                  mfaMsg.type === 'err'
                    ? 'border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                    : 'border border-[#D4D4D4] bg-[#F5F4F0] text-[#080808]'
                }`}
              >
                {mfaMsg.text}
              </p>
            )}

            {recoveryCodes && (
              <div className="border border-[#080808] bg-[#F5F4F0] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em]">
                  Save Your Recovery Codes (Shown Once)
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs">
                  {recoveryCodes.map((c) => (
                    <code key={c} className="bg-[#FFFFFF] px-2 py-1 border border-[#E5E5E5]">
                      {c}
                    </code>
                  ))}
                </div>
              </div>
            )}

            {!user?.mfaEnabled ? (
              mfaSetup ? (
                <form onSubmit={confirmEnableMfa} className="space-y-4">
                  <p className="text-xs text-[#595959]">
                    Scan this QR code with Google Authenticator, 1Password, or Authy, then enter the
                    6-digit verification code.
                  </p>
                  <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                    <img
                      src={mfaSetup.qrDataUrl}
                      alt="TOTP Authenticator QR Code"
                      className="h-36 w-36 border border-[#E5E5E5]"
                    />
                    <div className="text-xs">
                      <p className="font-semibold uppercase tracking-[0.14em]">Manual Key</p>
                      <code className="mt-1 block break-all bg-[#F5F4F0] p-2 font-mono text-[11px]">
                        {mfaSetup.manualSecret}
                      </code>
                    </div>
                  </div>
                  <div>
                    <label htmlFor={totpId} className="block text-xs font-medium uppercase tracking-[0.14em]">
                      6-Digit Verification Code
                    </label>
                    <input
                      id={totpId}
                      type="text"
                      required
                      inputMode="numeric"
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm tracking-[0.2em]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={mfaBusy}
                    className="min-h-[44px] bg-[#080808] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
                  >
                    {mfaBusy ? 'Verifying...' : 'Activate MFA'}
                  </button>
                </form>
              ) : (
                <form onSubmit={startMfaSetup} className="space-y-4">
                  <p className="text-xs leading-relaxed text-[#595959]">
                    Recommended for Super Admin accounts. Reauthenticate with your password to
                    generate a TOTP secret.
                  </p>
                  <div>
                    <label htmlFor={mfaPwId} className="block text-xs font-medium uppercase tracking-[0.14em]">
                      Current Password
                    </label>
                    <input
                      id={mfaPwId}
                      type="password"
                      required
                      autoComplete="current-password"
                      value={mfaReauthPw}
                      onChange={(e) => setMfaReauthPw(e.target.value)}
                      className="bb-field-control mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={mfaBusy}
                    className="min-h-[44px] bg-[#080808] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
                  >
                    {mfaBusy ? 'Preparing...' : 'Begin MFA Setup'}
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleDisableMfa} className="space-y-4">
                <p className="text-xs text-[#595959]">
                  Reauthenticate with your password and current authenticator code to regenerate
                  recovery codes or disable MFA.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="password"
                    required
                    placeholder="Current password"
                    autoComplete="current-password"
                    value={disablePw}
                    onChange={(e) => setDisablePw(e.target.value)}
                    className="bb-field-control border border-[#D4D4D4] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="6-digit MFA code"
                    inputMode="numeric"
                    value={disableTotp}
                    onChange={(e) => setDisableTotp(e.target.value)}
                    className="bb-field-control border border-[#D4D4D4] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={mfaBusy}
                    onClick={handleRegenerateRecovery}
                    className="min-h-[42px] border border-[#080808] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#080808] hover:text-[#FFFFFF]"
                  >
                    Regenerate Recovery Codes
                  </button>
                  <button
                    type="submit"
                    disabled={mfaBusy}
                    className="inline-flex items-center gap-1.5 min-h-[42px] border border-[#B91C1C] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-[#FFFFFF]"
                  >
                    <ShieldOff aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Disable MFA</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
        )}
      </div>
    </div>
  );
}
