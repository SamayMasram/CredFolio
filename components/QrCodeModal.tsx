'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Download, Copy, Check } from 'lucide-react';

interface QrCodeModalProps {
  url: string;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export function QrCodeModal({
  url,
  isOpen,
  onClose,
  title = 'Share profile QR code',
}: QrCodeModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (url && isOpen) {
      QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#0f241a',
          light: '#fcfdfc',
        },
      })
        .then(setQrDataUrl)
        .catch((err) => console.error('Failed to generate QR code', err));
    }
  }, [url, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim"
    >
      <div className="bg-surface rounded-panel p-6 sm:p-8 max-w-sm w-full shadow-modal relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR dialog"
          className="absolute top-4 right-4 p-2 text-muted hover:text-ink hover:bg-well rounded-full transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="text-center">
          <h3 id="qr-modal-title" className="text-lg font-bold text-ink pr-6">
            {title}
          </h3>
          <p className="text-ink-2 text-xs mt-2 truncate bg-well px-3 py-1.5 rounded-control">
            {url}
          </p>

          <div className="my-6 flex items-center justify-center bg-surface p-4 rounded-card border border-rule">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt={`QR code for ${url}`} className="w-52 h-52 rounded-control" />
            ) : (
              <div className="w-52 h-52 flex items-center justify-center text-muted text-xs">
                Generating QR…
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 bg-surface hover:bg-well text-ink font-semibold text-xs py-2.5 px-3 rounded-control border border-field-edge transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-accent" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-ink-2" aria-hidden="true" />
                  <span>Copy link</span>
                </>
              )}
            </button>

            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download="credfolio-qrcode.png"
                className="flex-1 bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs py-2.5 px-3 rounded-control flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Save image</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
