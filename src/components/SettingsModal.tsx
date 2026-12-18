import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, Trash2, UserPlus, X } from 'lucide-react';
import {
  DEFAULT_EDITORS,
  getPermissionRole,
  isEditorEmail,
  normalizeEmail,
} from '../config/editors';

interface SettingsModalProps {
  isOpen: boolean;
  editors: string[];
  activeEmail: string;
  onClose: () => void;
  onChangeActiveEmail: (email: string) => void;
  onAddEditor: (email: string) => void;
  onRemoveEditor: (email: string) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SettingsModal({
  isOpen,
  editors,
  activeEmail,
  onClose,
  onChangeActiveEmail,
  onAddEditor,
  onRemoveEditor,
}: SettingsModalProps) {
  const [checkEmailInput, setCheckEmailInput] = useState(activeEmail);
  const [newEditorInput, setNewEditorInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setCheckEmailInput(activeEmail);
    setErrorMessage('');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeEmail, onClose]);

  if (!isOpen) return null;

  const trimmedCheck = normalizeEmail(checkEmailInput);
  const hasCheckedEmail = trimmedCheck.length > 0;
  const checkedHasEditAccess = hasCheckedEmail && isEditorEmail(trimmedCheck, editors);
  const checkedRole = getPermissionRole(trimmedCheck, editors);

  const handleApplyActiveEmail = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const normalized = normalizeEmail(checkEmailInput);
    if (normalized && !EMAIL_PATTERN.test(normalized)) {
      setErrorMessage('Please enter a valid email address to verify.');
      return;
    }
    onChangeActiveEmail(normalized);
  };

  const handleAddEditorSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const normalized = normalizeEmail(newEditorInput);
    if (!EMAIL_PATTERN.test(normalized)) {
      setErrorMessage('Please enter a valid email address to add as an editor.');
      return;
    }
    if (isEditorEmail(normalized, editors)) {
      setErrorMessage('This email is already in the Editors list.');
      return;
    }
    onAddEditor(normalized);
    setNewEditorInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop/80 backdrop-blur-xs p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-full sm:h-auto sm:max-h-[90vh] bg-paper border border-hairline sm:rounded-sm overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-paper/95 backdrop-blur-xs border-b border-hairline px-6 py-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Application Configuration · Access Control
            </p>
            <h2
              id="settings-modal-title"
              className="font-serif text-2xl font-medium text-ink"
            >
              Settings &amp; Editors
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 text-ink-muted hover:text-ink hover:bg-parchment rounded-sm cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {errorMessage && (
            <p
              role="alert"
              className="p-3 text-xs font-medium text-red-200 bg-red-950/75 border border-red-700/60 rounded-sm"
            >
              {errorMessage}
            </p>
          )}

          {/* Verify Email Permission Status */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink">
              Identify Email Permissions
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              Enter an email address to verify whether it has editing permissions in the chronicle configuration.
            </p>

            <form onSubmit={handleApplyActiveEmail} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                value={checkEmailInput}
                onChange={(e) => setCheckEmailInput(e.target.value)}
                placeholder="e.g., 3x3discord@gmail.com"
                aria-label="Check email permissions"
                className="flex-1 px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover rounded-sm whitespace-nowrap cursor-pointer"
              >
                Set Active Email
              </button>
            </form>

            {hasCheckedEmail && (
              <div className="p-3.5 bg-limestone/80 border border-hairline rounded-sm flex items-start gap-2.5 text-xs">
                {checkedHasEditAccess ? (
                  <CheckCircle2
                    className="w-4 h-4 text-azure shrink-0 mt-0.5"
                    strokeWidth={1.75}
                  />
                ) : (
                  <ShieldAlert
                    className="w-4 h-4 text-ink-muted shrink-0 mt-0.5"
                    strokeWidth={1.75}
                  />
                )}
                <div>
                  <p className="font-medium text-ink">
                    {trimmedCheck} — {checkedRole}
                  </p>
                  <p className="mt-0.5 text-ink-muted">
                    {checkedHasEditAccess
                      ? 'Editing permissions enabled. This email is recognized in the Editors list.'
                      : 'View-only access. This email is not currently listed in Editors.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Configured Editors List */}
          <div className="pt-6 border-t border-hairline space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-mono text-xs uppercase tracking-wider text-ink">
                Editors List
              </h3>
              <span className="font-mono text-xs text-ink-muted tabular-nums">
                {editors.length} {editors.length === 1 ? 'Editor' : 'Editors'}
              </span>
            </div>

            <ul className="divide-y divide-hairline border border-hairline rounded-sm bg-limestone/50">
              {editors.map((email) => {
                const isDefault = DEFAULT_EDITORS.some(
                  (d) => normalizeEmail(d) === normalizeEmail(email)
                );
                const isActive =
                  activeEmail && normalizeEmail(activeEmail) === normalizeEmail(email);
                return (
                  <li
                    key={email}
                    className="px-4 py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs sm:text-sm text-ink truncate">
                        {email}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                        Editor · Editing permissions
                        {isDefault ? ' · Configured default' : ''}
                        {isActive ? ' · Active session' : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!isActive && (
                        <button
                          type="button"
                          onClick={() => {
                            setCheckEmailInput(email);
                            onChangeActiveEmail(email);
                          }}
                          className="text-xs font-medium text-azure hover:underline underline-offset-4 cursor-pointer"
                        >
                          Use
                        </button>
                      )}
                      {!isDefault && (
                        <button
                          type="button"
                          onClick={() => onRemoveEditor(email)}
                          aria-label={`Remove ${email} from editors`}
                          className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            <form onSubmit={handleAddEditorSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <input
                type="email"
                value={newEditorInput}
                onChange={(e) => setNewEditorInput(e.target.value)}
                placeholder="Add another editor email..."
                aria-label="New editor email"
                className="flex-1 px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-ink bg-parchment border border-hairline hover:bg-lapis hover:text-on-accent hover:border-lapis transition-colors rounded-sm whitespace-nowrap cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add Editor</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
