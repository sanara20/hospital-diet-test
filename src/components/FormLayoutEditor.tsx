import React, { useState } from 'react';
import { GripVertical, ArrowUp, ArrowDown, RotateCcw } from 'lucide-react';
import { FORM_SECTIONS, FormLayout, resolveLayout } from '../formLayout';

interface Props {
  layout: FormLayout;
  setLayout: (l: FormLayout) => void;
  itemNames: string[];
  onDirty: () => void;
}

export const FormLayoutEditor: React.FC<Props> = ({ layout, setLayout, itemNames, onDirty }) => {
  const [dragName, setDragName] = useState<string | null>(null);
  const resolved = resolveLayout(layout, itemNames);

  const commit = (next: Record<string, string[]>) => {
    setLayout(next);
    onDirty();
  };

  const move = (name: string, toSection: string, beforeName?: string) => {
    const next: Record<string, string[]> = {};
    FORM_SECTIONS.forEach(s => {
      next[s.id] = resolved[s.id].filter(n => n !== name);
    });
    const arr = next[toSection];
    const i = beforeName ? arr.indexOf(beforeName) : -1;
    if (i >= 0) arr.splice(i, 0, name);
    else arr.push(name);
    commit(next);
  };

  const shift = (sectionId: string, idx: number, dir: -1 | 1) => {
    const arr = [...resolved[sectionId]];
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    commit({ ...resolved, [sectionId]: arr });
  };

  const renderSection = (s: (typeof FORM_SECTIONS)[number]) => (
    <div
      key={s.id}
      onDragOver={e => e.preventDefault()}
      onDrop={() => {
        if (dragName) move(dragName, s.id);
        setDragName(null);
      }}
      className="rounded-xl border border-slate-700 bg-slate-950 overflow-hidden"
    >
      <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] font-bold text-emerald-300">
        {s.label}
      </div>
      <div className="p-2 space-y-1 min-h-[40px]">
        {resolved[s.id].length === 0 && (
          <div className="text-[10px] text-slate-600 text-center py-1">මෙතැනට drag කරන්න</div>
        )}
        {resolved[s.id].map((name, idx) => (
          <div
            key={name}
            draggable
            onDragStart={() => setDragName(name)}
            onDragEnd={() => setDragName(null)}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.stopPropagation();
              if (dragName && dragName !== name) move(dragName, s.id, name);
              setDragName(null);
            }}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs cursor-grab active:cursor-grabbing ${
              dragName === name
                ? 'border-emerald-500 bg-emerald-950/30 opacity-50'
                : 'border-slate-800 bg-slate-900 hover:border-slate-600'
            }`}
          >
            <GripVertical className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            <span className="flex-1 truncate text-slate-200">{name}</span>
            <select
              value={s.id}
              onChange={e => move(name, e.target.value)}
              className="w-16 bg-slate-950 border border-slate-700 rounded text-[10px] text-slate-400"
              title="වෙනත් කොටසකට ගෙනයන්න"
            >
              {FORM_SECTIONS.map(o => (
                <option key={o.id} value={o.id}>
                  {o.label.split(' (')[0].slice(0, 14)}
                </option>
              ))}
            </select>
            <button
              onClick={() => shift(s.id, idx, -1)}
              disabled={idx === 0}
              className="p-0.5 rounded bg-slate-950 text-slate-300 disabled:opacity-30"
            >
              <ArrowUp className="h-3 w-3" />
            </button>
            <button
              onClick={() => shift(s.id, idx, 1)}
              disabled={idx === resolved[s.id].length - 1}
              className="p-0.5 rounded bg-slate-950 text-slate-300 disabled:opacity-30"
            >
              <ArrowDown className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 pb-2 border-b border-slate-800">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Health 730a පත්‍ර සැලැස්ම (Form Layout – Drag &amp; Drop)
          </h3>
          <p className="text-xs text-slate-400">
            මුද්‍රිත පත්‍රයේ ඒ ඒ ආහාර ද්‍රව්‍යය තිබෙන කොටසට සහ පේළියට drag කරන්න. (දුරකථනයේදී ▲▼ සහ කොටස තෝරන කොටුව භාවිතා කරන්න.)
            ඇණවුම් තිරයේ "730a පෙනුම" මෙම සැලැස්ම අනුව පෙන්වයි.
          </p>
        </div>
        <button
          onClick={() => commit({})}
          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0"
        >
          <RotateCcw className="h-3 w-3" />
          <span>පෙරනිමියට</span>
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-slate-400">වම් පැත්ත (Left half)</div>
          {FORM_SECTIONS.filter(s => s.side === 'left').map(renderSection)}
        </div>
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-slate-400">දකුණු පැත්ත (Right half)</div>
          {FORM_SECTIONS.filter(s => s.side === 'right').map(renderSection)}
        </div>
      </div>
    </div>
  );
};
