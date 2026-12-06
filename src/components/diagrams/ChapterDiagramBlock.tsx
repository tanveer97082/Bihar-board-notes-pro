import React, { useState } from 'react';
import { DiagramMeta } from '../../types/biology';
import { DiagramsPart1 } from './DiagramsPart1';
import { DiagramsPart2 } from './DiagramsPart2';

interface ChapterDiagramBlockProps {
  chapterId: number;
  diagram: DiagramMeta;
  isBoardStyle?: boolean;
}

export const ChapterDiagramBlock: React.FC<ChapterDiagramBlockProps> = ({
  chapterId,
  diagram,
  isBoardStyle = true,
}) => {
  const [activeLabelId, setActiveLabelId] = useState<string | null>(null);
  const activeNote = diagram.labels.find((l) => l.id === activeLabelId) ?? null;

  return (
    <section
      id={`chapter-${chapterId}-diagram`}
      className={`print-avoid-break mt-4 rounded-md bg-white overflow-hidden ${
        isBoardStyle
          ? 'border-[1.5px] border-black'
          : 'border border-slate-200'
      }`}
    >
      <div
        className={`px-3.5 py-2 flex flex-wrap items-baseline justify-between gap-2 ${
          isBoardStyle
            ? 'bg-[#f4f7ff] border-b border-slate-900'
            : 'bg-slate-50 border-b border-slate-200'
        }`}
      >
        <div>
          <h3
            className={`text-[14px] font-bold ${
              isBoardStyle ? 'text-[#0d47a1]' : 'text-slate-900'
            }`}
          >
            {diagram.title}
          </h3>
          <p className="text-[12px] text-slate-600">{diagram.subtitle}</p>
        </div>
        <span className="text-[11px] text-slate-500 no-print">
          भाग पर क्लिक कर विवरण देखें
        </span>
      </div>

      <div className="p-2.5 bg-white">
        {chapterId <= 8 ? (
          <DiagramsPart1 chapterId={chapterId} activeLabelId={activeLabelId} />
        ) : (
          <DiagramsPart2 chapterId={chapterId} activeLabelId={activeLabelId} />
        )}
      </div>

      {/* Interactive Label Explorer (Screen) */}
      <div className="px-3.5 py-2 border-t border-slate-200 bg-slate-50/70 no-print">
        <div className="flex flex-wrap items-center gap-1.5">
          {diagram.labels.map((item) => {
            const isSelected = activeLabelId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveLabelId(isSelected ? null : item.id)}
                className={`px-2.5 py-1 text-[12px] font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? isBoardStyle
                      ? 'bg-[#1b5e20] text-white border-[#1b5e20]'
                      : 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#0d47a1] hover:text-[#0d47a1]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        {activeNote && (
          <div className="mt-2 pt-2 border-t border-slate-200 text-[12.5px] text-slate-800">
            <span className="font-bold text-[#1b5e20]">{activeNote.label}: </span>
            {activeNote.detail}
          </div>
        )}
      </div>

      {/* Print-friendly Label Key */}
      <div className="hidden print-only px-3.5 py-1.5 border-t border-slate-300 bg-slate-50/50">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-800">
          {diagram.labels.map((item) => (
            <div key={item.id}>
              <span className="font-bold text-slate-950">{item.label}: </span>
              <span>{item.detail}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-3.5 py-1.5 border-t border-slate-200 text-[11.5px] text-slate-700 bg-white text-center font-medium">
        {diagram.caption}
      </div>
    </section>
  );
};
