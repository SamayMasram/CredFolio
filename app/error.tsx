'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled app error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4 font-sans">
      <div className="bg-surface border border-rule rounded-panel p-8 max-w-md w-full text-center">
        <div className="w-14 h-14 bg-warning-soft text-warning rounded-card flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-ink">Something went wrong</h1>
        <p className="text-ink-2 text-xs mt-2 mb-6">
          {error?.message || 'An unexpected error occurred while loading this page.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs py-2.5 px-4 rounded-control transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Try again</span>
          </button>
          <Link
            href="/"
            className="flex-1 bg-surface hover:bg-well text-ink font-semibold text-xs py-2.5 px-4 rounded-control border border-field-edge transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Go home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
