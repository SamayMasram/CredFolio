'use client';

import Link from 'next/link';
import { Award, LogOut, LayoutDashboard, ExternalLink } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';

export function Navbar() {
  const { user, profile, logout } = useAuth();
  const activeUsername =
    profile?.username ||
    (user?.email ? user.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase() : null);

  return (
    <header className="border-b border-rule bg-surface sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <span className="bg-accent text-accent-ink p-2 rounded-control inline-flex items-center justify-center">
            <Award className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-bold text-lg tracking-tight text-ink">CredFolio</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle />

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="bg-well hover:bg-accent-soft text-ink font-semibold text-sm px-3.5 py-2 rounded-control flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <LayoutDashboard className="w-4 h-4 text-accent" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
              {activeUsername && (
                <Link
                  href={`/${activeUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-ink border border-field-edge bg-surface hover:bg-well px-3.5 py-2 rounded-control transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  title="View public profile page"
                >
                  <span>My showcase</span>
                  <ExternalLink className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                className="text-muted hover:text-danger p-2 rounded-control transition-colors"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="text-ink-2 hover:text-ink font-semibold text-sm px-2.5 py-2 rounded-control transition-colors whitespace-nowrap"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="bg-accent hover:bg-accent-hover text-accent-ink text-sm font-semibold px-4 py-2 rounded-control transition-colors whitespace-nowrap"
              >
                Create your link
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
