import React, { useRef, useState } from 'react';
import { Camera, RotateCcw } from 'lucide-react';
import { DiagramMeta } from '../../types/biology';
import { DiagramsPart1 } from './DiagramsPart1';
import { DiagramsPart2 } from './DiagramsPart2';

interface ChapterDiagramBlockProps {
  chapterId: number;
  diagram: DiagramMeta;
}

export const ChapterDiagramBlock: React.FC<ChapterDiagramBlockProps> = ({
  chapterId,
  diagram,
}) => {
  const [activeLabelId, setActiveLabelId] = useState<string | null>(null);
  const [customImageSrc, setCustomImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeNote = diagram.labels.find((l) => l.id === activeLabelId) ?? null;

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
    <section
      id={`chapter-${chapterId}-diagram`}
      className="diagram-slot print-avoid-break"
    >
      <div className="diagram-slot-header">
        <div>
          <h3 className="text-[14px] font-bold text-[#1e3a8a] font-noto m-0">
            {diagram.title}
          </h3>
          <p className="text-[11.5px] text-slate-600 font-noto m-0">
            {diagram.subtitle}
          </p>
        </div>

        {/* Offline NCERT Photo Loader Controls — kept in exported HTML via data-keep-offline-control */}
        <div
          className="diagram-controls no-print flex items-center gap-1.5"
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
            className="btn-img-load inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-noto font-semibold rounded border border-slate-400 bg-white text-slate-800 hover:bg-blue-50 hover:border-blue-600 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5 text-blue-700" />
            📷 Replace with NCERT Photo
          </button>
          <button
            type="button"
            data-ncert-reset-btn="true"
            onClick={handleResetImage}
            style={{ display: customImageSrc ? 'inline-flex' : 'none' }}
            className="btn-img-reset items-center gap-1 px-2 py-1 text-[11px] font-noto font-semibold rounded border border-rose-400 bg-rose-50 text-rose-800 hover:bg-rose-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            ↩️ Restore SVG
          </button>
        </div>
      </div>

      <div className="diagram-slot-body">
        <div
          className="diagram-svg-wrap"
          style={{ display: customImageSrc ? 'none' : 'block' }}
        >
          {chapterId <= 8 ? (
            <DiagramsPart1 chapterId={chapterId} activeLabelId={activeLabelId} />
          ) : (
            <DiagramsPart2 chapterId={chapterId} activeLabelId={activeLabelId} />
          )}
        </div>
        <img
          src={customImageSrc ?? undefined}
          alt={diagram.title}
          className="ncert-custom-img"
          style={{ display: customImageSrc ? 'block' : 'none' }}
        />
      </div>

      {/* Interactive Label Explorer (Web App Screen Only — stripped on print/HTML export) */}
      {!customImageSrc && (
        <div className="px-3 py-2 border-t border-slate-200 bg-slate-50/70 no-print">
          <div className="flex flex-wrap items-center gap-1.5">
            {diagram.labels.map((item) => {
              const isSelected = activeLabelId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveLabelId(isSelected ? null : item.id)}
                  className={`px-2 py-0.5 text-[11.5px] font-noto font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#14532d] text-white border-[#14532d]'
                      : 'bg-white text-slate-800 border-slate-300 hover:border-blue-700 hover:text-blue-800'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          {activeNote && (
            <div className="mt-1.5 pt-1.5 border-t border-slate-200 text-[12px] text-slate-800 text-left">
              <span className="font-bold text-[#14532d]">{activeNote.label}: </span>
              {activeNote.detail}
            </div>
          )}
        </div>
      )}

      {/* Compact Print-friendly Label Key */}
      <div className="diagram-label-key px-3 py-1.5 border-t border-slate-200 bg-slate-50/50 text-left">
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-noto text-slate-800">
          {diagram.labels.map((item) => (
            <div key={item.id}>
              <span className="font-bold text-slate-950">{item.label}: </span>
              <span>{item.detail}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="diagram-caption">{diagram.caption}</div>
    </section>
  );
};
