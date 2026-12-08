'use client';

import { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-light-scrim/50 flex items-end sm:items-center justify-center p-3 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="bg-light-surface border border-light-outline-variant rounded-2xl max-w-2xl w-full p-4 sm:p-6 flex flex-col gap-4 max-h-[88vh] overflow-y-auto shadow-lg"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-light-surface-container">
              <h2
                id="modal-title"
                className="font-headline text-[18px] sm:text-[20px] leading-6 sm:leading-7 font-semibold text-light-on-surface"
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-4">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Toast({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.16 }}
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50"
          role="status"
          aria-live="polite"
        >
          <div className="bg-light-inverse-surface text-light-inverse-on-surface px-4 py-3 rounded-xl flex items-center gap-3 border border-light-outline shadow-md sm:max-w-md">
            <CheckCircle2
              className="w-5 h-5 text-light-inverse-primary shrink-0"
              aria-hidden="true"
            />
            <span className="font-label text-[13px] sm:text-[14px] leading-5 font-semibold">
              {message}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AppFooter({ minimal = false }: { minimal?: boolean }) {
  if (minimal) {
    return (
      <footer className="max-w-md w-full mx-auto text-center pb-6 px-4 font-label text-[11px] leading-[14px] font-medium text-light-on-surface-variant">
        <span>
          มหาวิทยาลัยบูรพา • ระบบตรวจสอบเกียรติบัตรและเทียบโอนชั่วโมง (MOOC &amp; CAT)
        </span>
      </footer>
    );
  }

  return (
    <footer className="bg-light-surface border-t border-light-outline-variant mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-light-on-surface-variant font-body text-[13px] sm:text-[14px] leading-[21px]">
        <span>
          คณะวิทยาการสารสนเทศ มหาวิทยาลัยบูรพา • ระบบต้นแบบการตรวจสอบเกียรติบัตร (BUU|CWIE CertVerify)
        </span>
        <span className="font-label text-[12px] leading-4 font-semibold tabular-nums shrink-0">
          รองรับ PDPA &amp; Human-in-the-loop Verification
        </span>
      </div>
    </footer>
  );
}
