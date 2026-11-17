import { ImageOff } from 'lucide-react'
import { useState, type ImgHTMLAttributes } from 'react'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/utils/cn'

interface SmartImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string
  alt: string
  /** Classes for the wrapper (sizing / aspect ratio / rounding). */
  wrapperClassName?: string
}

/** Lazy image with skeleton while loading and a graceful fallback on error. */
export function SmartImage({ src, alt, className, wrapperClassName, loading = 'lazy', ...rest }: SmartImageProps) {
  const { t } = useLanguage()
  // Track which src the state refers to so a new src resets loading/error without an effect.
  const [status, setStatus] = useState<{ src: string; state: 'loading' | 'loaded' | 'error' }>({ src, state: 'loading' })
  const state = status.src === src ? status.state : 'loading'

  return (
    <div className={cn('relative overflow-hidden bg-surface', wrapperClassName)}>
      {state === 'loading' && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-100 to-slate-200" aria-hidden />}
      {state === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted" role="img" aria-label={`${alt} – ${t.common.imageUnavailable}`}>
          <ImageOff className="size-6" aria-hidden />
          <span className="text-xs font-medium">{t.common.imageUnavailable}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          onLoad={() => setStatus({ src, state: 'loaded' })}
          onError={() => setStatus({ src, state: 'error' })}
          className={cn('size-full object-cover transition-opacity duration-500', state === 'loaded' ? 'opacity-100' : 'opacity-0', className)}
          {...rest}
        />
      )}
    </div>
  )
}
