import { signInAnonymously } from 'firebase/auth';
import { AlertCircle, Lock, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { auth } from '../firebase';

interface StaffPinModalProps {
  isOpen: boolean;
  expectedPin: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function StaffPinModal({
  isOpen,
  expectedPin,
  onClose,
  onSuccess,
}: StaffPinModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setPinInput('');
      setError(null);
      setIsSigningIn(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSigningIn) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSigningIn, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSigningIn) return;

    if (pinInput.trim() !== expectedPin.trim()) {
      setError('Incorrect PIN. Check the demo PIN below and try again.');
      setPinInput('');
      return;
    }

    setError(null);
    setIsSigningIn(true);

    try {
      await signInAnonymously(auth);
      setPinInput('');
      onSuccess();
    } catch (authError) {
      const msg =
        authError instanceof Error
          ? authError.message
          : 'Failed to authenticate staff session with Firebase.';
      setError(`Firebase Auth error: ${msg}`);
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-pin-modal-title"
      onClick={() => {
        if (!isSigningIn) onClose();
      }}
    >
      <div
        className="w-full max-w-sm rounded-xl border p-6 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg border"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--accent-primary)',
              }}
            >
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h3
                id="staff-pin-modal-title"
                className="font-display text-2xl font-bold leading-none"
                style={{ color: 'var(--text-primary)' }}
              >
                Staff / Owner Login
              </h3>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Sales Demo PIN: <span className="font-mono-tabular font-semibold">{expectedPin}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSigningIn}
            onClick={onClose}
            aria-label="Close PIN modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer disabled:opacity-50"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="staff-pin-input"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Enter Staff PIN
            </label>
            <input
              id="staff-pin-input"
              type="password"
              inputMode="numeric"
              autoFocus
              disabled={isSigningIn}
              value={pinInput}
              onChange={(e) => {
                setError(null);
                setPinInput(e.target.value);
              }}
              placeholder="••••"
              className="font-mono-tabular mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-base tracking-widest outline-none focus-visible:outline-2"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: error ? 'var(--status-error-border)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
                outlineColor: 'var(--accent-primary)',
              }}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs"
              style={{
                borderColor: 'var(--status-error-border)',
                backgroundColor: 'var(--status-error-bg)',
                color: 'var(--status-error-text)',
              }}
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={isSigningIn}
              onClick={onClose}
              className="rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-secondary)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSigningIn}
              className="btn-glow rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-contrast)',
              }}
            >
              {isSigningIn ? 'Authenticating...' : 'Unlock Owner Mode'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
