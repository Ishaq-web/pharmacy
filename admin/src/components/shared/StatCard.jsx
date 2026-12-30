import { Card } from '@/components/ui/card'

export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <Card className="p-4 transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(8,127,91,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[#75847C]">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-[#172B25]">{value}</p>
          {hint && <p className="mt-1 text-xs text-[#75847C]">{hint}</p>}
        </div>
        {Icon && (
          <div className="rounded-2xl bg-[#DDF5EA] p-2.5 text-[#087F5B]">
            <Icon size={18} />
          </div>
        )}
      </div>
    </Card>
  )
}
