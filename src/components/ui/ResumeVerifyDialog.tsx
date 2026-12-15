import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

const HOLD_DURATION_MS = 1100;

interface ResumeVerifyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerified: () => void;
  onCloseAutoFocus: (event: Event) => void;
}

export function ResumeVerifyDialog({ open, onOpenChange, onVerified, onCloseAutoFocus }: ResumeVerifyDialogProps) {
  const [progress, setProgress] = useState(0);
  const [flagged, setFlagged] = useState(false);
  const frame = useRef<number | null>(null);
  const startedAt = useRef<number | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  const cancelHold = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    startedAt.current = null;
  }, []);

  const stop = useCallback(() => {
    cancelHold();
    setProgress(0);
  }, [cancelHold]);

  useEffect(() => cancelHold, [cancelHold]);

  const start = () => {
    if (frame.current !== null) return;
    setFlagged(false);
    const advance = (time: number) => {
      startedAt.current ??= time;
      const percent = Math.min(100, (time - startedAt.current) / HOLD_DURATION_MS * 100);
      setProgress(percent);
      if (percent < 100) {
        frame.current = requestAnimationFrame(advance);
        return;
      }
      stop();
      if (honeypot.current?.value) {
        setFlagged(true);
        return;
      }
      onVerified();
    };
    frame.current = requestAnimationFrame(advance);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (!next) {
        stop();
        setFlagged(false);
      }
      onOpenChange(next);
    }}>
      <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <DialogTitle className="site-entry-title">Quick human check</DialogTitle>
        <DialogDescription className="site-copy">
          Press and hold for about a second to open the résumé. With the keyboard, hold Space or Enter.
        </DialogDescription>

        <input
          ref={honeypot}
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="site-honeypot"
        />

        <button
          type="button"
          className="site-button site-hold-button"
          onPointerDown={(event) => { if (event.isPrimary && event.button === 0) start(); }}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onKeyDown={(event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return;
            event.preventDefault();
            if (!event.repeat) start();
          }}
          onKeyUp={(event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return;
            event.preventDefault();
            stop();
          }}
          onBlur={stop}
        >
          <span className="site-hold-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
          <span>Press and hold to verify</span>
        </button>

        {flagged && <p className="site-note" role="alert">Verification failed. Please try again.</p>}
      </DialogContent>
    </Dialog>
  );
}
