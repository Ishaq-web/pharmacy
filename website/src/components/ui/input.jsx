import { cn } from '@/lib/utils'

export { Select } from '@/components/ui/select'

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-[3px] border border-[#d3c8b8] bg-[#f7f2ea] px-3 text-sm text-[#2d2824] outline-none placeholder:text-[#8a8176] focus:border-[#92734D] focus:ring-2 focus:ring-[#92734D]/15',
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
        'min-h-24 w-full rounded-[3px] border border-[#d3c8b8] bg-[#f7f2ea] px-3 py-2 text-sm text-[#2d2824] outline-none placeholder:text-[#8a8176] focus:border-[#92734D] focus:ring-2 focus:ring-[#92734D]/15',
        className,
      )}
      {...props}
    />
  )
}

export function Label({ className, ...props }) {
  return <label className={cn('mb-1.5 block text-sm font-medium text-[#2d2824]', className)} {...props} />
}
