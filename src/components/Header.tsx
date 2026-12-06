import React from 'react';
import { Utensils, History, Save, Settings, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  isOrderDirty: boolean;
  lastSavedTime: string | null;
  onOpenHistory: () => void;
  onSaveOrder: () => void;
  onOpenAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isOrderDirty,
  lastSavedTime,
  onOpenHistory,
  onSaveOrder,
  onOpenAdmin
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between print:hidden shadow-md">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
          <Utensils className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
              රෝහල් ආහාර පාලන පද්ධතිය
            </h1>
            <span className="hidden sm:inline-block px-2 py-0.5 text-[11px] rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
              Government Hospital Edition
            </span>
          </div>
          <p className="text-xs text-slate-400">
            සේවක, සාමාන්‍ය රෝගී, මානසික රෝගී ඇණවුම් පත්‍රිකා සහ ආහාර පරිමාණ කළමනාකරණය
          </p>
        </div>
      </div>

      {/* Global Header Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Status Indicator */}
        {isOrderDirty ? (
          <span className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[11px] font-bold">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span>සුරැකී නැත (Unsaved)</span>
          </span>
        ) : lastSavedTime ? (
          <span className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>සුරකින ලදී ({lastSavedTime.split(',')[1] || lastSavedTime})</span>
          </span>
        ) : null}

        {/* History Button */}
        <button
          onClick={onOpenHistory}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
          title="පැරණි ඇණවුම් ඉතිහාසය සහ වියදම් වාර්තා"
        >
          <History className="h-3.5 w-3.5 text-blue-400" />
          <span className="hidden sm:inline">ඉතිහාසය (History)</span>
        </button>

        {/* Global Save Button */}
        <button
          onClick={onSaveOrder}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow ${
            isOrderDirty
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30 ring-2 ring-emerald-400/50'
              : 'bg-emerald-700 hover:bg-emerald-600 text-white'
          }`}
        >
          <Save className="h-3.5 w-3.5" />
          <span>සුරකින්න (Save)</span>
        </button>

        {/* Admin Settings Button */}
        <button
          onClick={onOpenAdmin}
          className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition"
        >
          <Settings className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Admin Settings</span>
        </button>
      </div>
    </header>
  );
};
