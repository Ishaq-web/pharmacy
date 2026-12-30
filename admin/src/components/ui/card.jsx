import { cn } from '@/lib/utils'

export function Card({ className, ...props }) {
  return <div className={cn('rounded-2xl border border-[#e4eee8] bg-white shadow-[0_10px_30px_rgba(23,43,37,0.04)]', className)} {...props} />
}

export function Badge({ className, tone = 'default', ...props }) {
  const tones = {
    default: 'bg-[#DDF5EA] text-[#087F5B]',
    warning: 'bg-[#F8EBD8] text-[#9A6B2F]',
    danger: 'bg-[#FDECEC] text-[#DC4444]',
    muted: 'bg-[#EEF3F0] text-[#75847C]',
    accent: 'bg-[#F6EFE4] text-[#8A6432]',
  }
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium', tones[tone], className)}
      {...props}
    />
  )
}
