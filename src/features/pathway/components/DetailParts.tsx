import type React from 'react'
import type { ReactNode } from 'react'
import { TbChevronRight } from 'react-icons/tb'

/** A field name on the left, with what is known about it on the right. */
export const DetailRow: React.FC<{ label: ReactNode; children: ReactNode }> = ({
  label,
  children,
}) => (
  <section className="grid grid-cols-[5.25rem_1fr] gap-x-3 border-t border-line py-2">
    <h4 className="flex flex-col items-start gap-1 pt-0.5 text-xs font-normal text-ink-soft">
      {label}
    </h4>
    <div className="min-w-0 text-[13px] leading-snug">{children}</div>
  </section>
)

export const Badge: React.FC<{ tone: 'warning' | 'danger' | 'quiet'; children: ReactNode }> = ({
  tone,
  children,
}) => (
  <span
    className={`rounded-full px-2 py-px text-[11px] leading-4 font-medium ${
      {
        warning: 'bg-accent-200 text-[#6b4400]',
        danger: 'bg-red-100 text-red-800',
        quiet: 'bg-canvas text-ink-soft',
      }[tone]
    }`}
  >
    {children}
  </span>
)

/** A line that opens to show more. */
export const Disclosure: React.FC<{ summary: ReactNode; children: ReactNode }> = ({
  summary,
  children,
}) => (
  <details className="group">
    <summary className="-ml-1 flex cursor-pointer list-none items-start gap-1 rounded-md py-0.5 hover:bg-canvas [&::-webkit-details-marker]:hidden">
      <TbChevronRight
        className="mt-0.5 shrink-0 text-ink-soft transition-transform group-open:rotate-90"
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1 break-words">{summary}</span>
    </summary>
    <div className="flex flex-col gap-2 py-1 pl-4 text-xs text-ink-soft">{children}</div>
  </details>
)
