import { cn } from '@/lib/utils'

export function Card({ className, ...props }) {
  return <div className={cn('rounded-[3px] border border-[#d3c8b8] bg-[#efe8dc]', className)} {...props} />
}

export function Badge({ className, tone = 'default', ...props }) {
  const tones = {
    default: 'bg-[#e4dccE] text-[#6d5a40]',
    warning: 'bg-[#f3e6d2] text-[#8a6432]',
    danger: 'bg-[#f3ddd8] text-[#8a3d32]',
    muted: 'bg-[#e8e1d6] text-[#7a7268]',
    accent: 'bg-[#f6efe4] text-[#8A6432]',
  }
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium', tones[tone], className)}
      {...props}
    />
  )
}
