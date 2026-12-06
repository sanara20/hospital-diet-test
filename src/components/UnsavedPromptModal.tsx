import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface UnsavedPromptModalProps {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  onProceedWithoutSaving: () => void;
  onSaveAndProceed: () => void;
}

export const UnsavedPromptModal: React.FC<UnsavedPromptModalProps> = ({
  open,
  title,
  description,
  onClose,
  onProceedWithoutSaving,
  onSaveAndProceed
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">{title}</h3>
            <span className="text-xs text-amber-400 font-semibold">දත්ත ගබඩා කිරීමේ ආරක්ෂක පියවරක්</span>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          {description}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            නැවතී සිටින්න (Cancel)
          </button>
          <button
            onClick={onProceedWithoutSaving}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-950 text-rose-300 border border-rose-500/30 text-xs font-semibold"
          >
            Save නොකර ඉදිරියට යන්න
          </button>
          <button
            onClick={onSaveAndProceed}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30"
          >
            💾 Save කර ඉදිරියට යන්න
          </button>
        </div>
      </div>
    </div>
  );
};
