'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/lib/context/AuthContext';
import { Certificate, ProfileVisibility } from '@/types';
import { AddCertificateModal } from '@/components/AddCertificateModal';
import { EditProfileModal } from '@/components/EditProfileModal';
import { ImageViewerModal } from '@/components/ImageViewerModal';
import { QrCodeModal } from '@/components/QrCodeModal';
import { AmbientTheme } from '@/components/AmbientTheme';
import { api } from '@/lib/api/client';
import { getInitials, formatDisplayName } from '@/lib/utils/format';
import {
  Award,
  Plus,
  Share2,
  QrCode,
  Globe,
  Lock,
  EyeOff,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Check,
  Eye,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, profile, updateProfile, loading: authLoading } = useAuth();

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loadingCerts, setLoadingCerts] = useState(true);
  const [visibility, setVisibility] = useState<ProfileVisibility>('public');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [viewingImage, setViewingImage] = useState<{ url: string; title: string } | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [editingCert, setEditingCert] = useState<Certificate | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const displayName = formatDisplayName(profile?.full_name, user?.email);
  const initials = getInitials(displayName);

  useEffect(() => {
    setAvatarError(false);
  }, [profile?.avatar_url]);

  const activeUsername =
    profile?.username ||
    (user?.email ? user.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase() : 'user');
  const profileUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/${activeUsername}`
      : `https://credfolio.app/${activeUsername}`;

  useEffect(() => {
    if (profile?.visibility) {
      setVisibility(profile.visibility);
    }

    const activeUid = profile?.uid || user?.uid || (activeUsername ? `uid-${activeUsername}` : 'demo-user');

    try {
      const cached = localStorage.getItem(`credfolio_certs_${activeUsername}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCertificates(parsed);
        }
      }
    } catch {}

    if (activeUid) {
      setLoadingCerts(true);
      api
        .getCertificates(activeUid)
        .then((fetched) => {
          if (fetched && Array.isArray(fetched)) {
            setCertificates(fetched);
            try {
              localStorage.setItem(`credfolio_certs_${activeUsername}`, JSON.stringify(fetched));
            } catch {}
          }
          setLoadingCerts(false);
        })
        .catch(() => setLoadingCerts(false));
    } else if (!authLoading) {
      setLoadingCerts(false);
    }
  }, [profile, user, authLoading, activeUsername]);

  if (authLoading || ((profile?.uid || user?.uid) && loadingCerts)) {
    return (
      <div className="min-h-screen bg-paper flex flex-col font-sans">
        <Navbar />
        <div className="w-full h-1 bg-well overflow-hidden">
          <div className="h-full bg-accent w-1/3 motion-safe:animate-pulse" />
        </div>

        <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full motion-safe:animate-pulse">
          <div className="bg-surface border border-rule rounded-panel p-6 sm:p-8 mb-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-card bg-well" />
                <div className="space-y-2">
                  <div className="h-5 bg-well rounded-control w-40" />
                  <div className="h-4 bg-well rounded-control w-56" />
                  <div className="h-3 bg-well rounded-control w-32" />
                </div>
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="h-9 bg-well rounded-control w-32" />
                <div className="h-9 bg-well rounded-control w-24" />
                <div className="h-9 bg-accent-soft rounded-control w-32" />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mb-6">
            <div className="h-6 bg-well rounded-control w-56" />
            <div className="h-9 bg-accent-soft rounded-control w-36" />
          </div>

          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-surface border border-rule rounded-card p-5 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-4 h-8 bg-well rounded-control" />
                  <div className="space-y-2">
                    <div className="h-4 bg-well rounded-control w-24" />
                    <div className="h-5 bg-well rounded-control w-64" />
                    <div className="h-3 bg-well rounded-control w-36" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-well rounded-control" />
                  <div className="w-8 h-8 bg-well rounded-control" />
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  const handleVisibilityChange = async (newVis: ProfileVisibility) => {
    setVisibility(newVis);
    if (profile?.uid) {
      try {
        await api.updateProfile(profile.uid, { visibility: newVis });
      } catch (err) {
        console.error('Failed to update visibility:', err);
      }
    }
  };

  const handleCopyLink = () => {
    if (!activeUsername) return;
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveCert = async (certData: Partial<Certificate>) => {
    const userUid = profile?.uid || user?.uid;
    if (!userUid) {
      alert('You must be signed in to save certificates.');
      return;
    }

    if (editingCert) {
      try {
        const updated = await api.updateCertificate(editingCert.id, certData);
        setCertificates((prev) => {
          const newList = prev.map((c) => (c.id === editingCert.id ? updated : c));
          try {
            localStorage.setItem(`credfolio_certs_${activeUsername}`, JSON.stringify(newList));
          } catch {}
          return newList;
        });
      } catch (err) {
        console.error('Failed to update certificate in database:', err);
        alert('Failed to update certificate in database.');
      }
    } else {
      try {
        const created = await api.createCertificate({
          profile_id: userUid,
          title: certData.title || 'Untitled Certificate',
          issuer: certData.issuer || 'Issuer',
          issue_date: certData.issue_date || new Date().toISOString().split('T')[0],
          expiry_date: certData.expiry_date || null,
          credential_url: certData.credential_url || null,
          file_url: certData.file_url || null,
          type: certData.type || 'certificate',
          category: certData.category || 'Other',
          is_featured: false,
          sort_order: certificates.length,
        });
        setCertificates((prev) => {
          const newList = [...prev, created];
          try {
            localStorage.setItem(`credfolio_certs_${activeUsername}`, JSON.stringify(newList));
          } catch {}
          return newList;
        });
      } catch (err) {
        console.error('Failed to create certificate in database:', err);
        alert('Failed to save certificate to database.');
      }
    }
  };

  const handleDeleteCert = async (id: string) => {
    if (confirm('Are you sure you want to delete this credential?')) {
      try {
        await api.deleteCertificate(id);
      } catch (err) {
        console.warn('API delete failed, updating local state:', err);
      }
      setCertificates((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === certificates.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...certificates];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    const reorderedItems = updated.map((item, idx) => ({ id: item.id, sort_order: idx }));
    setCertificates(updated);

    try {
      await api.reorderCertificates(reorderedItems);
    } catch (err) {
      console.warn('API reorder failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col font-sans">
      <AmbientTheme imageUrl={profile?.avatar_url} />
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full">
        {/* Profile Control Card */}
        <section className="bg-surface border border-rule rounded-panel p-6 sm:p-8 mb-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              {profile?.avatar_url && !avatarError ? (
                <img
                  key={profile.avatar_url}
                  src={profile.avatar_url}
                  alt={displayName}
                  onError={() => setAvatarError(true)}
                  className="w-16 h-16 rounded-card object-cover border border-rule shrink-0 bg-surface"
                />
              ) : (
                <div className="w-16 h-16 rounded-card bg-accent text-accent-ink flex items-center justify-center font-bold text-xl shrink-0">
                  {initials}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold text-ink">{displayName}</h1>
                  <button
                    type="button"
                    onClick={() => setIsEditProfileOpen(true)}
                    className="px-2.5 py-1 text-ink bg-surface hover:bg-well border border-field-edge rounded-control transition-colors text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
                    title="Edit profile and photo"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-ink-2" aria-hidden="true" />
                    <span>Edit profile</span>
                  </button>
                </div>

                <p className="text-ink-2 text-sm mt-0.5">
                  {profile?.headline || 'Credential showcase'}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold text-ink-2 bg-well px-2.5 py-1 rounded-control">
                    {profileUrl}
                  </span>
                  <Link
                    href={`/${activeUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-accent hover:underline flex items-center gap-1 whitespace-nowrap"
                    title="View public profile page"
                  >
                    <span>View public showcase</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {profile?.bio && (
                  <p className="mt-3 text-ink-2 text-sm leading-relaxed max-w-2xl">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>

            {/* Share and Visibility Controls */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto shrink-0">
              <div
                role="group"
                aria-label="Profile visibility"
                className="bg-well p-1 rounded-control inline-flex items-center gap-1 text-xs font-semibold"
              >
                <button
                  type="button"
                  onClick={() => handleVisibilityChange('public')}
                  className={`px-3 py-1.5 rounded-control flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    visibility === 'public'
                      ? 'bg-surface text-ink shadow-raised'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                  <span>Public</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleVisibilityChange('unlisted')}
                  className={`px-3 py-1.5 rounded-control flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    visibility === 'unlisted'
                      ? 'bg-surface text-ink shadow-raised'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Unlisted</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleVisibilityChange('private')}
                  className={`px-3 py-1.5 rounded-control flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    visibility === 'private'
                      ? 'bg-surface text-ink shadow-raised'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Private</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsQrModalOpen(true)}
                className="bg-surface border border-field-edge hover:bg-well text-ink font-semibold text-xs px-3.5 py-2 rounded-control flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <QrCode className="w-4 h-4 text-ink-2" aria-hidden="true" />
                <span>QR code</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs px-4 py-2 rounded-control flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    <span>Copy link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Certificates Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-ink flex items-center gap-2">
              <Award className="w-5 h-5 text-accent" aria-hidden="true" />
              <span>Your certificates and badges</span>
              <span className="text-sm font-normal text-muted tabular-nums">
                ({certificates.length})
              </span>
            </h2>
            <p className="text-muted text-xs mt-1">
              Reorder, edit, or inspect the credentials shown on your public showcase.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingCert(null);
              setIsAddModalOpen(true);
            }}
            className="bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs px-4 py-2.5 rounded-control flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add credential</span>
          </button>
        </div>

        {/* Certificate List */}
        {certificates.length === 0 ? (
          <div className="bg-surface border border-rule rounded-panel p-12 text-center">
            <div className="w-12 h-12 bg-accent-soft text-accent rounded-card flex items-center justify-center mx-auto mb-4">
              <Award className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-ink">No certificates added yet</h3>
            <p className="text-ink-2 text-xs max-w-sm mx-auto mt-1.5 mb-6 leading-relaxed">
              Add your AWS, Google, Coursera, or university certificates to build your shareable page.
            </p>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs px-5 py-2.5 rounded-control transition-colors whitespace-nowrap"
            >
              Add certificate
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {certificates.map((cert, index) => (
              <div
                key={cert.id}
                className="bg-surface border border-rule hover:border-field-edge rounded-card p-5 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="flex flex-col items-center gap-1 text-muted pt-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMove(index, 'up')}
                      disabled={index === 0}
                      aria-label={`Move ${cert.title} up`}
                      className="p-1 rounded-control hover:text-ink hover:bg-well disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                      title="Move up"
                    >
                      <ArrowUp className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(index, 'down')}
                      disabled={index === certificates.length - 1}
                      aria-label={`Move ${cert.title} down`}
                      className="p-1 rounded-control hover:text-ink hover:bg-well disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                      title="Move down"
                    >
                      <ArrowDown className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-xs font-semibold bg-accent-soft text-accent px-2.5 py-0.5 rounded-full">
                        {cert.category || 'Credential'}
                      </span>
                      {cert.type === 'badge' && (
                        <span className="text-xs font-semibold bg-well text-ink-2 px-2.5 py-0.5 rounded-full">
                          Badge
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-ink text-base">{cert.title}</h3>
                    <p className="text-ink-2 text-xs font-semibold mt-0.5">{cert.issuer}</p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted tabular-nums mt-2">
                      <span>Issued {cert.issue_date}</span>
                      {cert.credential_url && (
                        <a
                          href={cert.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent font-semibold hover:underline flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>Verification link</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {cert.file_url && (
                    <button
                      type="button"
                      onClick={() => setViewingImage({ url: cert.file_url!, title: cert.title })}
                      className="px-3 py-2 text-ink bg-well hover:bg-accent-soft rounded-control transition-colors font-semibold flex items-center gap-1.5 text-xs whitespace-nowrap"
                      title="View certificate file"
                    >
                      <Eye className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span>View</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCert(cert);
                      setIsAddModalOpen(true);
                    }}
                    aria-label={`Edit ${cert.title}`}
                    className="p-2 text-ink-2 hover:text-ink hover:bg-well rounded-control transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCert(cert.id)}
                    aria-label={`Delete ${cert.title}`}
                    className="p-2 text-muted hover:text-danger hover:bg-danger-soft rounded-control transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <AddCertificateModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingCert(null);
        }}
        onSave={handleSaveCert}
        initialData={editingCert}
      />

      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        onSave={async (updates) => {
          await updateProfile(updates);
          if (updates.visibility) {
            setVisibility(updates.visibility);
          }
        }}
      />

      <ImageViewerModal
        isOpen={!!viewingImage}
        onClose={() => setViewingImage(null)}
        imageUrl={viewingImage?.url || ''}
        title={viewingImage?.title || 'Certificate preview'}
      />

      <QrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        url={profileUrl}
        title={`${displayName} QR code`}
      />
    </div>
  );
}
