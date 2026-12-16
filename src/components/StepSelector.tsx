import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';

interface StepSelectorProps {
  presets: number[];
  value: number;
  onChange: (next: number) => void;
  onAddPreset: (value: number) => void;
  onRemovePreset: (value: number) => void;
}

export function StepSelector({
  presets,
  value,
  onChange,
  onAddPreset,
  onRemovePreset,
}: StepSelectorProps) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const commitAdd = () => {
    const parsed = Number(draft.replace(/[^0-9]/g, ''));
    if (parsed > 0) {
      onAddPreset(parsed);
    }
    setAdding(false);
    setDraft('');
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {presets.map((preset) => {
        const active = value === preset;
        return (
          <div
            key={preset}
            className={`flex h-9 shrink-0 items-center rounded-xl transition-all ${
              active
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30 dark:bg-blue-500'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={() => onChange(preset)}
              className="h-full px-2.5 text-xs font-bold tabular-nums active:scale-95"
            >
              {preset.toLocaleString('vi-VN')}
            </button>
            {presets.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemovePreset(preset);
                }}
                aria-label={`Xóa nút ${preset}`}
                className={`mr-1 flex h-5 w-5 items-center justify-center rounded-lg ${
                  active
                    ? 'text-blue-100 hover:bg-white/20'
                    : 'text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        );
      })}

      {adding ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            commitAdd();
          }}
          className="flex h-9 shrink-0 items-center gap-1 rounded-xl bg-blue-50 px-2 ring-1 ring-blue-500 dark:bg-blue-500/15"
        >
          <input
            autoFocus
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder="Số..."
            className="w-16 bg-transparent text-xs font-bold text-slate-900 outline-none tabular-nums dark:text-white"
          />
          <button
            type="submit"
            className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-white"
            aria-label="Thêm nút bước"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex h-9 shrink-0 items-center gap-1 rounded-xl border border-dashed border-slate-300 px-2.5 text-xs font-bold text-slate-600 transition active:scale-95 dark:border-slate-700 dark:text-slate-300"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm nút
        </button>
      )}
    </div>
  );
}
