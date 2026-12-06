import React from 'react';
import { History, X, Eye } from 'lucide-react';
import { SavedOrderRecord } from '../types';

interface OrderHistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  savedOrders: Record<string, SavedOrderRecord>;
  currentDate: string;
  onSelectDate: (date: string) => void;
}

export const OrderHistoryDrawer: React.FC<OrderHistoryDrawerProps> = ({
  open,
  onClose,
  savedOrders,
  currentDate,
  onSelectDate
}) => {
  if (!open) return null;

  const recordsList = Object.values(savedOrders).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-end">
      <div className="bg-slate-900 border-l border-slate-800 w-full max-w-xl h-full flex flex-col shadow-2xl p-4 sm:p-6 overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <History className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">පැරණි ඇණවුම් ඉතිහාසය (Order History)</h3>
              <p className="text-xs text-slate-400">සුරකින ලද දිනපතා ඇණවුම් සහ වියදම් සාරාංශය</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {recordsList.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              තවමත් කිසිදු ඇණවුමක් සුරැකී නොමැත. ඇණවුම් කර Save කළ පසු මෙහි සටහන් වේ.
            </div>
          ) : (
            recordsList.map(rec => (
              <div
                key={rec.id}
                className={`p-3.5 rounded-xl border transition flex items-center justify-between ${
                  rec.date === currentDate
                    ? 'bg-slate-950 border-emerald-500/50 shadow'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <strong className="text-xs font-bold text-white">{rec.date}</strong>
                    <span className="text-[10px] text-slate-400 font-semibold">{rec.dayNameSi} ({rec.dayNameEn})</span>
                    {rec.date === currentDate && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                        දැනට විවෘතව ඇත
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-3">
                    <span>මුළු හිස්: <strong className="text-slate-200">{rec.totalHeadcount}</strong></span>
                    <span>ඇස්තමේන්තු වියදම: <strong className="text-emerald-400 font-mono">රු. {rec.estimatedCost.toLocaleString()}</strong></span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    යාවත්කාලීන කළේ: {rec.updatedAt || rec.savedAt}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      onSelectDate(rec.date);
                      onClose();
                    }}
                    className="px-2.5 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                  >
                    <Eye className="h-3 w-3" />
                    <span>Load</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
