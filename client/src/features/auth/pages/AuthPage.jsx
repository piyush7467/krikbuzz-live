import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Alert, Button, Card, Input } from '../../../components/ui';

const DEMO_GUEST = {
  email: 'guest@krikbuzz.live',
  password: 'GuestUser123!',
};

export function AuthPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await signup({ email, password, name });
      }
      navigate('/matches');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGuestLogin() {
    setErrorMsg('');
    setEmail(DEMO_GUEST.email);
    setPassword(DEMO_GUEST.password);
    setSubmitting(true);
    try {
      await login({ email: DEMO_GUEST.email, password: DEMO_GUEST.password });
      navigate('/matches');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-8 sm:py-12">
      <div className="mb-5">
        <span
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--color-primary)' }}
        >
          Krikbuzz Live
        </span>
        <h1
          className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight mt-1"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {mode === 'login' ? 'Sign in to your account' : 'Create a fan account'}
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
          {mode === 'login'
            ? 'Join over predictions, live fan chat, and match standings.'
            : 'Public signup creates a fan account.'}
        </p>
      </div>

      <Card className="p-6 sm:p-7">

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <Input
              id="auth-name"
              label="Display name"
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Cricket Fan"
            />
          )}

          <Input
            id="auth-email"
            label="Email address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="fan@example.com"
          />

          <Input
            id="auth-password"
            label="Password"
            type="password"
            required
            minLength={mode === 'signup' ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
          />

          {errorMsg && <Alert tone="error">{errorMsg}</Alert>}

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </Button>
        </form>

        {mode === 'login' && (
          <div
            style={{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-sm)',
            }}
            className="mt-5 p-3.5 border space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-primary)' }}
              >
                Demo Guest Account
              </span>
              <span className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                Role: fan
              </span>
            </div>
            <div className="text-xs space-y-0.5 tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              <div>
                Email: <code className="font-semibold">{DEMO_GUEST.email}</code>
              </div>
              <div>
                Password: <code className="font-semibold">{DEMO_GUEST.password}</code>
              </div>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={submitting}
              onClick={handleGuestLogin}
              className="w-full"
            >
              Sign in as Guest Fan
            </Button>
          </div>
        )}

        <div
          style={{ borderColor: 'var(--color-border)' }}
          className="mt-5 pt-4 border-t text-center"
        >
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setErrorMsg('');
            }}
            style={{ color: 'var(--color-primary)' }}
            className="kb-focus text-xs font-semibold min-h-[36px] px-2 cursor-pointer hover:underline"
          >
            {mode === 'login'
              ? "Don't have an account? Sign up"
              : 'Already have an account? Sign in'}
          </button>
        </div>
      </Card>
    </div>
  );
}
