'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  User as FirebaseUser,
  signOut as firebaseSignOut,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase/client';
import { UserProfile, ProfileVisibility } from '@/types';
import { api } from '@/lib/api/client';
import { formatDisplayName } from '@/lib/utils/format';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  authError: string;
  clearAuthError: () => void;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<'popup' | 'redirect'>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  authError: '',
  clearAuthError: () => {},
  logout: async () => {},
  loginWithGoogle: async () => 'popup',
  refreshProfile: async () => {},
  updateProfile: async () => {},
});

function buildBaseUsername(email?: string | null, displayName?: string | null, uid?: string): string {
  const emailLocal = email?.split('@')[0] || '';
  const cleaned = (emailLocal || displayName || '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();

  if (cleaned.length >= 3) {
    return cleaned.slice(0, 24);
  }

  const suffix = (uid || 'user').replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 6);
  const padded = `${cleaned}user${suffix}`;
  return padded.slice(0, Math.max(3, Math.min(padded.length, 24)));
}

export function formatFirebaseAuthError(err: any, mode: 'google' | 'email' | 'signup' = 'email'): string {
  const code = err?.code || '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      if (host === '127.0.0.1') {
        return 'Firebase rejected 127.0.0.1 as an unauthorized domain. Open http://localhost:3000 instead, or add 127.0.0.1 to Authorized domains in Firebase Authentication.';
      }
      return `Firebase rejected "${host || 'this domain'}" as an unauthorized domain. Add it under Authentication -> Settings -> Authorized domains in the Firebase Console.`;
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled before completion.';
    case 'auth/operation-not-allowed':
      return mode === 'google'
        ? 'Google sign-in is disabled for this Firebase project. Enable Google under Authentication -> Sign-in method.'
        : 'Email/password authentication is disabled for this Firebase project.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase Authentication. Check your connection and try again.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. If you signed up with Google, use “Sign in with Google” below.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Wait a moment before trying again.';
    case 'auth/email-already-in-use':
      return 'This email is already registered. Sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    default:
      if (mode === 'google') {
        return err?.message || 'Google sign-in failed. Please try again.';
      }
      if (mode === 'signup') {
        return err?.message || 'Failed to create account.';
      }
      return err?.message || 'Sign-in failed. Please check your credentials and try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string>('');
  const inFlightProfileRef = useRef<Map<string, Promise<UserProfile | null>>>(new Map());

  const clearAuthError = useCallback(() => {
    setAuthError('');
  }, []);

  const cacheProfile = useCallback((prof: UserProfile) => {
    try {
      localStorage.setItem(`credfolio_profile_${prof.uid}`, JSON.stringify(prof));
      if (prof.username) {
        localStorage.setItem(`credfolio_profile_${prof.username}`, JSON.stringify(prof));
      }
    } catch {}
  }, []);

  const ensureProfileForUser = useCallback(
    async (currentUser: FirebaseUser): Promise<UserProfile | null> => {
      const uid = currentUser.uid;
      const existingPromise = inFlightProfileRef.current.get(uid);
      if (existingPromise) {
        return existingPromise;
      }

      const task = (async (): Promise<UserProfile | null> => {
        const defaultName = formatDisplayName(currentUser.displayName, currentUser.email);

        try {
          const cached = localStorage.getItem(`credfolio_profile_${uid}`);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && parsed.uid === uid) {
              setProfile((prev) => prev || parsed);
            }
          }
        } catch {}

        try {
          const existing = await api.getProfileByUid(uid);
          if (existing && existing.uid) {
            setProfile(existing);
            cacheProfile(existing);
            return existing;
          }

          const baseUsername = buildBaseUsername(currentUser.email, currentUser.displayName, uid);
          let candidate = baseUsername;
          let counter = 1;

          while (counter <= 10) {
            const available = await api.checkUsernameAvailability(candidate, uid);
            if (available) break;
            candidate = `${baseUsername}${counter}`;
            counter += 1;
          }

          const newProfData: Partial<UserProfile> & {
            uid: string;
            username: string;
            full_name: string;
          } = {
            uid,
            username: candidate,
            full_name: defaultName,
            headline: 'Credential showcase',
            bio: '',
            avatar_url: currentUser.photoURL || undefined,
            visibility: 'public' as ProfileVisibility,
          };

          try {
            const created = await api.createProfile(newProfData);
            const finalProfile: UserProfile = created || {
              ...newProfData,
              visibility: 'public',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
            setProfile(finalProfile);
            cacheProfile(finalProfile);
            return finalProfile;
          } catch {
            const fallbackProfile: UserProfile = {
              ...newProfData,
              visibility: 'public',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
            setProfile(fallbackProfile);
            cacheProfile(fallbackProfile);
            return fallbackProfile;
          }
        } catch (error) {
          console.warn('Could not sync user profile, using auth fallback:', error);
          const fallbackProfile: UserProfile = {
            uid,
            username: buildBaseUsername(currentUser.email, currentUser.displayName, uid),
            full_name: defaultName,
            headline: 'Credential showcase',
            bio: '',
            avatar_url: currentUser.photoURL || undefined,
            visibility: 'public',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setProfile((prev) => prev || fallbackProfile);
          return fallbackProfile;
        } finally {
          inFlightProfileRef.current.delete(uid);
        }
      })();

      inFlightProfileRef.current.set(uid, task);
      return task;
    },
    [cacheProfile]
  );

  useEffect(() => {
    let active = true;

    getRedirectResult(auth)
      .then(async (redirectResult) => {
        if (active && redirectResult?.user) {
          setUser(redirectResult.user);
          await ensureProfileForUser(redirectResult.user);
        }
      })
      .catch((err) => {
        if (active) {
          setAuthError(formatFirebaseAuthError(err, 'google'));
        }
      });

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!active) return;
      setUser(currentUser);
      if (currentUser) {
        await ensureProfileForUser(currentUser);
      } else {
        setProfile(null);
      }
      if (active) {
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [ensureProfileForUser]);

  const logout = async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setProfile(null);
  };

  const loginWithGoogle = async (): Promise<'popup' | 'redirect'> => {
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        setUser(result.user);
        await ensureProfileForUser(result.user);
      }
      return 'popup';
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-browser'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return 'redirect';
      }
      throw new Error(formatFirebaseAuthError(err, 'google'));
    }
  };

  const refreshProfile = async () => {
    const current = auth.currentUser || user;
    if (current) {
      inFlightProfileRef.current.delete(current.uid);
      await ensureProfileForUser(current);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const uid = profile?.uid || user?.uid;
    if (!uid) {
      throw new Error('You must be signed in to update your profile.');
    }

    setProfile((prev) => (prev ? { ...prev, ...updates } : null));

    if (profile) {
      cacheProfile({ ...profile, ...updates });
    }

    try {
      const updated = await api.updateProfile(uid, updates);
      if (updated) {
        setProfile(updated);
        cacheProfile(updated);
      }
    } catch (err) {
      console.error('Backend profile update failed:', err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        authError,
        clearAuthError,
        logout,
        loginWithGoogle,
        refreshProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
