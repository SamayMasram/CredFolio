'use client';

import React from 'react';
import { AlertOctagon, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-dark-bg text-dark-ink flex items-center justify-center p-4 font-sans">
        <div className="bg-dark-surface border border-dark-rule rounded-panel p-8 max-w-md w-full text-center">
          <div className="w-14 h-14 bg-danger-soft text-danger rounded-card flex items-center justify-center mx-auto mb-4">
            <AlertOctagon className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-dark-ink">Application error</h1>
          <p className="text-dark-muted text-xs mt-2 mb-6">
            {error?.message || 'A critical application error occurred.'}
          </p>

          <button
            type="button"
            onClick={() => reset()}
            className="w-full bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs py-2.5 px-4 rounded-control transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Reload application</span>
          </button>
        </div>
      </body>
    </html>
  );
}
