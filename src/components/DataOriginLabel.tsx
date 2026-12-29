export type DataOrigin = 'Original' | 'Calculated' | 'Estimated' | 'Simulated' | 'Predicted' | 'Pending';

const ORIGIN_CLASS: Record<DataOrigin, string> = {
  Original: 'ev-profit',
  Calculated: 'ev-accent-teal',
  Estimated: 'ev-amber',
  Simulated: 'ev-amber',
  Predicted: 'ev-accent-blue',
  Pending: 'ev-text-muted',
};

const ORIGIN_DARK_CLASS: Record<DataOrigin, string> = {
  Original: 'text-[#34D399]',
  Calculated: 'text-[#2DD4BF]',
  Estimated: 'text-[#FBBF24]',
  Simulated: 'text-[#FBBF24]',
  Predicted: 'text-[#60A5FA]',
  Pending: 'text-slate-400',
};

interface DataOriginLabelProps {
  origin: DataOrigin;
  suffix?: string;
  onDark?: boolean;
}

/**
 * Unboxed typographic data-origin indicator (zero-pill discipline).
 * Readable on both light content surfaces and midnight highlight bands.
 */
export function DataOriginLabel({ origin, suffix, onDark = false }: DataOriginLabelProps) {
  const colorClass = onDark ? ORIGIN_DARK_CLASS[origin] : ORIGIN_CLASS[origin];
  return (
    <span className={`text-[11px] font-medium whitespace-nowrap ${colorClass}`}>
      {origin}
      {suffix ? ` · ${suffix}` : ''}
    </span>
  );
}
