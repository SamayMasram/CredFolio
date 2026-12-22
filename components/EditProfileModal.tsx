'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  User,
  AlertCircle,
  Database,
  Loader2,
  Check,
  Save,
  Globe,
  EyeOff,
  Lock,
  Trash2,
} from 'lucide-react';
import { UserProfile, ProfileVisibility } from '@/types';
import { useAuth } from '@/lib/context/AuthContext';
import { api } from '@/lib/api/client';
import { getInitials } from '@/lib/utils/format';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (updates: Partial<UserProfile>) => Promise<void>;
  currentProfile?: UserProfile | null;
}

const PRESET_AVATARS = [
  { id: 'dp1', path: '/dp/dp1.png', label: 'Avatar 1' },
  { id: 'dp2', path: '/dp/dp2.png', label: 'Avatar 2' },
  { id: 'dp3', path: '/dp/dp3.png', label: 'Avatar 3' },
  { id: 'dp4', path: '/dp/dp4.png', label: 'Avatar 4' },
  { id: 'dp5', path: '/dp/dp5.png', label: 'Avatar 5' },
  { id: 'dp6', path: '/dp/dp6.png', label: 'Avatar 6' },
  { id: 'dp7', path: '/dp/dp7.png', label: 'Avatar 7' },
  { id: 'dp8', path: '/dp/dp8.png', label: 'Avatar 8' },
  { id: 'dp9', path: '/dp/dp9.png', label: 'Avatar 9' },
];

export function EditProfileModal({
  isOpen,
  onClose,
  onSave,
  currentProfile,
}: EditProfileModalProps) {
  const { profile: authProfile, updateProfile } = useAuth();
  const effectiveProfile = currentProfile !== undefined ? currentProfile : authProfile;

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [visibility, setVisibility] = useState<ProfileVisibility>('public');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<
    'valid' | 'taken' | 'invalid' | 'unchanged' | null
  >(null);
  const checkTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (effectiveProfile) {
      setFullName(effectiveProfile.full_name || '');
      setUsername(effectiveProfile.username || '');
      setHeadline(effectiveProfile.headline || '');
      setBio(effectiveProfile.bio || '');
      setAvatarUrl(effectiveProfile.avatar_url || '');
      setVisibility(effectiveProfile.visibility || 'public');
      setSuccessMsg('');
      setError('');
      setUsernameStatus('unchanged');
    }
  }, [effectiveProfile, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleUsernameChange = (val: string) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    setUsername(clean);
    setError('');

    if (checkTimeoutRef.current) {
      clearTimeout(checkTimeoutRef.current);
    }

    if (!clean || clean.length < 3) {
      setUsernameStatus('invalid');
      return;
    }

    if (effectiveProfile && clean === effectiveProfile.username?.toLowerCase()) {
      setUsernameStatus('unchanged');
      return;
    }

    setIsCheckingUsername(true);
    checkTimeoutRef.current = setTimeout(async () => {
      try {
        const available = await api.checkUsernameAvailability(clean, effectiveProfile?.uid);
        setUsernameStatus(available ? 'valid' : 'taken');
      } catch {
        setUsernameStatus('valid');
      } finally {
        setIsCheckingUsername(false);
      }
    }, 400);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError('');
    setSuccessMsg('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to upload avatar');
      }

      setAvatarUrl(data.url);
      setSuccessMsg('Profile picture uploaded.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      console.error('Avatar upload error:', err);
      setError(err.message || 'Avatar upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedName = fullName.trim();
    const cleanUsername = username.trim().toLowerCase();

    if (!trimmedName) {
      setError('Full name is required');
      return;
    }

    if (!cleanUsername || cleanUsername.length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }

    if (usernameStatus === 'taken') {
      setError('Username is already taken by another user');
      return;
    }

    setSaving(true);
    try {
      const updates: Partial<UserProfile> = {
        full_name: trimmedName,
        username: cleanUsername,
        headline: headline.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl.trim() || undefined,
        visibility,
      };

      if (onSave) {
        await onSave(updates);
      } else {
        await updateProfile(updates);
      }

      setSuccessMsg('Profile changes saved.');
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err: any) {
      console.error('Error saving profile:', err);
      setError(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const previewInitials = getInitials(fullName || 'User Profile');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim"
    >
      <div className="bg-surface rounded-panel p-6 sm:p-8 max-w-xl w-full shadow-modal relative max-h-screen overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile editor"
          className="absolute top-4 right-4 p-2 text-muted hover:text-ink hover:bg-well rounded-full transition-colors"
          title="Close (Esc)"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <span className="bg-accent-soft text-accent p-2.5 rounded-control inline-flex items-center justify-center">
            <User className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h3 id="edit-profile-title" className="text-xl font-bold text-ink">
              Edit profile
            </h3>
            <p className="text-muted text-xs">
              Updates appear on your public showcase page.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 bg-danger-soft text-danger text-xs font-semibold p-3 rounded-control flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 bg-accent-soft text-accent text-xs font-semibold p-3 rounded-control flex items-center gap-2.5">
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Live Showcase Preview */}
        <div className="mb-5 bg-well p-4 rounded-card border border-rule">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted">Showcase preview</span>
            <span className="text-xs font-semibold text-ink-2 bg-surface px-2.5 py-0.5 rounded-full flex items-center gap-1 capitalize">
              {visibility === 'public' && <Globe className="w-3 h-3 text-accent" aria-hidden="true" />}
              {visibility === 'unlisted' && <EyeOff className="w-3 h-3 text-muted" aria-hidden="true" />}
              {visibility === 'private' && <Lock className="w-3 h-3 text-ink" aria-hidden="true" />}
              <span>{visibility}</span>
            </span>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-control bg-accent text-accent-ink overflow-hidden flex items-center justify-center font-bold text-lg shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar preview" className="w-full h-full object-cover" />
              ) : (
                <span>{previewInitials}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-base font-bold text-ink truncate leading-snug">
                {fullName.trim() || 'Your name'}
              </h4>
              <p className="text-xs text-ink-2 truncate">
                {headline.trim() || 'Professional headline'}
              </p>
              <p className="text-xs text-muted truncate mt-0.5">
                credfolio.app/{username || 'username'}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            className="hidden"
          />

          <div className="bg-well p-4 rounded-card">
            <div className="flex items-center justify-between mb-3 gap-2">
              <span className="text-xs font-semibold text-ink-2">Profile picture</span>
              <div className="flex items-center gap-2">
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="text-xs font-semibold text-danger hover:underline flex items-center gap-1 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Use initials</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold text-ink bg-surface hover:bg-accent-soft px-3 py-1.5 rounded-control border border-field-edge flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none text-accent" aria-hidden="true" />
                      <span>Uploading…</span>
                    </>
                  ) : (
                    <>
                      <Database className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                      <span>Upload photo</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-9 gap-2">
              {PRESET_AVATARS.map((avatar) => {
                const isSelected = avatarUrl === avatar.path;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => {
                      setAvatarUrl(avatar.path);
                      setError('');
                    }}
                    className={`relative rounded-control overflow-hidden border-2 transition-colors aspect-square ${
                      isSelected
                        ? 'border-accent ring-2 ring-accent-ring'
                        : 'border-rule hover:border-field-edge bg-surface'
                    }`}
                    title={avatar.label}
                  >
                    <img
                      src={avatar.path}
                      alt={avatar.label}
                      className="w-full h-full object-cover"
                    />
                    {isSelected && (
                      <div className="absolute inset-0 bg-scrim flex items-center justify-center">
                        <Check className="w-4 h-4 text-accent-ink stroke-[3]" aria-hidden="true" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-full-name" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Full name *
              </label>
              <input
                id="profile-full-name"
                type="text"
                required
                placeholder="e.g. Alex Johnson"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="profile-username" className="text-xs font-semibold text-ink-2">
                  Username *
                </label>
                {isCheckingUsername ? (
                  <span className="text-xs text-muted flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    <span>Checking…</span>
                  </span>
                ) : usernameStatus === 'valid' ? (
                  <span className="text-xs text-accent font-semibold flex items-center gap-0.5">
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>Available</span>
                  </span>
                ) : usernameStatus === 'taken' ? (
                  <span className="text-xs text-danger font-semibold">Taken</span>
                ) : null}
              </div>
              <input
                id="profile-username"
                type="text"
                required
                placeholder="username"
                value={username}
                onChange={(e) => handleUsernameChange(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-control border text-sm font-semibold transition-colors bg-surface ${
                  usernameStatus === 'taken'
                    ? 'border-danger bg-danger-soft text-danger'
                    : usernameStatus === 'valid'
                    ? 'border-accent text-ink'
                    : 'border-field-edge text-ink focus-visible:border-accent'
                }`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-headline" className="block text-xs font-semibold text-ink-2 mb-1.5">
              Headline
            </label>
            <input
              id="profile-headline"
              type="text"
              placeholder="e.g. Senior Cloud Architect | AWS and GCP Certified"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="profile-bio" className="text-xs font-semibold text-ink-2">
                Short bio
              </label>
              <span className="text-xs text-muted tabular-nums">{bio.length}/350</span>
            </div>
            <textarea
              id="profile-bio"
              rows={3}
              maxLength={350}
              placeholder="Brief overview of your experience, skills, and certifications…"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted resize-none focus-visible:border-accent"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-ink-2 mb-2">
              Profile visibility
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setVisibility('public')}
                className={`px-3 py-2.5 rounded-control border text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  visibility === 'public'
                    ? 'border-accent bg-accent-soft text-ink'
                    : 'border-rule hover:border-field-edge bg-surface text-ink-2'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span>Public</span>
              </button>

              <button
                type="button"
                onClick={() => setVisibility('unlisted')}
                className={`px-3 py-2.5 rounded-control border text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  visibility === 'unlisted'
                    ? 'border-accent bg-accent-soft text-ink'
                    : 'border-rule hover:border-field-edge bg-surface text-ink-2'
                }`}
              >
                <EyeOff className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span>Unlisted</span>
              </button>

              <button
                type="button"
                onClick={() => setVisibility('private')}
                className={`px-3 py-2.5 rounded-control border text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  visibility === 'private'
                    ? 'border-accent bg-accent-soft text-ink'
                    : 'border-rule hover:border-field-edge bg-surface text-ink-2'
                }`}
              >
                <Lock className="w-3.5 h-3.5 text-ink" aria-hidden="true" />
                <span>Private</span>
              </button>
            </div>
            <p className="text-xs text-muted mt-2">
              {visibility === 'public'
                ? 'Visible and indexable on your public link.'
                : visibility === 'unlisted'
                ? 'Accessible only to people with your direct link.'
                : 'Hidden from all public viewers.'}
            </p>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-surface hover:bg-well text-ink font-semibold text-sm py-2.5 rounded-control border border-field-edge transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || isCheckingUsername || usernameStatus === 'taken'}
              className="flex-1 bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-sm py-2.5 rounded-control transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>Save profile</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
