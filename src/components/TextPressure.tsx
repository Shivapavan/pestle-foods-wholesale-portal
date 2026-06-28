import React, { useRef, useEffect, useMemo } from 'react';

// Roboto Flex: supports wght (100–900), wdth (25–151), opsz (8–144)
const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..900&display=swap';

interface TextPressureProps {
  /** The string to render character-by-character */
  text: string;
  /** px — influence radius around cursor */
  radius?: number;
  /** Weight at rest (furthest from cursor) */
  minWeight?: number;
  /** Weight at contact (nearest to cursor) */
  maxWeight?: number;
  /** wdth axis at rest — percentage of normal width */
  minWidth?: number;
  /** wdth axis at contact */
  maxWidth?: number;
  /** CSS font-size value */
  fontSize?: string;
  /** Tailwind / custom className on the wrapper */
  className?: string;
  /** Inline styles on the wrapper */
  style?: React.CSSProperties;
  /** Letter color */
  color?: string;
  /** Smoothing: CSS transition duration on font-variation-settings */
  transitionMs?: number;
  /** Render each word on its own line */
  splitLines?: boolean;
}

export function TextPressure({
  text,
  radius = 160,
  minWeight = 100,
  maxWeight = 900,
  minWidth = 60,
  maxWidth = 120,
  fontSize = '1rem',
  className = '',
  style = {},
  color = 'currentColor',
  transitionMs = 60,
  splitLines = false,
}: TextPressureProps) {
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mouse = useRef({ x: -9999, y: -9999 });
  const raf = useRef(0);

  // Inject Roboto Flex once per page
  useEffect(() => {
    if (document.getElementById('__roboto-flex__')) return;
    const link = document.createElement('link');
    link.id = '__roboto-flex__';
    link.rel = 'stylesheet';
    link.href = FONT_URL;
    document.head.appendChild(link);
  }, []);

  // Flatten characters but remember word boundaries for splitLines
  const chars = useMemo(() => [...text], [text]);

  useEffect(() => {
    spanRefs.current = spanRefs.current.slice(0, chars.length);
  }, [chars.length]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const loop = () => {
      const { x, y } = mouse.current;
      spanRefs.current.forEach((el) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dist = Math.hypot(x - cx, y - cy);
        // t = 1 at cursor, 0 at or beyond radius
        const t = Math.max(0, 1 - dist / radius);
        const wght = (minWeight + (maxWeight - minWeight) * t) | 0;
        const wdth = +(minWidth + (maxWidth - minWidth) * t).toFixed(1);
        el.style.fontVariationSettings = `"wght" ${wght}, "wdth" ${wdth}`;
      });
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf.current);
    };
  }, [radius, minWeight, maxWeight, minWidth, maxWidth]);

  const charStyle: React.CSSProperties = {
    display: 'inline-block',
    fontFamily: '"Roboto Flex", sans-serif',
    fontVariationSettings: `"wght" ${minWeight}, "wdth" ${minWidth}`,
    transition: `font-variation-settings ${transitionMs}ms linear`,
    willChange: 'font-variation-settings',
    color,
    lineHeight: 1,
  };

  if (splitLines) {
    // Pre-compute word chunks with their start positions in the full chars array
    const wordChunks = text.split(' ').reduce<Array<{ word: string; start: number }>>(
      (acc, word) => {
        const prev = acc[acc.length - 1];
        const start = prev ? prev.start + prev.word.length + 1 : 0;
        return [...acc, { word, start }];
      },
      [],
    );
    return (
      <div className={className} style={{ fontSize, userSelect: 'none', ...style }}>
        {wordChunks.map(({ word, start }, wi) => (
          <div key={wi} style={{ display: 'block', lineHeight: 1.1 }}>
            {[...word].map((ch, ci) => {
              const i = start + ci;
              return (
                <span
                  key={i}
                  ref={(el) => { spanRefs.current[i] = el; }}
                  style={charStyle}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{ fontSize, userSelect: 'none', lineHeight: 1, ...style }}
    >
      {chars.map((ch, i) => (
        <span
          key={i}
          ref={(el) => { spanRefs.current[i] = el; }}
          style={charStyle}
        >
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </div>
  );
}
