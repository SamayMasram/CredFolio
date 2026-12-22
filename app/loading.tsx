import React from 'react';
import { Award, Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-paper flex flex-col font-sans">
      <div className="w-full h-1 bg-well overflow-hidden">
        <div className="h-full bg-accent w-1/3 motion-safe:animate-pulse" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-14 h-14 bg-accent text-accent-ink rounded-card flex items-center justify-center mb-4">
          <Award className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="flex items-center gap-2 text-ink font-semibold text-sm mb-8">
          <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          <span>Loading CredFolio…</span>
        </div>

        <div className="w-full max-w-xl bg-surface border border-rule rounded-panel p-6 space-y-4 motion-safe:animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-well rounded-card" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-well rounded-control w-1/2" />
              <div className="h-3 bg-well rounded-control w-3/4" />
            </div>
          </div>
          <div className="h-12 bg-well rounded-control" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="h-20 bg-well rounded-control" />
            <div className="h-20 bg-well rounded-control" />
          </div>
        </div>
      </div>
    </div>
  );
}
