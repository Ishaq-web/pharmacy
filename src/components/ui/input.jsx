import { cn } from '@/lib/utils'

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-xl border border-[#d7e6de] bg-white px-3 text-sm text-[#172B25] outline-none placeholder:text-[#75847C] focus:border-[#087F5B] focus:ring-2 focus:ring-[#087F5B]/15',
        className,
      )}
      {...props}
    />
  )
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        'min-h-24 w-full rounded-xl border border-[#d7e6de] bg-white px-3 py-2 text-sm text-[#172B25] outline-none placeholder:text-[#75847C] focus:border-[#087F5B] focus:ring-2 focus:ring-[#087F5B]/15',
        className,
      )}
      {...props}
    />
  )
}

export function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(
        'h-10 w-full rounded-xl border border-[#d7e6de] bg-white px-3 text-sm text-[#172B25] outline-none focus:border-[#087F5B] focus:ring-2 focus:ring-[#087F5B]/15',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function Label({ className, ...props }) {
  return <label className={cn('mb-1.5 block text-sm font-medium text-[#172B25]', className)} {...props} />
}
