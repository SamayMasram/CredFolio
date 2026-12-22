'use client';

import React, { useEffect } from 'react';
import { X, ExternalLink, FileText, HardDrive } from 'lucide-react';
import { getMediaInfo } from '@/lib/utils/media';

interface ImageViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  title: string;
}

export function ImageViewerModal({
  isOpen,
  onClose,
  imageUrl,
  title,
}: ImageViewerModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !imageUrl) return null;

  const media = getMediaInfo(imageUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewer-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim"
    >
      <div className="bg-surface rounded-panel p-6 sm:p-8 max-w-4xl w-full shadow-modal relative flex flex-col max-h-screen">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-rule gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {media.isDrive ? (
              <span className="bg-info-soft text-info text-xs font-semibold px-2.5 py-1 rounded-control flex items-center gap-1.5 shrink-0">
                <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Google Drive</span>
              </span>
            ) : media.isPdf ? (
              <span className="bg-danger-soft text-danger text-xs font-semibold px-2.5 py-1 rounded-control flex items-center gap-1.5 shrink-0">
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PDF document</span>
              </span>
            ) : (
              <span className="bg-accent-soft text-accent text-xs font-semibold px-2.5 py-1 rounded-control shrink-0">
                Image
              </span>
            )}
            <h3 id="viewer-modal-title" className="text-lg font-bold text-ink truncate">
              {title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close document preview"
            className="p-2 text-muted hover:text-ink hover:bg-well rounded-full transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 min-h-80 bg-well rounded-card overflow-hidden flex items-center justify-center p-2">
          {media.isPdf || media.isDrive ? (
            <iframe
              src={media.embedUrl}
              title={title}
              className="w-full h-96 rounded-control border-0 bg-surface"
              allow="autoplay"
            />
          ) : (
            <img
              src={media.embedUrl}
              alt={title}
              className="max-h-96 max-w-full object-contain rounded-control"
              onError={(e) => {
                const target = e.target as HTMLElement;
                target.style.display = 'none';
              }}
            />
          )}
        </div>

        <div className="pt-4 mt-4 border-t border-rule flex flex-wrap items-center justify-between gap-3">
          <a
            href={media.originalUrl || imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-ink hover:bg-well bg-surface px-4 py-2.5 rounded-control border border-field-edge flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>Open original document</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs px-5 py-2.5 rounded-control transition-colors whitespace-nowrap"
          >
            Close preview
          </button>
        </div>
      </div>
    </div>
  );
}
