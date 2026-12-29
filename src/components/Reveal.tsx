import { ReactNode, useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
  /** When true, content starts visible immediately (use for above-the-fold hero). */
  immediate?: boolean;
}

/**
 * Lightweight, accessible scroll-triggered reveal wrapper.
 * Uses IntersectionObserver with compositor-only transform/opacity transitions
 * and automatically respects prefers-reduced-motion.
 */
export function Reveal({ children, delayMs = 0, className = '', immediate = false }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (immediate) return true;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`ev-reveal ${visible ? 'ev-reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
