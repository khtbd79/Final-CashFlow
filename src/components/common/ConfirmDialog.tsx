import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  closeLabel?: string;
  tone?: 'danger' | 'primary' | 'gold';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  closeLabel,
  tone = 'gold',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  const confirmClasses =
    tone === 'danger'
      ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
      : 'bg-[#2F6F5E] hover:bg-[#255B4D] text-white';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2825]/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#F4EFE6] p-6 text-[#1F2A28] shadow-[0_18px_42px_rgba(18,28,26,0.28)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {tone === 'danger' && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-[#DC2626]">
                <AlertTriangle className="h-5 w-5" />
              </div>
            )}
            <h3 className="font-display text-lg font-bold text-[#1F2A28]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#535F5B] hover:bg-[#EAE4D8] hover:text-[#1F2A28]"
            aria-label={closeLabel ?? cancelLabel}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#535F5B] leading-relaxed">{description}</p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-2xl bg-[#EAE4D8] hover:bg-[#E1D9CC] px-4 py-2 text-sm font-semibold text-[#1F2A28] transition-colors whitespace-nowrap shrink-0"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] rounded-2xl px-5 py-2 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${confirmClasses}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
