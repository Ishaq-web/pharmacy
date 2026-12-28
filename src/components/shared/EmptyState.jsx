import { Inbox } from 'lucide-react'

export default function EmptyState({ title = 'No records found', description = 'Try adjusting search or filters.' }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-3 rounded-2xl bg-[#DDF5EA] p-3 text-[#087F5B]">
        <Inbox size={22} />
      </div>
      <p className="font-medium text-[#172B25]">{title}</p>
      <p className="mt-1 text-sm text-[#75847C]">{description}</p>
    </div>
  )
}
