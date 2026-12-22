import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { FileQuestion, Home, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-paper flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-surface border border-rule rounded-panel p-8 max-w-md w-full text-center">
          <div className="w-14 h-14 bg-well text-ink-2 rounded-card flex items-center justify-center mx-auto mb-4">
            <FileQuestion className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-ink tabular-nums">404</h1>
          <h2 className="text-lg font-bold text-ink mt-1">Page not found</h2>
          <p className="text-ink-2 text-xs mt-2 mb-6">
            The page or credential link you requested does not exist or has moved.
          </p>

          <div className="flex flex-col gap-3">
            <Link
              href="/"
              className="w-full bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs py-2.5 px-4 rounded-control transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Back to home</span>
            </Link>
            <Link
              href="/signup"
              className="w-full bg-surface hover:bg-well text-ink font-semibold text-xs py-2.5 px-4 rounded-control border border-field-edge transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Create your CredFolio</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
