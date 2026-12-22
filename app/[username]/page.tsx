'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Certificate, UserProfile } from '@/types';
import { ShieldCheck, UserX, ArrowRight } from 'lucide-react';
import { PublicProfileClient } from './PublicProfileClient';
import { AmbientTheme } from '@/components/AmbientTheme';
import { api } from '@/lib/api/client';

interface Props {
  params: { username: string };
}

export default function PublicProfilePage({ params }: Props) {
  const username = params.username.toLowerCase();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPrivate, setIsPrivate] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function loadPublicData() {
      setLoading(true);

      let localCerts: Certificate[] = [];
      try {
        const cached = localStorage.getItem(`credfolio_certs_${username}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            localCerts = parsed;
            setCertificates(parsed);
          }
        }
      } catch {}

      try {
        const data = await api.getPublicProfile(username);
        if (data.isPrivate) {
          setIsPrivate(true);
          setProfile(data.profile);
        } else {
          setProfile(data.profile);
          if (data.certificates && data.certificates.length > 0) {
            setCertificates(data.certificates);
            try {
              localStorage.setItem(`credfolio_certs_${username}`, JSON.stringify(data.certificates));
            } catch {}
          } else if (localCerts.length > 0) {
            setCertificates(localCerts);
          } else {
            setCertificates([]);
          }
        }
      } catch (err) {
        console.warn('Failed to load profile:', err);
        if (localCerts.length > 0) {
          setCertificates(localCerts);
        } else {
          setNotFound(true);
        }
      } finally {
        setLoading(false);
      }
    }

    loadPublicData();
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-paper flex flex-col font-sans">
        <Navbar />
        <div className="w-full h-1 bg-well overflow-hidden">
          <div className="h-full bg-accent w-1/3 motion-safe:animate-pulse" />
        </div>

        <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-10 w-full motion-safe:animate-pulse">
          <div className="bg-surface border border-rule rounded-panel p-6 sm:p-8 mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-rule">
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 bg-well rounded-card shrink-0" />
                <div className="space-y-2.5 flex-1">
                  <div className="h-6 bg-well rounded-control w-48" />
                  <div className="h-4 bg-well rounded-control w-64" />
                  <div className="h-3 bg-well rounded-control w-32" />
                </div>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="h-9 bg-well rounded-control w-24" />
                <div className="h-9 bg-accent-soft rounded-control w-28" />
              </div>
            </div>
            <div className="mt-4 h-4 bg-well rounded-control w-full max-w-2xl" />
          </div>

          <div className="flex justify-between items-center mb-6">
            <div className="h-6 bg-well rounded-control w-48" />
            <div className="flex gap-2">
              <div className="h-8 bg-well rounded-full w-16" />
              <div className="h-8 bg-well rounded-full w-16" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-surface border border-rule rounded-card p-5 h-48 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="h-4 bg-well rounded-full w-20" />
                  <div className="h-5 bg-well rounded-control w-3/4" />
                  <div className="h-3 bg-well rounded-control w-1/2" />
                </div>
                <div className="pt-4 border-t border-rule flex justify-between">
                  <div className="h-3 bg-well rounded-control w-24" />
                  <div className="h-4 bg-accent-soft rounded-control w-16" />
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-screen bg-paper flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="bg-surface border border-rule rounded-panel p-8 max-w-md w-full text-center">
            <div className="w-14 h-14 bg-well text-ink-2 rounded-card flex items-center justify-center mx-auto mb-4">
              <UserX className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-ink">Profile not found</h1>
            <p className="text-ink-2 text-xs mt-2 mb-6 leading-relaxed">
              The username{' '}
              <code className="bg-well px-1.5 py-0.5 rounded text-ink font-semibold">
                /{username}
              </code>{' '}
              does not exist or has not been registered.
            </p>
            <Link
              href="/signup"
              className="bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs px-5 py-2.5 rounded-control transition-colors inline-block whitespace-nowrap"
            >
              Claim this link
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (isPrivate) {
    return (
      <div className="min-h-screen bg-paper flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="bg-surface border border-rule rounded-panel p-8 max-w-md w-full text-center">
            <div className="w-14 h-14 bg-well text-ink-2 rounded-card flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-ink">Private profile</h1>
            <p className="text-ink-2 text-xs mt-2 leading-relaxed">
              This credential showcase is private and visible only to its owner.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col font-sans">
      <AmbientTheme imageUrl={profile.avatar_url} />
      <Navbar />

      <main className="flex-1">
        <PublicProfileClient profile={profile} certificates={certificates} />
      </main>

      <footer className="bg-surface border-t border-rule py-8 text-xs text-muted">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-semibold text-ink">Verified by CredFolio</span>
          <Link
            href="/signup"
            className="text-xs font-semibold text-ink hover:bg-well bg-paper px-3.5 py-2 rounded-control border border-rule transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Create your credential page</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
