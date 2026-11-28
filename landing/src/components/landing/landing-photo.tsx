'use client';

import Image from 'next/image';
import { useState } from 'react';

interface LandingPhotoProps {
  src: string;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
  priority?: boolean;
  scrim?: boolean;
  objectPosition?: string;
  sizes?: string;
  objectFit?: 'cover' | 'contain';
  blurDataURL?: string;
}

export function LandingPhoto({
  src,
  alt,
  className,
  fallback = null,
  priority = false,
  scrim = true,
  objectPosition = 'center',
  sizes = '(max-width: 768px) 100vw, 50vw',
  objectFit = 'cover',
  blurDataURL,
}: LandingPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) return <>{fallback}</>;

  return (
    <>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className={className}
        style={{ objectFit, objectPosition }}
        {...(blurDataURL ? { placeholder: 'blur' as const, blurDataURL } : {})}
        onError={() => setFailed(true)}
      />
      {scrim && (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, var(--bg) 0%, color-mix(in srgb, var(--bg) 55%, transparent) 45%, transparent 100%)',
          }}
        />
      )}
    </>
  );
}
