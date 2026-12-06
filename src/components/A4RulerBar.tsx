import React from 'react';
import { MoveHorizontal, Ruler } from 'lucide-react';

interface A4RulerBarProps {
  fontSizePx: number;
  marginMm: number;
  layoutColumns: '1-col' | '2-col';
}

export interface ReadabilityInfo {
  label: string;
  hindiHint: string;
  badgeClass: string;
}

export function getFontReadabilityInfo(fontSizePx: number): ReadabilityInfo {
  if (fontSizePx <= 9.5) {
    return {
      label: `${fontSizePx.toFixed(1)}px — Pocket Cheat-Sheet (Small Print)`,
      hindiHint: 'कम से कम पेज (बारीक प्रिंट)',
      badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
    };
  }
  if (fontSizePx <= 11.5) {
    return {
      label: `${fontSizePx.toFixed(1)}px — Ideal Exam Print`,
      hindiHint: 'परीक्षा रिवीजन हेतु सर्वोत्तम',
      badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-300',
    };
  }
  if (fontSizePx <= 13.5) {
    return {
      label: `${fontSizePx.toFixed(1)}px — Comfortable Standard Print`,
      hindiHint: 'आरामदायक मानक A4 प्रिंट',
      badgeClass: 'bg-sky-50 text-sky-900 border-sky-300',
    };
  }
  return {
    label: `${fontSizePx.toFixed(1)}px — Large Print`,
    hindiHint: 'बड़ा व अत्यंत स्पष्ट फ़ॉन्ट',
    badgeClass: 'bg-indigo-50 text-indigo-900 border-indigo-300',
  };
}

export const A4RulerBar: React.FC<A4RulerBarProps> = ({
  fontSizePx,
  marginMm,
  layoutColumns,
}) => {
  const usableWidthMm = Math.max(100, 210 - marginMm * 2);
  const readability = getFontReadabilityInfo(fontSizePx);

  // Build exact millimeter ticks from 0mm to 210mm (0cm to 21cm)
  const ticks: React.ReactNode[] = [];
  for (let mm = 0; mm <= 210; mm++) {
    const isCm = mm % 10 === 0;
    const isHalfCm = !isCm && mm % 5 === 0;
    const tickH = isCm ? 11 : isHalfCm ? 7 : 4;
    const stroke = isCm ? '#0f172a' : isHalfCm ? '#475569' : '#94a3b8';
    const strokeWidth = isCm ? 0.45 : 0.25;

    ticks.push(
      <line
        key={`t-${mm}`}
        x1={mm}
        y1={26}
        x2={mm}
        y2={26 - tickH}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    );

    if (isCm) {
      const cm = mm / 10;
      const anchor = mm === 0 ? 'start' : mm === 210 ? 'end' : 'middle';
      const labelX = mm === 0 ? 0.8 : mm === 210 ? 209.2 : mm;
      ticks.push(
        <text
          key={`lbl-${cm}`}
          x={labelX}
          y={11}
          textAnchor={anchor}
          fontSize="3.4"
          fontWeight="700"
          fill="#0f172a"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
        >
          {cm === 0 ? '0cm' : cm === 21 ? '21cm' : String(cm)}
        </text>
      );
    }
  }

  return (
    <div
      className="a4-ruler-bar no-print mb-2 select-none"
      style={{ width: '210mm', minWidth: '210mm' }}
    >
      {/* Info header above the physical ruler */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-slate-900 text-slate-100 rounded-t-md text-[11px] font-medium">
        <div className="flex items-center gap-2">
          <Ruler className="w-3.5 h-3.5 text-teal-400 shrink-0" />
          <span className="font-bold text-white">
            1:1 Physical A4 Scale (210mm × 297mm)
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-amber-300 tabular-nums">
            मार्जिन: {marginMm}mm · प्रिंट चौड़ाई: {usableWidthMm}mm (
            {layoutColumns === '2-col' ? '2-Col' : '1-Col'})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-teal-300 font-semibold">{readability.label}</span>
          <span className="inline-flex items-center gap-1 text-slate-300">
            <MoveHorizontal className="w-3.5 h-3.5" />
            बाएँ-दाएँ स्लाइड करें
          </span>
        </div>
      </div>

      {/* Exact 210mm (0cm - 21cm) physical millimeter ruler */}
      <div className="bg-amber-50/90 border-x border-b border-slate-400 rounded-b-sm overflow-hidden">
        <svg
          viewBox="0 0 210 26"
          width="210mm"
          height="26"
          preserveAspectRatio="none"
          className="block w-full h-[26px]"
          aria-label="0 cm से 21 cm असली A4 कागज़ पैमाना"
        >
          {/* Shaded left & right margin zones */}
          <rect
            x="0"
            y="0"
            width={marginMm}
            height="26"
            fill="#fde68a"
            opacity="0.7"
          />
          <rect
            x={210 - marginMm}
            y="0"
            width={marginMm}
            height="26"
            fill="#fde68a"
            opacity="0.7"
          />
          {/* Printable inner zone subtle highlight */}
          <rect
            x={marginMm}
            y="0"
            width={usableWidthMm}
            height="26"
            fill="#ffffff"
            opacity="0.65"
          />
          {/* Margin boundary vertical guides */}
          <line
            x1={marginMm}
            y1="0"
            x2={marginMm}
            y2="26"
            stroke="#0f766e"
            strokeWidth="0.45"
            strokeDasharray="1.2,0.8"
          />
          <line
            x1={210 - marginMm}
            y1="0"
            x2={210 - marginMm}
            y2="26"
            stroke="#0f766e"
            strokeWidth="0.45"
            strokeDasharray="1.2,0.8"
          />
          {/* 2-Column center guide */}
          {layoutColumns === '2-col' && (
            <line
              x1={105}
              y1="0"
              x2={105}
              y2="26"
              stroke="#6366f1"
              strokeWidth="0.4"
              strokeDasharray="1.5,1"
            />
          )}
          {/* Millimeter & Centimeter ticks */}
          {ticks}
        </svg>
      </div>
    </div>
  );
};
