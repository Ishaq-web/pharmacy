import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-[3px] text-[12px] font-medium tracking-[0.04em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92734D]/30 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#7c6344] text-white hover:bg-[#6a5338]',
        secondary: 'bg-[#efe8dc] text-[#2d2824] hover:bg-[#e4dccE]',
        outline: 'border border-[#cbbba6] bg-transparent text-[#2d2824] hover:bg-[#efe8dc]',
        ghost: 'text-[#2d2824] hover:bg-[#efe8dc]',
        danger: 'bg-[#8a3d32] text-white hover:bg-[#743229]',
        accent: 'bg-[#7c6344] text-white hover:bg-[#6a5338]',
      },
      size: {
        default: 'h-9 px-4',
        sm: 'h-8 px-3 text-[11px]',
        lg: 'h-10 px-5',
        icon: 'h-9 w-9',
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
