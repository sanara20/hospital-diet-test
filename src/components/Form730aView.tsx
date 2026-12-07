import React from 'react';
import { X, Printer } from 'lucide-react';
import { FORM_SECTIONS, FormLayout, resolveLayout } from '../formLayout';

export interface FormRow {
  item: string;
  unit: string;
  night: number;
  day: number;
  breakfast: number;
  extra: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  dateLabel: string;
  headerLines: string[];
  rows: FormRow[];
  layout: FormLayout;
}

const fmt = (n: number) => (n ? String(Number(n.toFixed(2))) : '');

export const Form730aView: React.FC<Props> = ({ open, onClose, title, dateLabel, headerLines, rows, layout }) => {
  if (!open) return null;

  const byName = new Map(rows.map(r => [r.item, r]));
  const resolved = resolveLayout(layout, rows.map(r => r.item));

  const renderSide = (side: 'left' | 'right') => (
    <div className="border border-black">
      <div className="grid grid-cols-[1fr_46px_46px_46px_46px] text-[9px] font-bold border-b border-black bg-gray-100 text-center">
        <div className="px-1 py-1 text-left">ද්‍රව්‍යයේ නම / Article</div>
        <div className="border-l border-black py-1">කැම වේල් Diets</div>
        <div className="border-l border-black py-1">අමතර Extras</div>
        <div className="border-l border-black py-1">රාත්‍රී Evening</div>
        <div className="border-l border-black py-1">උදේ Morning</div>
      </div>
      {FORM_SECTIONS.filter(s => s.side === side).map(s => (
        <div key={s.id}>
          <div className="px-1.5 py-0.5 text-[10px] font-bold bg-gray-200 border-b border-black">{s.label}</div>
          {resolved[s.id].length === 0 && (
            <div className="px-1.5 py-0.5 text-[10px] text-gray-400 border-b border-gray-300">—</div>
          )}
          {resolved[s.id].map(name => {
            const r = byName.get(name)!;
            const evening = r.night + r.breakfast;
            const morning = r.day;
            const diets = evening + morning;
            return (
              <div
                key={name}
                className="grid grid-cols-[1fr_46px_46px_46px_46px] text-[11px] border-b border-gray-300 items-center"
              >
                <div className="px-1.5 py-0.5 truncate">
                  {name} <span className="text-[9px] text-gray-500">({r.unit})</span>
                </div>
                <div className="border-l border-gray-300 px-1 text-right font-mono font-bold">{fmt(diets)}</div>
                <div className="border-l border-gray-300 px-1 text-right font-mono">{fmt(r.extra)}</div>
                <div className="border-l border-gray-300 px-1 text-right font-mono">{fmt(evening)}</div>
                <div className="border-l border-gray-300 px-1 text-right font-mono">{fmt(morning)}</div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className="form730-layer fixed inset-0 bg-black/80 z-50 overflow-y-auto p-3 sm:p-6">
      <div className="max-w-6xl mx-auto bg-white text-black rounded-xl shadow-2xl p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-3 print:hidden">
          <p className="text-[11px] text-gray-600">
            දක්වා ඇති ප්‍රමාණ ගණනය කරන ලද ඒවා ය. මුද්‍රිත Health 730a පත්‍රයේ එම ස්ථානයට ලියන්න.
            රාත්‍රී = රාත්‍රී + උදෑසන ආහාර (අද හවස භාරගැනීම), උදේ = දිවා ආහාර (හෙට උදේ භාරගැනීම).
          </p>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold flex items-center gap-1"
            >
              <X className="h-3.5 w-3.5" /> වසන්න
            </button>
          </div>
        </div>

        <div className="text-center mb-2">
          <div className="text-sm font-bold">අමු ආහාර ද්‍රව්‍ය සඳහා ඇණවුම – ORDER FOR RAW PROVISIONS (Health 730a)</div>
          <div className="text-xs">
            {title} &nbsp;|&nbsp; දිනය: <strong>{dateLabel}</strong>
          </div>
          <div className="text-xs mt-1 flex flex-wrap justify-center gap-x-4">
            {headerLines.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {renderSide('left')}
          {renderSide('right')}
        </div>
      </div>
    </div>
  );
};
