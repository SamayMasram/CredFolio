'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Award,
  Upload,
  Link as LinkIcon,
  Eye,
  FileText,
  HardDrive,
  Database,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Certificate, CertificateType } from '@/types';
import { ImageViewerModal } from '@/components/ImageViewerModal';
import { getMediaInfo } from '@/lib/utils/media';

interface AddCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (certData: Partial<Certificate>) => Promise<void>;
  initialData?: Certificate | null;
}

export function AddCertificateModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: AddCertificateModalProps) {
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [type, setType] = useState<CertificateType>('certificate');
  const [category, setCategory] = useState('Cloud');
  const [fileUrl, setFileUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [showDriveGuide, setShowDriveGuide] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setIssuer(initialData.issuer || '');
      setIssueDate(initialData.issue_date || '');
      setExpiryDate(initialData.expiry_date || '');
      setCredentialUrl(initialData.credential_url || '');
      setType(initialData.type || 'certificate');
      setCategory(initialData.category || 'Cloud');
      setFileUrl(initialData.file_url || '');
      setUploadedFileName(null);
      setUploadError(null);
    } else {
      setTitle('');
      setIssuer('');
      setIssueDate(new Date().toISOString().split('T')[0]);
      setExpiryDate('');
      setCredentialUrl('');
      setType('certificate');
      setCategory('Cloud');
      setFileUrl('');
      setUploadedFileName(null);
      setUploadError(null);
    }
  }, [initialData, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isPreviewOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isPreviewOpen, onClose]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to upload file');
      }

      setFileUrl(data.url);
      setUploadedFileName(file.name);
    } catch (err: any) {
      console.error('MongoDB file upload error:', err);
      setUploadError(err.message || 'File upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (!isOpen) return null;

  const media = getMediaInfo(fileUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !issuer || !issueDate) return;

    setSaving(true);
    try {
      await onSave({
        title,
        issuer,
        issue_date: issueDate,
        expiry_date: expiryDate || null,
        credential_url: credentialUrl || null,
        type,
        category,
        file_url: fileUrl || null,
        is_featured: initialData ? initialData.is_featured : false,
        sort_order: initialData ? initialData.sort_order : 0,
      });
      onClose();
    } catch (err) {
      console.error('Error saving certificate:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-cert-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim"
      >
        <div className="bg-surface rounded-panel p-6 sm:p-8 max-w-lg w-full shadow-modal relative max-h-screen overflow-y-auto">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close credential dialog"
            className="absolute top-4 right-4 p-2 text-muted hover:text-ink hover:bg-well rounded-full transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <span className="bg-accent-soft text-accent p-2.5 rounded-control inline-flex items-center justify-center">
              <Award className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 id="add-cert-title" className="text-xl font-bold text-ink">
              {initialData ? 'Edit credential' : 'Add credential'}
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cert-title" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Certificate or badge title *
              </label>
              <input
                id="cert-title"
                type="text"
                required
                placeholder="e.g. AWS Certified Solutions Architect"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
              />
            </div>

            <div>
              <label htmlFor="cert-issuer" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Issuing organization *
              </label>
              <input
                id="cert-issuer"
                type="text"
                required
                placeholder="e.g. Amazon Web Services, Coursera, Google"
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="cert-type" className="block text-xs font-semibold text-ink-2 mb-1.5">
                  Type
                </label>
                <select
                  id="cert-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as CertificateType)}
                  className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink font-semibold focus-visible:border-accent"
                >
                  <option value="certificate">Certificate</option>
                  <option value="badge">Digital badge</option>
                </select>
              </div>

              <div>
                <label htmlFor="cert-category" className="block text-xs font-semibold text-ink-2 mb-1.5">
                  Category
                </label>
                <select
                  id="cert-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink font-semibold focus-visible:border-accent"
                >
                  <option value="Cloud">Cloud</option>
                  <option value="Data">Data and AI</option>
                  <option value="Frontend">Frontend and web</option>
                  <option value="Backend">Backend and DevOps</option>
                  <option value="Design">Design and UX</option>
                  <option value="Management">Management</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="cert-issue-date" className="block text-xs font-semibold text-ink-2 mb-1.5">
                  Issue date *
                </label>
                <input
                  id="cert-issue-date"
                  type="date"
                  required
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink tabular-nums focus-visible:border-accent"
                />
              </div>

              <div>
                <label htmlFor="cert-expiry-date" className="block text-xs font-semibold text-ink-2 mb-1.5">
                  Expiry date (optional)
                </label>
                <input
                  id="cert-expiry-date"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink tabular-nums focus-visible:border-accent"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cert-url" className="block text-xs font-semibold text-ink-2 mb-1.5">
                Verification URL (optional)
              </label>
              <div className="relative">
                <LinkIcon
                  className="w-4 h-4 text-muted absolute left-3.5 top-3.5"
                  aria-hidden="true"
                />
                <input
                  id="cert-url"
                  type="url"
                  placeholder="https://credly.com/badges/…"
                  value={credentialUrl}
                  onChange={(e) => setCredentialUrl(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <label htmlFor="cert-file-url" className="block text-xs font-semibold text-ink-2">
                  Certificate file (PDF or image, optional)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDriveGuide(!showDriveGuide)}
                    className="text-xs font-semibold text-info bg-info-soft hover:bg-well px-2.5 py-1 rounded-control flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Drive help</span>
                  </button>
                  {fileUrl && (
                    <button
                      type="button"
                      onClick={() => setIsPreviewOpen(true)}
                      className="text-xs font-semibold text-accent bg-accent-soft hover:bg-well px-2.5 py-1 rounded-control flex items-center gap-1 transition-colors whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{media.isPdf ? 'View PDF' : 'View image'}</span>
                    </button>
                  )}
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileUpload}
                className="hidden"
              />

              <div className="mb-2.5 p-3 bg-well rounded-card flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-ink font-semibold text-xs">
                    <Database className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                    <span>Upload file directly</span>
                  </div>
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-xs rounded-control transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        <span>Uploading…</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Choose file</span>
                      </>
                    )}
                  </button>
                </div>

                {uploadError && (
                  <div className="flex items-center gap-1.5 text-xs text-danger font-semibold bg-danger-soft p-2 rounded-control">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {fileUrl && fileUrl.startsWith('/api/media/') && (
                  <div className="flex items-center gap-1.5 text-xs text-accent font-semibold bg-accent-soft px-2.5 py-1.5 rounded-control">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Stored in database ({uploadedFileName || 'Media file'})</span>
                  </div>
                )}
              </div>

              <div className="relative">
                {media.isDrive ? (
                  <HardDrive className="w-4 h-4 text-info absolute left-3.5 top-3.5" aria-hidden="true" />
                ) : media.isPdf ? (
                  <FileText className="w-4 h-4 text-danger absolute left-3.5 top-3.5" aria-hidden="true" />
                ) : (
                  <LinkIcon className="w-4 h-4 text-muted absolute left-3.5 top-3.5" aria-hidden="true" />
                )}
                <input
                  id="cert-file-url"
                  type="url"
                  placeholder="Or paste a direct image, PDF, or Google Drive link"
                  value={fileUrl}
                  onChange={(e) => {
                    setFileUrl(e.target.value);
                    setUploadedFileName(null);
                  }}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-control border border-field-edge bg-surface text-sm text-ink placeholder:text-muted focus-visible:border-accent"
                />
              </div>

              {showDriveGuide && (
                <div className="mt-2.5 p-3 bg-info-soft rounded-control text-xs text-ink leading-relaxed space-y-1.5">
                  <p className="font-semibold text-info">Import from Google Drive</p>
                  <ol className="list-decimal list-inside space-y-1 text-ink-2">
                    <li>
                      Right-click your certificate in Google Drive and choose Share, then Copy link.
                    </li>
                    <li>
                      Set link access to “Anyone with the link can view”.
                    </li>
                    <li>Paste the link above to enable an inline preview.</li>
                  </ol>
                </div>
              )}
            </div>

            {fileUrl && (
              <div className="p-3 bg-well rounded-card flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {media.isDrive ? (
                    <div className="w-10 h-10 rounded-control bg-info-soft text-info flex items-center justify-center shrink-0">
                      <HardDrive className="w-5 h-5" aria-hidden="true" />
                    </div>
                  ) : media.isPdf ? (
                    <div className="w-10 h-10 rounded-control bg-danger-soft text-danger flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                    </div>
                  ) : (
                    <img
                      src={fileUrl}
                      alt={title || 'Certificate thumbnail'}
                      className="w-10 h-10 object-cover rounded-control shrink-0"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  )}
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-ink-2 block">
                      {media.isDrive ? 'Google Drive PDF' : media.isPdf ? 'PDF document' : 'Image file'}
                    </span>
                    <p className="text-xs text-muted truncate">{fileUrl}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="px-3 py-1.5 text-xs font-semibold text-ink bg-surface hover:bg-accent-soft border border-field-edge rounded-control transition-colors shrink-0 flex items-center gap-1 whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                  <span>Preview</span>
                </button>
              </div>
            )}

            <div className="pt-4 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-surface hover:bg-well text-ink font-semibold text-sm py-2.5 rounded-control border border-field-edge transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-accent hover:bg-accent-hover text-accent-ink font-semibold text-sm py-2.5 rounded-control transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {saving ? 'Saving…' : initialData ? 'Save changes' : 'Add credential'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ImageViewerModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        imageUrl={fileUrl}
        title={title || 'Certificate preview'}
      />
    </>
  );
}
