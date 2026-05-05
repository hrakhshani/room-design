"use client";

export interface HistoryEntry {
  id: string;
  thumbBase64: string;
  label: string;
  timestamp: Date;
}

interface Props {
  entries: HistoryEntry[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export default function HistoryPanel({ entries, activeId, onSelect }: Props) {
  if (entries.length === 0) return null;

  return (
    <div>
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
        History
      </h3>
      <div className="flex flex-col gap-2">
        {entries.map((e) => (
          <button
            key={e.id}
            onClick={() => onSelect(e.id)}
            className={`flex items-center gap-3 p-2 rounded-xl border transition-all text-left
              ${activeId === e.id
                ? "border-indigo-500 bg-indigo-50"
                : "border-slate-200 bg-white hover:border-indigo-300"
              }`}
          >
            <img
              src={`data:image/png;base64,${e.thumbBase64}`}
              alt={e.label}
              className="w-14 h-10 object-cover rounded-lg flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-700 truncate">{e.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {e.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
