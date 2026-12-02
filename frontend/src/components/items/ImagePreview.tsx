"use client";

import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Check, Crop, ImageUp, RotateCw, Wand2 } from "lucide-react";

export type Rotation = 0 | 90 | 180 | 270;

interface ImagePreviewProps {
  src: string | null;
  fileLabel: string | null;
  rotation: Rotation;
  onRotate: (r: Rotation) => void;
  crop: Area | null;
  onCrop: (area: Area | null) => void;
}

/**
 * Shows the uploaded photo. Rotate and crop are only recorded here;
 * the backend applies them to the saved image.
 */
export default function ImagePreview({ src, fileLabel, rotation, onRotate, crop, onCrop }: ImagePreviewProps) {
  const [cropping, setCropping] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pending, setPending] = useState<Area | null>(null);

  const tool = "flex flex-col items-center gap-2 text-xs text-ink disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <section aria-label="Image preview" className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold text-ink">Image preview</h2>
        {crop && !cropping && <span className="rounded-full bg-sage px-3 py-1 text-[11px] text-sage-dark">Cropped</span>}
      </div>

      <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-xl bg-canvas sm:aspect-[5/4]">
        {!src ? (
          <div className="grid h-full place-items-center px-6 text-center">
            <div>
              <ImageUp className="mx-auto h-8 w-8 text-muted/60" strokeWidth={1.25} aria-hidden />
              <p className="mt-3 text-xs text-muted">Your photo will appear here once it’s uploaded.</p>
              <p className="mt-1 text-[11px] text-muted/80">Tip: lay the piece flat on a plain background in soft daylight.</p>
            </div>
          </div>
        ) : cropping ? (
          <Cropper
            image={src}
            crop={position}
            zoom={zoom}
            rotation={rotation}
            aspect={4 / 5}
            onCropChange={setPosition}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setPending(pixels)}
            objectFit="contain"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image
          <img
            src={src}
            alt="Uploaded piece"
            className="h-full w-full object-contain transition-transform duration-300"
            style={{ transform: `rotate(${rotation}deg)` }}
          />
        )}
      </div>

      {cropping ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
            className="w-32 accent-rose"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCropping(false)}
              className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onCrop(pending);
                setCropping(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose px-3 py-2 text-xs font-semibold text-ink"
            >
              <Check className="h-3.5 w-3.5" aria-hidden /> Apply crop
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-3">
          <button type="button" disabled={!src} onClick={() => setCropping(true)} className={tool}>
            <Crop className="h-5 w-5 text-rose" strokeWidth={1.5} aria-hidden /> {crop ? "Re-crop" : "Crop"}
          </button>
          <button
            type="button"
            disabled={!src}
            onClick={() => {
              onRotate(((rotation + 90) % 360) as Rotation);
              onCrop(null); // a crop drawn before rotating no longer lines up
            }}
            className={tool}
          >
            <RotateCw className="h-5 w-5 text-rose" strokeWidth={1.5} aria-hidden /> Rotate
          </button>
          <button type="button" disabled className={tool} title="Background removal is coming soon">
            <Wand2 className="h-5 w-5 text-rose" strokeWidth={1.5} aria-hidden /> Remove BG
            <span className="-mt-1 text-[9px] text-muted">Coming soon</span>
          </button>
        </div>
      )}

      {fileLabel && <p className="mt-4 truncate text-[11px] text-muted">{fileLabel}</p>}
    </section>
  );
}
