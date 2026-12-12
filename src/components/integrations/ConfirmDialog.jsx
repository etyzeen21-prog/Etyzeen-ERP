import React from 'react';
import { X } from 'lucide-react';

const ConfirmDialog = ({ open, title, message, confirmLabel = 'Konfirmasi', cancelLabel = 'Batal', danger = false, onConfirm, onCancel, theme }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div
        className="relative w-full max-w-md rounded-xl shadow-2xl p-6"
        style={{ backgroundColor: theme.secondary, color: theme.text, border: `1px solid ${theme.special}` }}
      >
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onCancel} aria-label="Tutup" className="p-1 rounded-md hover:opacity-70">
            <X size={18} />
          </button>
        </div>
        <p className="text-sm mb-5" style={{ color: theme.accent }}>{message}</p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm font-medium border"
            style={{ borderColor: theme.special, color: theme.text }}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: danger ? '#DC2626' : theme.accent }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;