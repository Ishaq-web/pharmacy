import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087F5B]/30 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#087F5B] text-white hover:bg-[#066b4d]',
        secondary: 'bg-[#DDF5EA] text-[#087F5B] hover:bg-[#ccecdc]',
        outline: 'border border-[#d7e6de] bg-white text-[#172B25] hover:bg-[#F7FAF8]',
        ghost: 'text-[#172B25] hover:bg-[#DDF5EA]',
        danger: 'bg-[#DC4444] text-white hover:bg-[#c33838]',
        accent: 'bg-[#D9A86C] text-[#172B25] hover:bg-[#c99658]',
      },
      size: {
        default: 'h-10 px-4',
        sm: 'h-8 rounded-lg px-3 text-xs',
        lg: 'h-12 px-5',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export function Button({ className, variant, size, type = 'button', ...props }) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
