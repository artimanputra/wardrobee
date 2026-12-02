"use client";

import { useRef, useState, type DragEvent } from "react";
import { CloudUpload } from "lucide-react";

export const ACCEPTED = ".jpg,.jpeg,.png,.webp,.heic,.heif";
export const MAX_MB = 10;

interface UploadDropzoneProps {
  onFile: (file: File) => void;
  uploading: boolean;
  compact?: boolean;
}

export default function UploadDropzone({ onFile, uploading, compact }: UploadDropzoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={`flex flex-col items-center rounded-2xl border-2 border-dashed text-center transition-colors ${
        over ? "border-rose bg-blush/50" : "border-rose/50 bg-ivory"
      } ${compact ? "px-5 py-6" : "px-5 py-10"}`}
    >
      <CloudUpload className="h-7 w-7 text-rose" strokeWidth={1.25} aria-hidden />
      <p className="mt-4 text-sm font-semibold text-ink">
        {uploading ? "Preparing your photo…" : compact ? "Drop a different photo" : "Drag & drop a photo here"}
      </p>
      <button
        type="button"
        disabled={uploading}
        onClick={() => input.current?.click()}
        className="mt-4 rounded-lg border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-rose/50 disabled:opacity-60"
      >
        {compact ? "Choose another" : "Browse Photos"}
      </button>
      <p className="mt-4 text-[11px] text-muted">JPG, PNG, HEIC or WebP · Up to {MAX_MB} MB</p>
      <input
        ref={input}
        type="file"
        accept={ACCEPTED}
        className="sr-only"
        aria-label="Choose a photo"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = ""; // allow picking the same file again
        }}
      />
    </div>
  );
}
