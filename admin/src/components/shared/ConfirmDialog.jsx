import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onClose }) {
  return (
    <Dialog open={open} title={title} onClose={onClose}>
      <p className="text-sm text-[#75847C]">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button variant={danger ? 'danger' : 'default'} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Dialog>
  )
}
