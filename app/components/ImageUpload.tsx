"use client";
import { useCallback, useRef, useState } from "react";

interface Props {
  image: string | null;
  onImage: (base64: string, mime: string, file: File) => void;
}

export default function ImageUpload({ image, onImage }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const base64 = dataUrl.split(",")[1];
        onImage(base64, file.type, file);
      };
      reader.readAsDataURL(file);
    },
    [onImage]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith("image/")) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div
      onClick={() => !image && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`relative w-full rounded-2xl overflow-hidden border-2 transition-all cursor-pointer
        ${image ? "border-transparent" : dragging
          ? "border-indigo-400 bg-indigo-50"
          : "border-dashed border-slate-300 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/40"
        }`}
      style={{ minHeight: image ? 0 : 220 }}
    >
      {image ? (
        <>
          <img src={`data:image/png;base64,${image}`} alt="Room" className="w-full object-cover rounded-2xl" />
          <button
            onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
            className="absolute bottom-3 right-3 bg-black/60 hover:bg-black/80 text-white text-xs px-3 py-1.5 rounded-lg backdrop-blur-sm transition"
          >
            Change photo
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-full py-14 gap-3 select-none">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center">
            <svg className="w-7 h-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          <div className="text-center">
            <p className="font-medium text-slate-700">Drop your room photo here</p>
            <p className="text-sm text-slate-400 mt-1">or click to browse · PNG, JPG, WEBP</p>
          </div>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
    </div>
  );
}
