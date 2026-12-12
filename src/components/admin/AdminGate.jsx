import React, { useState } from 'react';
import { authApi } from '../../lib/portfolioStore.js';

const LOCKED_RECOVERY_EMAIL = 'lathish2020m@gmail.com';

export function AdminGate({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await authApi.login(password);
      if (res.authenticated) {
        setPassword('');
        onAuthenticated(res.email);
      }
    } catch (err) {
      setError(err.message || 'Invalid password.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(LOCKED_RECOVERY_EMAIL);
      setNotice(res.message);
      setMode('forgot-otp');
    } catch (err) {
      setError(err.message || 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await authApi.verifyOtp(LOCKED_RECOVERY_EMAIL, otp);
      setResetToken(res.resetToken);
      setMode('forgot-reset');
    } catch (err) {
      setError(err.message || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.resetPassword(
        LOCKED_RECOVERY_EMAIL,
        resetToken,
        newPassword
      );
      setOtp('');
      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('login');
      setNotice(res.message || 'Password updated.');
    } catch (err) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  }

  function resetToLogin() {
    setError('');
    setNotice('');
    setOtp('');
    setResetToken('');
    setNewPassword('');
    setConfirmPassword('');
    setMode('login');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm rounded-xl border border-line bg-white p-6 shadow-architectural">
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                aria-label="Password"
                autoFocus
                required
                className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-blueprint focus:ring-2 focus:ring-blueprint/15"
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? 'Unlocking...' : 'Unlock Admin Panel'}
            </button>

            <button
              type="button"
              onClick={() => {
                setError('');
                setNotice('');
                setMode('forgot-email');
              }}
              className="w-full rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-muted transition-colors hover:bg-slate-50 hover:text-ink"
            >
              Forgot Password?
            </button>
          </form>
        )}

        {mode === 'forgot-email' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Recovery Email (Locked)
              </label>
              <input
                type="email"
                value={LOCKED_RECOVERY_EMAIL}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-line bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-ink outline-none"
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}
            </button>

            <button
              type="button"
              onClick={resetToLogin}
              className="w-full rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-muted transition-colors hover:bg-slate-50 hover:text-ink"
            >
              Back
            </button>
          </form>
        )}

        {mode === 'forgot-otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                6-Digit OTP ({LOCKED_RECOVERY_EMAIL})
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                autoFocus
                required
                className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.35em] text-ink outline-none focus:border-blueprint focus:ring-2 focus:ring-blueprint/15"
              />
            </div>

            {notice && (
              <p className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
                {notice}
              </p>
            )}
            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={handleSendOtp}
                className="flex-1 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-slate-50 hover:text-ink"
              >
                Resend OTP
              </button>
              <button
                type="button"
                onClick={resetToLogin}
                className="flex-1 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-slate-50 hover:text-ink"
              >
                Back
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot-reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                New Admin Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                autoFocus
                required
                className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-blueprint focus:ring-2 focus:ring-blueprint/15"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                required
                className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-blueprint focus:ring-2 focus:ring-blueprint/15"
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? 'Updating...' : 'Save New Password'}
            </button>

            <button
              type="button"
              onClick={resetToLogin}
              className="w-full rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-muted transition-colors hover:bg-slate-50 hover:text-ink"
            >
              Cancel
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
