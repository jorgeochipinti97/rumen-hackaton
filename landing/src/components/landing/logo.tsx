'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const RATIO = 720 / 221;

interface LogoProps {
  height?: number;
  className?: string;
  priority?: boolean;
  forceDark?: boolean;
}

export function Logo({
  height = 28,
  className,
  priority = false,
  forceDark = false,
}: LogoProps) {
  const width = Math.round(height * RATIO);
  const common = 'h-auto w-auto object-contain';
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={cn(
          'font-bold tracking-tight',
          forceDark ? 'text-[var(--on-ink)]' : 'text-[var(--text)]',
          className,
        )}
        style={{ fontSize: height * 0.8, fontFamily: 'var(--font-display)', letterSpacing: '-0.03em' }}
      >
        Rumen<span className={forceDark ? 'text-[var(--on-ink-green)]' : 'text-[var(--green)]'}>360</span>
      </span>
    );
  }

  return (
    <span
      className={cn('inline-block', className)}
      style={{ height, width }}
    >
      {!forceDark && (
        <Image
          src="/brand/logo.png"
          alt="Rumen360"
          width={width}
          height={height}
          priority={priority}
          onError={() => setFailed(true)}
          className={cn(common, 'dark:hidden')}
        />
      )}
      <Image
        src="/brand/logo-dark.png"
        alt={forceDark ? 'Rumen360' : ''}
        aria-hidden={forceDark ? undefined : 'true'}
        width={width}
        height={height}
        priority={priority}
        onError={() => setFailed(true)}
        className={cn(common, forceDark ? 'block' : 'hidden dark:block')}
      />
    </span>
  );
}
