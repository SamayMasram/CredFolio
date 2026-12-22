'use client';

import React, { useState } from 'react';
import { Certificate, UserProfile } from '@/types';
import { QrCodeModal } from '@/components/QrCodeModal';
import { ImageViewerModal } from '@/components/ImageViewerModal';
import { getInitials } from '@/lib/utils/format';
import {
  Award,
  CheckCircle2,
  Share2,
  QrCode,
  ExternalLink,
  Check,
  Eye,
} from 'lucide-react';

interface Props {
  profile: UserProfile;
  certificates: Certificate[];
}

export function PublicProfileClient({ profile, certificates }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isQrModalOpen, setIsQrModalOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [viewingImage, setViewingImage] = useState<{ url: string; title: string } | null>(null);
  const [avatarError, setAvatarError] = useState<boolean>(false);

  React.useEffect(() => {
    setAvatarError(false);
  }, [profile.avatar_url]);

  const categories = ['All', ...Array.from(new Set(certificates.map((c) => c.category || 'Other')))];

  const filteredCerts =
    selectedCategory === 'All'
      ? certificates
      : certificates.filter((c) => (c.category || 'Other') === selectedCategory);

  const profileUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `https://credfolio.app/${profile.username}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Profile Header Card */}
      <section className="bg-surface border border-rule rounded-panel p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-rule">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            {profile.avatar_url && !avatarError ? (
              <img
                key={profile.avatar_url}
                src={profile.avatar_url}
                alt={profile.full_name}
                onError={() => setAvatarError(true)}
                className="w-20 h-20 rounded-card object-cover border border-rule shrink-0 bg-surface"
              />
            ) : (
              <div className="w-20 h-20 rounded-card bg-accent text-accent-ink flex items-center justify-center font-bold text-2xl shrink-0">
                {getInitials(profile.full_name)}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-ink truncate">
                  {profile.full_name}
                </h1>
                <CheckCircle2
                  className="w-5 h-5 text-accent shrink-0"
                  aria-label="Verified profile"
                />
              </div>
              {profile.headline && (
                <p className="text-ink-2 font-semibold text-sm sm:text-base mt-0.5">
                  {profile.headline}
                </p>
              )}
              <p className="text-muted text-xs mt-1">credfolio.app/{profile.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className="flex-1 sm:flex-initial bg-surface border border-field-edge hover:bg-well text-ink text-xs px-3.5 py-2 rounded-control flex items-center justify-center gap-2 font-semibold transition-colors whitespace-nowrap"
            >
              <QrCode className="w-4 h-4 text-ink-2" aria-hidden="true" />
              <span>QR code</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex-1 sm:flex-initial bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs px-4 py-2 rounded-control flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {profile.bio && (
          <p className="mt-4 text-ink-2 text-sm leading-relaxed max-w-prose">
            {profile.bio}
          </p>
        )}
      </section>

      {/* Section Header and Category Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-accent" aria-hidden="true" />
          <h2 className="text-xl font-bold text-ink">Verified credentials</h2>
          <span className="text-sm text-muted tabular-nums">({certificates.length})</span>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors border whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-surface text-ink-2 hover:bg-well border-rule'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Certificate Grid */}
      {filteredCerts.length === 0 ? (
        <div className="bg-surface border border-rule rounded-panel p-12 text-center">
          <div className="w-12 h-12 bg-accent-soft text-accent rounded-card flex items-center justify-center mx-auto mb-4">
            <Award className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-ink">No verified credentials to display</h3>
          <p className="text-ink-2 text-xs max-w-sm mx-auto mt-1.5">
            This showcase does not have any certificates listed in this category yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCerts.map((cert) => (
            <article
              key={cert.id}
              className="bg-surface border border-rule hover:border-field-edge rounded-card p-5 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start gap-2 mb-3">
                  <span className="text-xs font-semibold bg-accent-soft text-accent px-2.5 py-0.5 rounded-full">
                    {cert.category || 'Credential'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {cert.file_url && (
                      <button
                        type="button"
                        onClick={() => setViewingImage({ url: cert.file_url!, title: cert.title })}
                        className="p-1.5 text-ink bg-well hover:bg-accent-soft rounded-control transition-colors"
                        aria-label={`View ${cert.title} document`}
                        title="View certificate"
                      >
                        <Eye className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                      </button>
                    )}
                    {cert.credential_url && (
                      <a
                        href={cert.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-muted hover:text-accent hover:bg-well rounded-control transition-colors"
                        aria-label={`Verify ${cert.title}`}
                        title="Verify credential"
                      >
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <h3 className="font-bold text-ink text-base leading-snug">{cert.title}</h3>
                <p className="text-ink-2 text-xs font-semibold mt-1">{cert.issuer}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-rule flex justify-between items-center text-xs text-muted tabular-nums">
                <span>Issued {cert.issue_date}</span>
                <span className="text-accent font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Verified</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <ImageViewerModal
        isOpen={!!viewingImage}
        onClose={() => setViewingImage(null)}
        imageUrl={viewingImage?.url || ''}
        title={viewingImage?.title || 'Certificate image'}
      />

      <QrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        url={profileUrl}
        title={`${profile.full_name} QR code`}
      />
    </div>
  );
}
