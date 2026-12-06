import React from 'react';
import { FileText, X, Plus, Trash2 } from 'lucide-react';
import { CommonExtraItem, StockItem } from '../types';

interface ExtraSheetModalProps {
  open: boolean;
  category: 'normal' | 'mental';
  onClose: () => void;
  commonExtraItems: CommonExtraItem[];
  patientExtraQtys: Record<string, number>;
  mentalExtraQtys: Record<string, number>;
  stockList: StockItem[];
  selectedStockItemToAdd: string;
  adhocQty: number | '';
  onSelectStockItem: (item: string) => void;
  onChangeAdhocQty: (qty: number | '') => void;
  onAddAdhocItem: () => void;
  onUpdateQty: (category: 'normal' | 'mental', itemName: string, qty: number) => void;
  onRemoveAdhocItem: (category: 'normal' | 'mental', itemName: string) => void;
}

export const ExtraSheetModal: React.FC<ExtraSheetModalProps> = ({
  open,
  category,
  onClose,
  commonExtraItems,
  patientExtraQtys,
  mentalExtraQtys,
  stockList,
  selectedStockItemToAdd,
  adhocQty,
  onSelectStockItem,
  onChangeAdhocQty,
  onAddAdhocItem,
  onUpdateQty,
  onRemoveAdhocItem
}) => {
  if (!open) return null;

  const currentMap = category === 'normal' ? patientExtraQtys : mentalExtraQtys;
  const commonNames = new Set(commonExtraItems.map(c => c.name));
  const adhocEntries = Object.entries(currentMap).filter(([name, q]) => !commonNames.has(name) && q > 0);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${
              category === 'normal' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
            }`}>
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <span>📋 අමතර ආහාර පත්‍රිකාව (Extra Sheet)</span>
                <span className={`text-xs px-2 py-0.5 rounded-lg border font-semibold ${
                  category === 'normal' ? 'bg-blue-500/10 text-blue-300 border-blue-500/30' : 'bg-purple-500/10 text-purple-300 border-purple-500/30'
                }`}>
                  {category === 'normal' ? 'සාමාන්‍ය රෝගී' : 'මානසික රෝගී'}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                පොදු ද්‍රව්‍ය සහ දෛනික අමතර ද්‍රව්‍ය (ප්‍රමාණය 0 නම් ඇණවුමට එකතු නොවේ)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          
          {/* PART 1: පොදු ආහාර ලැයිස්තුව (Common Items from Settings) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <span>1. පොදු අමතර ආහාර ලැයිස්තුව (Common Items)</span>
                <span className="text-[10px] text-slate-500 font-normal">(Admin Settings මඟින් සකසන ලද)</span>
              </h4>
              <span className="text-[11px] text-slate-400">
                අවශ්‍ය ප්‍රමාණය ඇතුළත් කරන්න
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {commonExtraItems.map((item, idx) => {
                const val = currentMap[item.name] ?? '';
                const isOrdered = typeof val === 'number' && val > 0;

                return (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border transition flex items-center justify-between ${
                      isOrdered
                        ? 'bg-slate-950 border-emerald-500/40 shadow-sm'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <span className={`text-xs font-semibold block truncate ${isOrdered ? 'text-white' : 'text-slate-300'}`}>
                        {item.name}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        ඒකකය: {item.unit} {isOrdered && <strong className="text-emerald-400 ml-1">• ඇණවුමේ ඇත</strong>}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="0"
                        value={val}
                        onChange={(e) => {
                          const newQty = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                          onUpdateQty(category, item.name, Math.max(0, newQty));
                        }}
                        className={`w-20 bg-slate-900 border rounded-lg px-2 py-1 text-right font-mono font-bold text-xs focus:outline-none ${
                          isOrdered ? 'border-emerald-500 text-emerald-300 bg-emerald-950/20' : 'border-slate-700 text-slate-400'
                        }`}
                      />
                      <span className="text-[11px] text-slate-400 w-10 truncate">{item.unit}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PART 2: දෛනිකව / වරින් වර එන ආහාර වර්ග (Ad-hoc Items from Stock Master) */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <span>2. දෛනිකව / වරින් වර එන අමතර ආහාර (Ad-hoc Items from Stock)</span>
              </h4>
              <span className="text-[10px] text-slate-400">
                Stock Master එකෙන් තෝරා ගන්න
              </span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-7">
                  <label className="text-[10px] text-slate-400 block mb-1">ආහාර ද්‍රව්‍යය තෝරන්න (Select Stock Item):</label>
                  <select
                    value={selectedStockItemToAdd}
                    onChange={(e) => onSelectStockItem(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="">-- ආහාර ද්‍රව්‍යයක් තෝරන්න --</option>
                    {stockList.map(stock => (
                      <option key={stock.id} value={stock.name}>
                        [{stock.code}] {stock.name} ({stock.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="text-[10px] text-slate-400 block mb-1">ප්‍රමාණය:</label>
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    placeholder="1"
                    value={adhocQty}
                    onChange={(e) => onChangeAdhocQty(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-amber-400 text-right"
                  />
                </div>

                <div className="sm:col-span-2 flex items-end">
                  <button
                    type="button"
                    onClick={onAddAdhocItem}
                    className="w-full py-1.5 px-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 shadow"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>එකතු කරන්න</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Display Ad-hoc items currently active */}
            {adhocEntries.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-300 block">දැනට එකතු කර ඇති වෙනත් ආහාර ද්‍රව්‍ය:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {adhocEntries.map(([name, qty]) => {
                    const stockItem = stockList.find(s => s.name === name);
                    const unit = stockItem?.unit || 'ඒකක';

                    return (
                      <div key={name} className="bg-slate-950 p-2.5 rounded-xl border border-amber-500/30 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-semibold text-amber-200 block truncate">{name}</span>
                          <span className="text-[10px] text-slate-400">ප්‍රමාණය: <strong className="text-white font-mono">{qty} {unit}</strong></span>
                        </div>
                        <button
                          onClick={() => onRemoveAdhocItem(category, name)}
                          className="p-1 rounded bg-slate-800 hover:bg-rose-900 text-slate-400 hover:text-rose-200 transition"
                          title="ඉවත් කරන්න"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            අගය 0 ට වඩා වැඩි අයිතම පමණක් ඇණවුම් පත්‍රිකාවේ අන්තිමට පෙනෙනු ඇත.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow"
          >
            සම්පූර්ණයි (Done)
          </button>
        </div>

      </div>
    </div>
  );
};
