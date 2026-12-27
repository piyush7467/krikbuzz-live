import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Alert, Button, Card, Input } from '../../../components/ui';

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
      navigate('/');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-6">
      <Card className="p-6 sm:p-7">
        <h1 className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
          {mode === 'login' ? 'Sign in to Krikbuzz Live' : 'Create a fan account'}
        </h1>
        <p className="text-xs mt-1 mb-6" style={{ color: 'var(--color-text-secondary)' }}>
          {mode === 'login'
            ? 'Access over predictions and live fan chat.'
            : 'Public signup creates a fan account.'}
        </p>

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
