"use client";
import { useState, useCallback } from "react";
import ImageUpload from "./components/ImageUpload";
import DesignControls, { DesignConfig } from "./components/DesignControls";
import BeforeAfter from "./components/BeforeAfter";
import HistoryPanel, { HistoryEntry } from "./components/HistoryPanel";
import { buildPrompt } from "./lib/buildPrompt";

const DEFAULT_CONFIG: DesignConfig = {
  style: "scandinavian",
  furniture: ["wardrobe", "desk", "plants"],
  colors: "warm_neutral",
  customPrompt: "",
};

type Status = "idle" | "generating" | "done" | "error";

export default function Home() {
  const [sourceBase64, setSourceBase64] = useState<string | null>(null);
  const [sourceMime, setSourceMime] = useState("image/jpeg");
  const [config, setConfig] = useState<DesignConfig>(DEFAULT_CONFIG);
  const [status, setStatus] = useState<Status>("idle");
  const [resultBase64, setResultBase64] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  const handleImage = useCallback((b64: string, mime: string) => {
    setSourceBase64(b64);
    setSourceMime(mime);
    setResultBase64(null);
    setStatus("idle");
    setActiveHistoryId(null);
  }, []);

  const handleSelectHistory = (id: string) => {
    const entry = history.find((h) => h.id === id);
    if (entry) {
      setResultBase64(entry.thumbBase64);
      setActiveHistoryId(id);
    }
  };

  const handleGenerate = async () => {
    if (!sourceBase64) return;
    setStatus("generating");
    setErrorMsg("");

    const prompt = buildPrompt(config);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: sourceBase64, mimeType: sourceMime, prompt }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMsg(data.error ?? "Generation failed");
        setStatus("error");
        return;
      }

      setResultBase64(data.imageBase64);
      setStatus("done");

      const id = crypto.randomUUID();
      const label = `${config.style.charAt(0).toUpperCase() + config.style.slice(1)} · ${config.colors.replace("_", " ")}`;
      setHistory((prev) => [
        { id, thumbBase64: data.imageBase64, label, timestamp: new Date() },
        ...prev.slice(0, 9),
      ]);
      setActiveHistoryId(id);
    } catch (e) {
      setErrorMsg(String(e));
      setStatus("error");
    }
  };

  const handleDownload = () => {
    if (!resultBase64) return;
    const a = document.createElement("a");
    a.href = `data:image/png;base64,${resultBase64}`;
    a.download = `room-design-${Date.now()}.png`;
    a.click();
  };

  const activeResult =
    activeHistoryId
      ? (history.find((h) => h.id === activeHistoryId)?.thumbBase64 ?? resultBase64)
      : resultBase64;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div>
            <h1 className="font-bold text-slate-800 leading-none">Room Designer</h1>
            <p className="text-xs text-slate-400 mt-0.5">Powered by Gemini AI</p>
          </div>
        </div>
        {activeResult && (
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
          </button>
        )}
      </header>

      {/* Main layout */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-screen-2xl mx-auto w-full">
        {/* Left sidebar — controls */}
        <aside className="w-full lg:w-80 xl:w-96 bg-white border-r border-slate-200 flex flex-col overflow-y-auto">
          <div className="p-5 flex flex-col gap-6">
            <section>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
                Room Photo
              </h3>
              <ImageUpload image={sourceBase64} onImage={handleImage} />
            </section>

            <DesignControls config={config} onChange={setConfig} />

            <button
              onClick={handleGenerate}
              disabled={!sourceBase64 || status === "generating"}
              className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2
                ${!sourceBase64 || status === "generating"
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-lg active:scale-95"
                }`}
            >
              {status === "generating" ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Generating…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  {status === "done" ? "Regenerate" : "Generate Design"}
                </>
              )}
            </button>

            {status === "error" && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {errorMsg}
              </div>
            )}

            <HistoryPanel
              entries={history}
              activeId={activeHistoryId}
              onSelect={handleSelectHistory}
            />
          </div>
        </aside>

        {/* Right panel — preview */}
        <main className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          {!sourceBase64 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-24">
              <div className="w-20 h-20 rounded-3xl bg-indigo-100 flex items-center justify-center">
                <svg className="w-10 h-10 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-700">Upload a room photo to start</h2>
                <p className="text-slate-400 mt-1 text-sm max-w-xs">
                  Choose your style, pick furniture, and let AI redesign your room in seconds.
                </p>
              </div>
            </div>
          ) : status === "generating" ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-5 py-24">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
                <div className="absolute inset-0 rounded-full border-4 border-t-indigo-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-8 h-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
              </div>
              <div className="text-center">
                <p className="font-semibold text-slate-700">Designing your room…</p>
                <p className="text-sm text-slate-400 mt-1">This usually takes 30–60 seconds</p>
              </div>
            </div>
          ) : activeResult && sourceBase64 ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-700">Before / After</h2>
                <p className="text-xs text-slate-400">Drag the slider to compare</p>
              </div>
              <BeforeAfter before={sourceBase64} after={activeResult} />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-2">Original</p>
                  <img
                    src={`data:image/jpeg;base64,${sourceBase64}`}
                    className="w-full rounded-2xl object-cover shadow-sm"
                    alt="Original"
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-2">Redesigned</p>
                  <img
                    src={`data:image/png;base64,${activeResult}`}
                    className="w-full rounded-2xl object-cover shadow-sm"
                    alt="Redesigned"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-24 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
                <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-slate-600">Configure your design and hit Generate</p>
                <p className="text-sm text-slate-400 mt-1">Your redesigned room will appear here</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
