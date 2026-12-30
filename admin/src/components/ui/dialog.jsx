import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Dialog({ open, title, description, onClose, children, wide = false }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#172B25]/40 p-4 backdrop-blur-sm sm:items-center">
      <button type="button" className="absolute inset-0" aria-label="Close dialog" onClick={onClose} />
      <div className={`relative max-h-[90vh] w-full overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-6 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[#172B25]">{title}</h2>
            {description && <p className="mt-1 text-sm text-[#75847C]">{description}</p>}
          </div>
          <Button variant="outline" size="icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </Button>
        </div>
        {children}
      </div>
    </div>
  )
}
