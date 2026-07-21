import type { ReactNode } from 'react'

type Variant = 'filled' | 'outlined'

type CardProps = {
  children: ReactNode
  variant?: Variant
  className?: string
}

const surfaces: Record<Variant, string> = {
  filled: 'bg-[#f3f1ea]',
  outlined: 'bg-white border border-[#e9e7e0]',
}

/** Shared widget container. Left column uses `filled`, right column `outlined`. */
export function Card({ children, variant = 'filled', className = '' }: CardProps) {
  return (
    <div
      className={`flex flex-col rounded-[18px] ${surfaces[variant]} ${className}`}
    >
      {children}
    </div>
  )
}

type CardHeaderProps = {
  label: string
  children?: ReactNode
}

/** Standard widget header: uppercase muted label left, actions right. */
export function CardHeader({ label, children }: CardHeaderProps) {
  return (
    <div className="flex items-center justify-between px-5 pt-4 pb-3">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a978f]">
        {label}
      </h2>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}
