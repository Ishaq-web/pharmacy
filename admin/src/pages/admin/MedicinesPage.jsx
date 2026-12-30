import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Badge, Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Select } from '@/components/ui/input'
import { useAppStore } from '@/store/useAppStore'
import { addDays, expiryStatus, formatCurrency, stockStatus, todayISO } from '@/lib/utils'

const schema = z.object({
  name: z.string().min(2),
  genericName: z.string().min(2),
  brand: z.string().min(1),
  sku: z.string().min(2),
  barcode: z.string().min(4),
  category: z.string().min(1),
  manufacturer: z.string().min(1),
  strength: z.string().min(1),
  dosageForm: z.string().min(1),
  purchasePrice: z.coerce.number().positive(),
  sellingPrice: z.coerce.number().positive(),
  quantity: z.coerce.number().min(0),
  minStock: z.coerce.number().min(0),
  batchNumber: z.string().min(1),
  manufacturingDate: z.string().min(1),
  expiryDate: z.string().min(1),
  prescriptionRequired: z.boolean().optional(),
})

const FIELD_LABELS = {
  name: 'Medicine name',
  genericName: 'Generic name',
  brand: 'Brand',
  sku: 'SKU',
  barcode: 'Barcode',
  manufacturer: 'Manufacturer',
  strength: 'Strength',
  dosageForm: 'Dosage form',
  batchNumber: 'Batch number',
  purchasePrice: 'Purchase price',
  sellingPrice: 'Selling price',
  quantity: 'Opening quantity',
  minStock: 'Minimum stock',
}

function blankMedicine(categories) {
  const stamp = Date.now().toString().slice(-6)
  return {
    name: '',
    genericName: '',
    brand: '',
    sku: `SKU-${stamp}`,
    barcode: `8964${stamp}`,
    category: categories[0]?.name || '',
    manufacturer: '',
    strength: '',
    dosageForm: 'Tablet',
    purchasePrice: 100,
    sellingPrice: 160,
    quantity: 0,
    minStock: 12,
    batchNumber: `BTH-${stamp}`,
    manufacturingDate: todayISO(),
    expiryDate: addDays(todayISO(), 365),
    prescriptionRequired: false,
  }
}

export default function MedicinesPage() {
  const medicines = useAppStore((s) => s.medicines)
  const categories = useAppStore((s) => s.categories)
  const saveMedicine = useAppStore((s) => s.saveMedicine)
  const archiveMedicine = useAppStore((s) => s.archiveMedicine)
  const showToast = useAppStore((s) => s.showToast)
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [stock, setStock] = useState('All')
  const [sort, setSort] = useState('name')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [archiveTarget, setArchiveTarget] = useState(null)
  const form = useForm({ resolver: zodResolver(schema) })

  const filtered = useMemo(() => {
    return medicines
      .filter((m) => !m.archived)
      .filter((m) => [m.name, m.genericName, m.sku, m.barcode].join(' ').toLowerCase().includes(query.toLowerCase()))
      .filter((m) => category === 'All' || m.category === category)
      .filter((m) => stock === 'All' || stockStatus(m) === stock || expiryStatus(m) === stock)
      .sort((a, b) => String(a[sort]).localeCompare(String(b[sort]), undefined, { numeric: true }))
  }, [medicines, query, category, stock, sort])

  const pageSize = 8
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))

  const openForm = (medicine = null) => {
    setEditing(medicine)
    form.reset(medicine || blankMedicine(categories))
    setOpen(true)
  }

  useEffect(() => {
    if (params.get('new') !== '1') return
    setEditing(null)
    form.reset(blankMedicine(categories))
    setOpen(true)
    setParams({}, { replace: true })
  }, [params, categories, form, setParams])

  const safePage = Math.min(page, pages)
  const pagedRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  return (
    <div>
      <PageHeader
        eyebrow="Pharmacy"
        title="Medicines"
        description="Search by name, SKU or barcode. New medicines get SKU, barcode and batch defaults automatically."
        actions={<Button onClick={() => openForm()}>Add medicine</Button>}
      />
      <Card className="p-4">
        <div className="mb-4 grid gap-3 md:grid-cols-4">
          <Input placeholder="Search name, SKU or barcode" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} />
          <Select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1) }}>
            <option>All</option>
            {categories.map((c) => <option key={c.id}>{c.name}</option>)}
          </Select>
          <Select value={stock} onChange={(e) => { setStock(e.target.value); setPage(1) }}>
            <option>All</option>
            <option>In Stock</option>
            <option>Low Stock</option>
            <option>Out of Stock</option>
            <option>Expiring Soon</option>
            <option>Expired</option>
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">Sort by name</option>
            <option value="quantity">Sort by quantity</option>
            <option value="sellingPrice">Sort by price</option>
            <option value="expiryDate">Sort by expiry</option>
          </Select>
        </div>
        {pagedRows.length === 0 ? <EmptyState /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="text-xs uppercase text-[#75847C]">
                <tr>
                  {['Medicine', 'Category', 'Stock', 'Expiry', 'Price', 'Actions'].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {pagedRows.map((m) => (
                  <tr key={m.id} className="border-t border-[#eef3f0]">
                    <td className="px-3 py-3">
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-[#75847C]">{m.genericName} · {m.sku}</p>
                    </td>
                    <td className="px-3 py-3">{m.category}</td>
                    <td className="px-3 py-3">
                      <Badge tone={stockStatus(m) === 'In Stock' ? 'default' : stockStatus(m) === 'Low Stock' ? 'warning' : 'danger'}>{stockStatus(m)} · {m.quantity}</Badge>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={expiryStatus(m) === 'Valid' ? 'muted' : 'danger'}>{expiryStatus(m)}</Badge>
                    </td>
                    <td className="px-3 py-3">{formatCurrency(m.sellingPrice)}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => openForm(m)}>Edit</Button>
                        <Button size="sm" variant="danger" onClick={() => setArchiveTarget(m)}>Archive</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-4 flex items-center justify-between text-sm">
          <span>Page {safePage} of {pages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(Math.max(1, safePage - 1))}>Previous</Button>
            <Button variant="outline" size="sm" onClick={() => setPage(Math.min(pages, safePage + 1))}>Next</Button>
          </div>
        </div>
      </Card>

      <Dialog open={open} title={editing ? 'Edit medicine' : 'Add medicine'} onClose={() => setOpen(false)} wide>
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={form.handleSubmit((values) => {
            const saved = saveMedicine({ ...editing, ...values })
            if (!saved) return
            if (Number(values.sellingPrice) < Number(values.purchasePrice)) {
              showToast('Medicine saved. Selling price is below purchase price.')
            } else {
              showToast(editing ? 'Medicine updated.' : 'Medicine added.')
            }
            setOpen(false)
          })}
        >
          {['name', 'genericName', 'brand', 'sku', 'barcode', 'manufacturer', 'strength', 'dosageForm', 'batchNumber'].map((field) => (
            <div key={field}>
              <Label>{FIELD_LABELS[field]}</Label>
              <Input {...form.register(field)} />
            </div>
          ))}
          <div>
            <Label>Category</Label>
            <Select {...form.register('category')}>
              {categories.map((c) => <option key={c.id}>{c.name}</option>)}
            </Select>
          </div>
          {['purchasePrice', 'sellingPrice', 'quantity', 'minStock'].map((field) => (
            <div key={field}>
              <Label>{FIELD_LABELS[field]}</Label>
              <Input type="number" {...form.register(field)} />
            </div>
          ))}
          <div>
            <Label>Manufacturing date</Label>
            <Input type="date" {...form.register('manufacturingDate')} />
          </div>
          <div>
            <Label>Expiry date</Label>
            <Input type="date" {...form.register('expiryDate')} />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" {...form.register('prescriptionRequired')} />
            Prescription required
          </label>
          {Object.keys(form.formState.errors).length > 0 && <p className="text-sm text-[#DC4444] sm:col-span-2">Please complete all required medicine fields.</p>}
          <div className="sm:col-span-2">
            <Button type="submit" className="w-full">Save medicine</Button>
          </div>
        </form>
      </Dialog>
      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive medicine"
        message={`Archive ${archiveTarget?.name}? It will leave the active formulary.`}
        danger
        confirmLabel="Archive"
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => { archiveMedicine(archiveTarget.id); showToast('Medicine archived.'); setArchiveTarget(null) }}
      />
    </div>
  )
}
