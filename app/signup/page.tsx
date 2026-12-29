'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase/client';
import { api } from '@/lib/api/client';
import { Navbar } from '@/components/Navbar';
import { Award, Check, AlertCircle, ArrowRight } from 'lucide-react';
import { formatFirebaseAuthError, useAuth } from '@/lib/context/AuthContext';

export default function SignupPage() {
  const router = useRouter();
  const {
    user,
    loading: authLoading,
    authError,
    clearAuthError,
    loginWithGoogle,
    refreshProfile,
  } = useAuth();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [headline, setHeadline] = useState('');

  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [isLoopbackIp, setIsLoopbackIp] = useState(false);
  const [localhostUrl, setLocalhostUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname === '127.0.0.1') {
      setIsLoopbackIp(true);
      const port = window.location.port ? `:${window.location.port}` : '';
      setLocalhostUrl(`${window.location.protocol}//localhost${port}${window.location.pathname}`);
    }
  }, []);

  useEffect(() => {
    if (authError) {
      setError(authError);
    }
  }, [authError]);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/dashboard');
    }
  }, [authLoading, user, router]);

  const handleUsernameChange = async (val: string) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9_]/g, '');
    setUsername(clean);
    if (clean.length < 3) {
      setUsernameAvailable(null);
      return;
    }
    setCheckingUsername(true);
    try {
      const avail = await api.checkUsernameAvailability(clean);
      setUsernameAvailable(avail);
    } catch {
      setUsernameAvailable(true);
    } finally {
      setCheckingUsername(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    clearAuthError();

    if (!username || username.length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }

    if (usernameAvailable === false) {
      setError('Username is already taken');
      return;
    }

    setLoading(true);

    try {
      const userCred = await createUserWithEmailAndPassword(auth, email.trim(), password);

      await api.createProfile({
        uid: userCred.user.uid,
        username,
        full_name: fullName.trim(),
        headline: headline.trim() || 'Credential showcase',
        visibility: 'public',
      });

      await refreshProfile();
      router.push('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(formatFirebaseAuthError(err, 'signup'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleContinue = async () => {
    setError('');
    clearAuthError();
    setGoogleLoading(true);

    try {
      const mode = await loginWithGoogle();
      if (mode === 'popup') {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err?.message || 'Google sign-in failed');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-surface border border-rule rounded-panel p-6 sm:p-8 max-w-md w-full my-8">
          <div className="text-center mb-6">
            <div className="w-11 h-11 bg-accent text-accent-ink rounded-control flex items-center justify-center mx-auto mb-3">
              <Award className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-ink">Create your CredFolio</h1>
            <p className="text-muted text-xs mt-1">
              Build your public credential showcase page in minutes.
            </p>
          </div>

          {error && (
            <div className="mb-5 bg-danger-soft text-danger text-xs font-semibold p-3 rounded-control space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
              {isLoopbackIp && localhostUrl && error.includes('127.0.0.1') && (
                <a
                  href={localhostUrl}
                  className="inline-block underline font-bold text-danger"
                >
                  Open {localhostUrl}
                </a>
              )}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label htmlFor="signup-name" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Full name *
              </label>
              <input
                id="signup-name"
                type="text"
                required
                placeholder="Alex Johnson"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
              />
            </div>

            <div>
              <label htmlFor="signup-username" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Username *
              </label>
              <div className="relative">
                <input
                  id="signup-username"
                  type="text"
                  required
                  placeholder="alexjohnson"
                  value={username}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink font-semibold lowercase placeholder:text-muted focus-visible:border-accent"
                />
                {checkingUsername && (
                  <span className="absolute right-3 top-3 text-xs text-muted">
                    Checking…
                  </span>
                )}
                {!checkingUsername && usernameAvailable === true && (
                  <span className="absolute right-3 top-3 text-xs text-accent font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" /> Available
                  </span>
                )}
                {!checkingUsername && usernameAvailable === false && (
                  <span className="absolute right-3 top-3 text-xs text-danger font-semibold">
                    Taken
                  </span>
                )}
              </div>
              <p className="text-xs text-muted mt-1.5">
                Your link:{' '}
                <span className="font-semibold text-ink">
                  credfolio.app/{username || 'username'}
                </span>
              </p>
            </div>

            <div>
              <label htmlFor="signup-headline" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Headline
              </label>
              <input
                id="signup-headline"
                type="text"
                placeholder="e.g. Senior Cloud Engineer"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Email address *
              </label>
              <input
                id="signup-email"
                type="email"
                required
                placeholder="alex@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Password *
              </label>
              <input
                id="signup-password"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
              />
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full mt-2 bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-sm py-2.5 rounded-control transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <span>{loading ? 'Creating account…' : 'Create your link'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-rule" />
            </div>
            <span className="relative bg-surface px-3 text-xs text-muted">or</span>
          </div>

          <button
            type="button"
            disabled={loading || googleLoading}
            onClick={handleGoogleContinue}
            className="w-full bg-surface hover:bg-well text-ink font-semibold text-xs py-2.5 rounded-control border border-field-edge flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{googleLoading ? 'Continuing with Google…' : 'Continue with Google'}</span>
          </button>

          <p className="text-center text-xs text-muted mt-6">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-accent hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
