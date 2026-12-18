'use client';

import React, { useEffect, useRef, useState } from 'react';

/** Fires once when the element first scrolls into view. */
export function useInView<T extends HTMLElement = HTMLDivElement>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible] as const;
}

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  /** direction the content glides in from */
  from?: 'up' | 'left' | 'right' | 'scale';
}

/** Glide-in: content fades in out of a soft blur while sliding into place. */
export function Reveal({ children, delay = 0, className = '', from = 'up' }: RevealProps) {
  const [ref, visible] = useInView<HTMLDivElement>();
  const hidden =
    from === 'left' ? 'translateX(-48px)' :
    from === 'right' ? 'translateX(48px)' :
    from === 'scale' ? 'scale(0.94) translateY(24px)' :
    'translateY(44px)';

  return (
    <div
      ref={ref}
      className={`motion-reduce:!transition-none ${className}`}
      style={{
        opacity: visible ? 1 : 0,
        filter: visible ? 'blur(0px)' : 'blur(14px)',
        transform: visible ? 'none' : hidden,
        transition: 'opacity 0.9s cubic-bezier(.22,1,.36,1), filter 0.9s cubic-bezier(.22,1,.36,1), transform 1s cubic-bezier(.22,1,.36,1)',
        transitionDelay: visible ? `${delay}ms` : '0ms',
        willChange: 'opacity, transform, filter',
      }}
    >
      {children}
    </div>
  );
}

/** Heading whose words materialise one after another out of a blur. */
export function SplitHeading({
  text,
  className = '',
  highlight = [],
  as: Tag = 'h2',
}: {
  text: string;
  className?: string;
  highlight?: string[];
  as?: 'h1' | 'h2' | 'h3';
}) {
  const [ref, visible] = useInView<HTMLHeadingElement>(0.3);
  const words = text.split(' ');
  return (
    <Tag ref={ref as React.RefObject<HTMLHeadingElement>} className={className}>
      {words.map((w, i) => (
        <span
          key={i}
          className={`inline-block ${highlight.includes(w) ? 'text-brand-gradient' : ''}`}
          style={{
            opacity: visible ? 1 : 0,
            filter: visible ? 'blur(0)' : 'blur(10px)',
            transform: visible ? 'none' : 'translateY(22px)',
            transition: 'all 0.8s cubic-bezier(.22,1,.36,1)',
            transitionDelay: visible ? `${i * 70}ms` : '0ms',
            marginRight: '0.28em',
          }}
        >
          {w}
        </span>
      ))}
    </Tag>
  );
}

/** Counts up to `value` when scrolled into view. */
export function CountUp({
  value,
  prefix = '',
  suffix = '',
  duration = 1600,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const [ref, visible] = useInView<HTMLSpanElement>(0.4);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, value, duration]);

  return (
    <span ref={ref}>
      {prefix}{n}{suffix}
    </span>
  );
}
