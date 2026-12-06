import React, { useRef, useState } from 'react';
import { Camera, RotateCcw } from 'lucide-react';

interface OfflineDiagramSlotProps {
  id?: string;
  caption: string;
  children: React.ReactNode;
}

export const OfflineDiagramSlot: React.FC<OfflineDiagramSlotProps> = ({
  id,
  caption,
  children,
}) => {
  const [customImageSrc, setCustomImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        setCustomImageSrc(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetImage = () => {
    setCustomImageSrc(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div
      id={id}
      data-pdf-block
      data-pdf-gap="2.2"
      className="diagram-slot print-avoid-break"
    >
      <div className="diagram-slot-body">
        <div
          className="diagram-svg-wrap"
          style={{ display: customImageSrc ? 'none' : 'block' }}
        >
          {children}
        </div>
        <img
          src={customImageSrc ?? undefined}
          alt={caption}
          className="ncert-custom-img"
          style={{ display: customImageSrc ? 'block' : 'none' }}
        />
      </div>

      <div className="diagram-caption flex flex-wrap items-center justify-between gap-2">
        <span className="flex-1 text-center">{caption}</span>
        <div
          className="diagram-controls no-print inline-flex items-center gap-1.5"
          data-keep-offline-control="true"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            data-ncert-file-input="true"
            onChange={handleFileChange}
          />
          <button
            type="button"
            data-ncert-load-btn="true"
            onClick={() => fileInputRef.current?.click()}
            className="btn-img-load inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-noto font-semibold rounded border border-slate-400 bg-white text-slate-800 hover:bg-blue-50 hover:border-blue-600 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Camera className="w-3 h-3 text-blue-700" />
            📷 Replace with NCERT Photo
          </button>
          <button
            type="button"
            data-ncert-reset-btn="true"
            onClick={handleResetImage}
            style={{ display: customImageSrc ? 'inline-flex' : 'none' }}
            className="btn-img-reset items-center gap-1 px-2 py-0.5 text-[11px] font-noto font-semibold rounded border border-rose-400 bg-rose-50 text-rose-800 hover:bg-rose-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            ↩️ Restore SVG
          </button>
        </div>
      </div>
    </div>
  );
};
