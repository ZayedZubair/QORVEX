interface QorvexLogoProps {
  /** Render a minimal single-letter typographic mark (e.g. collapsed sidebar). */
  compact?: boolean;
  /** Force light-on-dark ink (midnight hero/footer) or adapt to active theme. */
  tone?: 'auto' | 'onDark';
  /** Visual scale preset. */
  size?: 'sm' | 'md' | 'lg';
  /** Optionally display the official tagline beneath the wordmark. */
  showTagline?: boolean;
}

const WORDMARK_SIZE = {
  sm: 'text-[13px] tracking-[0.18em]',
  md: 'text-[15px] tracking-[0.22em]',
  lg: 'text-[19px] tracking-[0.24em]',
};

/**
 * Official QORVEX text-based wordmark.
 */
export function QorvexLogo({
  compact = false,
  tone = 'auto',
  size = 'md',
  showTagline = false,
}: QorvexLogoProps) {
  const wordColor = tone === 'onDark' ? 'text-white' : 'ev-text-primary';
  const taglineColor = tone === 'onDark' ? 'text-slate-400' : 'ev-text-muted';

  return (
    <span className="inline-flex items-center min-w-0 select-none">
      {compact ? (
        <span
          className={`font-semibold uppercase text-[17px] leading-none tracking-tight ${wordColor}`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Q
        </span>
      ) : (
        <span className="flex flex-col leading-none min-w-0">
          <span
            className={`font-semibold uppercase ${WORDMARK_SIZE[size]} ${wordColor} whitespace-nowrap`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            QORVEX
          </span>
          {showTagline && (
            <span className={`text-[10px] font-medium tracking-[0.04em] mt-1 ${taglineColor} whitespace-nowrap`}>
              Intelligence in Every Charge.
            </span>
          )}
        </span>
      )}
    </span>
  );
}
