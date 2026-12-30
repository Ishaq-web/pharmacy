export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087F5B]">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-3xl text-[#172B25] sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-[#75847C]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
