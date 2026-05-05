"use client";

export type StylePreset =
  | "scandinavian"
  | "modern"
  | "industrial"
  | "japandi"
  | "bohemian"
  | "traditional";

export type FurnitureItem =
  | "wardrobe"
  | "desk"
  | "plants"
  | "rug"
  | "curtains"
  | "bookshelf"
  | "pendant_light"
  | "armchair";

export type ColorScheme =
  | "warm_neutral"
  | "cool_grey"
  | "earthy"
  | "monochrome"
  | "sage_green"
  | "terracotta";

export interface DesignConfig {
  style: StylePreset;
  furniture: FurnitureItem[];
  colors: ColorScheme;
  customPrompt: string;
}

interface Props {
  config: DesignConfig;
  onChange: (config: DesignConfig) => void;
}

const STYLES: { id: StylePreset; label: string; emoji: string }[] = [
  { id: "scandinavian", label: "Scandinavian", emoji: "🌿" },
  { id: "modern", label: "Modern", emoji: "◼" },
  { id: "industrial", label: "Industrial", emoji: "⚙️" },
  { id: "japandi", label: "Japandi", emoji: "🍃" },
  { id: "bohemian", label: "Bohemian", emoji: "🌸" },
  { id: "traditional", label: "Traditional", emoji: "🏛️" },
];

const FURNITURE: { id: FurnitureItem; label: string; icon: string }[] = [
  { id: "wardrobe", label: "Wardrobe", icon: "🚪" },
  { id: "desk", label: "Desk", icon: "💻" },
  { id: "plants", label: "Plants", icon: "🪴" },
  { id: "rug", label: "Area Rug", icon: "▦" },
  { id: "curtains", label: "Curtains", icon: "🪟" },
  { id: "bookshelf", label: "Bookshelf", icon: "📚" },
  { id: "pendant_light", label: "Pendant Light", icon: "💡" },
  { id: "armchair", label: "Armchair", icon: "🪑" },
];

const COLORS: { id: ColorScheme; label: string; swatches: string[] }[] = [
  { id: "warm_neutral", label: "Warm Neutral", swatches: ["#E8DDD0", "#C4A882", "#8B6F47"] },
  { id: "cool_grey", label: "Cool Grey", swatches: ["#E2E8F0", "#94A3B8", "#475569"] },
  { id: "earthy", label: "Earthy Tones", swatches: ["#D47C5A", "#8B7355", "#4A5240"] },
  { id: "monochrome", label: "Monochrome", swatches: ["#F5F5F5", "#9E9E9E", "#212121"] },
  { id: "sage_green", label: "Sage Green", swatches: ["#C8D5B9", "#8FAE8E", "#4A6741"] },
  { id: "terracotta", label: "Terracotta", swatches: ["#E8C4A0", "#C17A5A", "#7A3D2A"] },
];

export default function DesignControls({ config, onChange }: Props) {
  const toggle = (item: FurnitureItem) => {
    const next = config.furniture.includes(item)
      ? config.furniture.filter((f) => f !== item)
      : [...config.furniture, item];
    onChange({ ...config, furniture: next });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Style */}
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
          Interior Style
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {STYLES.map((s) => (
            <button
              key={s.id}
              onClick={() => onChange({ ...config, style: s.id })}
              className={`flex flex-col items-center gap-1 py-3 rounded-xl border text-sm font-medium transition-all
                ${config.style === s.id
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/40"
                }`}
            >
              <span className="text-xl">{s.emoji}</span>
              <span className="text-xs">{s.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Furniture */}
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
          Add Furniture & Elements
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {FURNITURE.map((f) => {
            const active = config.furniture.includes(f.id);
            return (
              <button
                key={f.id}
                onClick={() => toggle(f.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all
                  ${active
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
                  }`}
              >
                <span className="text-base">{f.icon}</span>
                <span>{f.label}</span>
                {active && (
                  <svg className="w-4 h-4 ml-auto text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Color Scheme */}
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
          Color Palette
        </h3>
        <div className="flex flex-col gap-2">
          {COLORS.map((c) => (
            <button
              key={c.id}
              onClick={() => onChange({ ...config, colors: c.id })}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all
                ${config.colors === c.id
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
                }`}
            >
              <div className="flex gap-1">
                {c.swatches.map((sw) => (
                  <div key={sw} className="w-5 h-5 rounded-full border border-white shadow-sm" style={{ background: sw }} />
                ))}
              </div>
              <span>{c.label}</span>
              {config.colors === c.id && (
                <svg className="w-4 h-4 ml-auto text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Custom instruction */}
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
          Additional Instructions
        </h3>
        <textarea
          rows={3}
          placeholder="e.g. add a reading nook by the window, keep the existing electric meter visible..."
          value={config.customPrompt}
          onChange={(e) => onChange({ ...config, customPrompt: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
        />
      </section>
    </div>
  );
}
