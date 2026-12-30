import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import StatCard from '@/components/shared/StatCard'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Badge, Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Select, Textarea } from '@/components/ui/input'
import { useAppStore } from '@/store/useAppStore'
import { addDays, downloadCSV, expiryStatus, formatCurrency, formatDate, stockStatus, todayISO } from '@/lib/utils'

function useSearch(list, keys) {
  const [query, setQuery] = useState('')
  const filtered = list.filter((item) => keys.some((key) => String(item[key] ?? '').toLowerCase().includes(query.toLowerCase())))
  return { query, setQuery, filtered }
}

const patientSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  phone: z.string().min(7, 'Phone is required'),
  whatsapp: z.string().min(7),
  email: z.string().email(),
  dob: z.string().min(1),
  address: z.string().min(3),
})

export function CategoriesPage() {
  const categories = useAppStore((s) => s.categories)
  const saveCategory = useAppStore((s) => s.saveCategory)
  const deleteCategory = useAppStore((s) => s.deleteCategory)
  const showToast = useAppStore((s) => s.showToast)
  const { query, setQuery, filtered } = useSearch(categories, ['name', 'description'])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [pendingDelete, setPendingDelete] = useState(null)
  return (
    <div>
      <PageHeader eyebrow="Pharmacy" title="Categories" description="Organize the pharmacy formulary." actions={<Button onClick={() => { setForm({ name: '', description: '' }); setOpen(true) }}>Add category</Button>} />
      <Card className="p-4">
        <Input className="mb-4" placeholder="Search categories" value={query} onChange={(e) => setQuery(e.target.value)} />
        {filtered.length === 0 ? <EmptyState /> : filtered.map((c) => (
          <div key={c.id} className="flex items-center justify-between border-b border-[#eef3f0] py-3">
            <div><p className="font-medium">{c.name}</p><p className="text-sm text-[#75847C]">{c.description}</p></div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => { setForm(c); setOpen(true) }}>Edit</Button>
              <Button size="sm" variant="danger" onClick={() => setPendingDelete(c)}>Delete</Button>
            </div>
          </div>
        ))}
      </Card>
      <Dialog open={open} title="Category" onClose={() => setOpen(false)}>
        <div className="space-y-3">
          <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Button className="w-full" onClick={() => { if (!saveCategory(form)) return; showToast('Category saved.'); setOpen(false) }}>Save</Button>
        </div>
      </Dialog>
      <ConfirmDialog open={Boolean(pendingDelete)} title="Delete category" message={`Remove ${pendingDelete?.name} from the demo formulary?`} danger confirmLabel="Delete" onClose={() => setPendingDelete(null)} onConfirm={() => { if (deleteCategory(pendingDelete.id)) showToast('Category deleted.'); setPendingDelete(null) }} />
    </div>
  )
}

export function InventoryPage() {
  const medicines = useAppStore((s) => s.medicines).filter((m) => !m.archived)
  const allMedicines = useAppStore((s) => s.medicines)
  const movements = useAppStore((s) => s.stockMovements)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const rows = medicines.filter((m) => `${m.name} ${m.sku} ${m.batchNumber}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || stockStatus(m) === filter || expiryStatus(m) === filter))
  return (
    <div>
      <PageHeader eyebrow="Pharmacy" title="Inventory" description="Live stock, expiry and movement from the shared demo state." />
      <div className="mb-4 grid gap-4 md:grid-cols-4">
        <StatCard label="Low stock" value={medicines.filter((m) => stockStatus(m) === 'Low Stock').length} />
        <StatCard label="Out of stock" value={medicines.filter((m) => stockStatus(m) === 'Out of Stock').length} />
        <StatCard label="Expiring" value={medicines.filter((m) => expiryStatus(m) === 'Expiring Soon').length} />
        <StatCard label="Expired" value={medicines.filter((m) => expiryStatus(m) === 'Expired').length} />
      </div>
      <Card className="p-4">
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search inventory" />
          <Select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {['All', 'In Stock', 'Low Stock', 'Out of Stock', 'Expiring Soon', 'Expired'].map((f) => <option key={f}>{f}</option>)}
          </Select>
        </div>
        {rows.length === 0 ? <EmptyState title="No inventory matches" /> : rows.map((m) => (
          <div key={m.id} className="flex justify-between border-b border-[#eef3f0] py-2 text-sm">
            <span>{m.name} · Batch {m.batchNumber}</span>
            <Badge tone={stockStatus(m) === 'In Stock' ? 'default' : 'warning'}>{stockStatus(m)} · {m.quantity}</Badge>
          </div>
        ))}
      </Card>
      <Card className="mt-4 p-4">
        <h2 className="mb-3 font-semibold">Stock movement history</h2>
        {movements.length === 0 ? <EmptyState title="No movements yet" /> : movements.slice(0, 40).map((m) => <p key={m.id} className="border-b border-[#eef3f0] py-2 text-sm">{m.date} · {allMedicines.find((med) => med.id === m.medicineId)?.name || m.medicineId} · {m.type} · {m.qty} · {m.note}</p>)}
      </Card>
    </div>
  )
}

export function StockAdjustmentsPage() {
  const allMedicines = useAppStore((s) => s.medicines)
  const medicines = allMedicines.filter((m) => !m.archived)
  const stockMovements = useAppStore((s) => s.stockMovements)
  const movements = stockMovements.filter((m) => m.type === 'Adjustment')
  const adjustStock = useAppStore((s) => s.adjustStock)
  const showToast = useAppStore((s) => s.showToast)
  const [medicineId, setMedicineId] = useState(medicines[0]?.id)
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('Cycle count correction')
  return (
    <div>
      <PageHeader eyebrow="Pharmacy" title="Stock Adjustments" description="Increase or decrease quantity and write a movement record." />
      <Card className="mb-4 max-w-xl space-y-3 p-5">
        <Select value={medicineId} onChange={(e) => setMedicineId(e.target.value)}>{medicines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</Select>
        <p className="text-sm text-[#75847C]">Current stock: {medicines.find((m) => m.id === medicineId)?.quantity ?? 0}. Use a negative number to reduce stock.</p>
        <Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} />
        <Input value={note} onChange={(e) => setNote(e.target.value)} />
        <Button onClick={() => { if (!note) { showToast('Add a note for this adjustment.', 'error'); return } if (adjustStock(medicineId, Number(qty), note)) showToast('Stock adjusted.') }}>Apply adjustment</Button>
      </Card>
      <Card className="p-4">
        <h2 className="mb-3 font-semibold">Adjustment history</h2>
        {movements.length === 0 ? <EmptyState title="No adjustments yet" /> : movements.map((m) => <p key={m.id} className="py-2 text-sm">{m.date} · {allMedicines.find((med) => med.id === m.medicineId)?.name || m.medicineId} · {m.qty} · {m.note}</p>)}
      </Card>
    </div>
  )
}

export function SuppliersPage() {
  const suppliers = useAppStore((s) => s.suppliers)
  const purchases = useAppStore((s) => s.purchases)
  const saveSupplier = useAppStore((s) => s.saveSupplier)
  const showToast = useAppStore((s) => s.showToast)
  const { query, setQuery, filtered } = useSearch(suppliers, ['name', 'contact', 'city', 'phone'])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', contact: '', phone: '', email: '', city: '' })
  const [history, setHistory] = useState(null)
  return (
    <div>
      <PageHeader eyebrow="Pharmacy" title="Suppliers" description="Contacts, outstanding balances and purchase history." actions={<Button onClick={() => { setForm({ name: '', contact: '', phone: '', email: '', city: '' }); setOpen(true) }}>Add supplier</Button>} />
      <Card className="p-4">
        <Input className="mb-4" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search suppliers" />
        {filtered.map((s) => (
          <div key={s.id} className="border-b border-[#eef3f0] py-3">
            <div className="flex justify-between"><p className="font-medium">{s.name}</p><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setHistory(s)}>History</Button><Button size="sm" variant="outline" onClick={() => { setForm(s); setOpen(true) }}>Edit</Button></div></div>
            <p className="text-sm text-[#75847C]">{s.contact} · {s.phone} · {s.email} · {s.city}</p>
            <p className="text-sm">Outstanding {formatCurrency(s.outstanding)} · Purchases {purchases.filter((p) => p.supplierId === s.id).length}</p>
          </div>
        ))}
      </Card>
      <Dialog open={open} title="Supplier" onClose={() => setOpen(false)}>
        <div className="space-y-3">
          {['name', 'contact', 'phone', 'email', 'city'].map((f) => <Input key={f} placeholder={f} value={form[f] || ''} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />)}
          <Button className="w-full" onClick={() => { if (!form.name || !form.phone) { showToast('Supplier name and phone are required.', 'error'); return } saveSupplier(form); showToast('Supplier saved.'); setOpen(false) }}>Save</Button>
        </div>
      </Dialog>
      <Dialog open={Boolean(history)} title={`${history?.name} purchases`} onClose={() => setHistory(null)}>
        {purchases.filter((p) => p.supplierId === history?.id).map((p) => <p key={p.id} className="py-2 text-sm">{p.poNumber} · {formatCurrency(p.total)} · {p.status}</p>)}
      </Dialog>
    </div>
  )
}

export function PurchasesPage() {
  const purchases = useAppStore((s) => s.purchases)
  const suppliers = useAppStore((s) => s.suppliers)
  const medicines = useAppStore((s) => s.medicines)
  const settings = useAppStore((s) => s.settings)
  const savePurchase = useAppStore((s) => s.savePurchase)
  const receivePurchase = useAppStore((s) => s.receivePurchase)
  const showToast = useAppStore((s) => s.showToast)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [invoice, setInvoice] = useState(null)
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id)
  const [medicineId, setMedicineId] = useState(medicines.find((m) => !m.archived)?.id)
  const [qty, setQty] = useState(20)
  const [cost, setCost] = useState(medicines.find((m) => !m.archived)?.purchasePrice || 0)
  const [discount, setDiscount] = useState(0)
  const [items, setItems] = useState([])
  const rows = purchases.filter((p) => `${p.poNumber} ${p.status} ${suppliers.find((s) => s.id === p.supplierId)?.name || ''}`.toLowerCase().includes(query.toLowerCase()))
  const subtotal = items.reduce((s, i) => s + i.cost * i.qty, 0)
  const discountValue = Math.max(0, Number(discount || 0))
  const tax = Math.round(Math.max(0, subtotal - discountValue) * (settings.taxRate / 100))
  const total = Math.max(0, subtotal - discountValue + tax)

  const addItem = () => {
    const med = medicines.find((m) => m.id === medicineId)
    if (!med || Number(qty) <= 0 || Number(cost) < 0) {
      showToast('Select a medicine, quantity and purchase cost.', 'error')
      return
    }
    setItems((prev) => [...prev.filter((i) => i.medicineId !== med.id), { medicineId: med.id, name: med.name, qty: Number(qty), cost: Number(cost) }])
  }

  return (
    <div>
      <PageHeader eyebrow="Pharmacy" title="Purchases" description="Create orders, apply discount and tax, then receive stock." actions={<Button onClick={() => { setItems([]); setOpen(true) }}>Create purchase order</Button>} />
      <Card className="p-4">
        <Input className="mb-4" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search purchase orders" />
        {rows.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef3f0] py-3 text-sm">
            <span>{p.poNumber} · {suppliers.find((s) => s.id === p.supplierId)?.name} · {formatCurrency(p.total)} · {p.status}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setInvoice(p)}>Invoice</Button>
              {p.status !== 'Received' && <Button size="sm" onClick={() => { if (receivePurchase(p.id)) showToast('Stock received.') }}>Receive stock</Button>}
            </div>
          </div>
        ))}
      </Card>
      <Dialog open={open} title="New purchase order" onClose={() => setOpen(false)} wide>
        <div className="space-y-3">
          <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
          <div className="grid gap-2 md:grid-cols-[1fr_100px_120px_auto]">
            <Select value={medicineId} onChange={(e) => {
              const nextId = e.target.value
              setMedicineId(nextId)
              setCost(medicines.find((m) => m.id === nextId)?.purchasePrice || 0)
            }}>{medicines.filter((m) => !m.archived).map((m) => <option key={m.id} value={m.id}>{m.name} · stock {m.quantity}</option>)}</Select>
            <Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Qty" />
            <Input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="Cost" />
            <Button variant="outline" onClick={addItem}>Add item</Button>
          </div>
          {items.map((i) => <p key={i.medicineId} className="text-sm">{i.name} × {i.qty} · {formatCurrency(i.cost * i.qty)}</p>)}
          <Input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="Discount" />
          <p className="text-sm">Subtotal {formatCurrency(subtotal)} · Tax {formatCurrency(tax)} · Total {formatCurrency(total)}</p>
          <Button className="w-full" onClick={() => {
            if (!items.length) { showToast('Add at least one medicine.', 'error'); return }
            if (discountValue > subtotal) { showToast('Discount cannot be greater than the subtotal.', 'error'); return }
            if (!savePurchase({ supplierId, items, subtotal, discount: discountValue, tax, total, status: 'Ordered', date: todayISO() })) return
            showToast('Purchase order created.')
            setOpen(false)
          }}>Save order</Button>
        </div>
      </Dialog>
      <Dialog open={Boolean(invoice)} title="Purchase invoice" onClose={() => setInvoice(null)}>
        {invoice && (
          <div className="space-y-2 text-sm">
            <p>{invoice.poNumber}</p>
            {invoice.items.map((i) => <p key={i.medicineId}>{i.name} × {i.qty}</p>)}
            <p className="font-semibold">{formatCurrency(invoice.total)}</p>
            <Button onClick={() => window.print()}>Print invoice</Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}

export function SalesHistoryPage() {
  const sales = useAppStore((s) => s.sales)
  const patients = useAppStore((s) => s.patients)
  const [query, setQuery] = useState('')
  const [method, setMethod] = useState('All')
  const rows = sales.filter((s) => {
    const patient = patients.find((p) => p.id === s.patientId)?.fullName || 'Walk-in customer'
    const haystack = `${s.invoiceNo} ${s.paymentMethod} ${s.status} ${s.date} ${patient}`.toLowerCase()
    return haystack.includes(query.toLowerCase()) && (method === 'All' || s.paymentMethod === method)
  })
  return (
    <div>
      <PageHeader eyebrow="Pharmacy" title="Sales History" actions={<Button variant="outline" onClick={() => downloadCSV('sales.csv', sales.map(({ items: _items, ...rest }) => rest))}>Export CSV</Button>} />
      <Card className="p-4">
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search invoices" />
          <Select value={method} onChange={(e) => setMethod(e.target.value)}><option>All</option><option>Cash</option><option>Card</option><option>Digital</option><option>Split</option></Select>
        </div>
        {rows.length === 0 ? <EmptyState title="No sales match" /> : rows.map((s) => <p key={s.id} className="border-b border-[#eef3f0] py-2 text-sm">{s.invoiceNo} · {patients.find((p) => p.id === s.patientId)?.fullName || 'Walk-in customer'} · {s.date} · {s.paymentMethod} · {s.status} · {formatCurrency(s.total)}</p>)}
      </Card>
    </div>
  )
}

export function ReturnsPage() {
  const returns = useAppStore((s) => s.returns)
  const sales = useAppStore((s) => s.sales)
  const saveReturn = useAppStore((s) => s.saveReturn)
  const showToast = useAppStore((s) => s.showToast)
  const returnedIds = new Set(returns.map((r) => r.saleId))
  const returnable = sales.filter((s) => s.status !== 'Returned' && !returnedIds.has(s.id))
  const [saleId, setSaleId] = useState('')
  const selectedSaleId = returnable.some((s) => s.id === saleId) ? saleId : returnable[0]?.id || ''
  const [reason, setReason] = useState('Customer returned unopened pack')
  const [query, setQuery] = useState('')
  return (
    <div>
      <PageHeader eyebrow="Pharmacy" title="Returns" description="Processing a return restores demo inventory quantities." />
      <Card className="mb-4 max-w-xl space-y-3 p-5">
        {returnable.length === 0 ? <EmptyState title="No invoices available to return" /> : (
          <Select value={selectedSaleId} onChange={(e) => setSaleId(e.target.value)}>{returnable.map((s) => <option key={s.id} value={s.id}>{s.invoiceNo} · {formatCurrency(s.total)}</option>)}</Select>
        )}
        <Input value={reason} onChange={(e) => setReason(e.target.value)} />
        <Button disabled={!selectedSaleId} onClick={() => { if (!reason) { showToast('Add a return reason.', 'error'); return } if (saveReturn({ saleId: selectedSaleId, reason, amount: sales.find((s) => s.id === selectedSaleId)?.total || 0 })) showToast('Return processed. Stock is restored only for sales that deducted inventory.') }}>Process return</Button>
      </Card>
      <Card className="p-4">
        <Input className="mb-3" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search returns" />
        {returns.filter((r) => `${r.saleId} ${r.invoiceNo || ''} ${r.reason}`.toLowerCase().includes(query.toLowerCase())).map((r) => <p key={r.id} className="py-2 text-sm">{r.invoiceNo || r.saleId} · {r.reason} · {formatCurrency(r.amount)}</p>)}
      </Card>
    </div>
  )
}

export function PrescriptionsPage() {
  const prescriptions = useAppStore((s) => s.prescriptions)
  const patients = useAppStore((s) => s.patients)
  const savePrescription = useAppStore((s) => s.savePrescription)
  const showToast = useAppStore((s) => s.showToast)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [selected, setSelected] = useState(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ patientId: patients[0]?.id, doctor: 'Dr. Sameer Qureshi', medicines: 'Augmentin 625mg', notes: '', fileName: '' })
  const rows = prescriptions.filter((rx) => (status === 'All' || rx.status === status) && `${rx.id} ${rx.doctor}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <div>
      <PageHeader eyebrow="Pharmacy" title="Prescriptions" description="Simulated uploads and pharmacist review." actions={<Button onClick={() => setOpen(true)}>Upload prescription</Button>} />
      <Card className="p-4">
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search prescriptions" />
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>{['All', 'Pending', 'Approved', 'Rejected', 'Dispensed'].map((s) => <option key={s}>{s}</option>)}</Select>
        </div>
        {rows.map((rx) => (
          <div key={rx.id} className="flex items-center justify-between border-b border-[#eef3f0] py-3 text-sm">
            <button type="button" className="text-left" onClick={() => setSelected(rx)}>{rx.id} · {patients.find((p) => p.id === rx.patientId)?.fullName} · {rx.status}</button>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => { savePrescription({ ...rx, status: 'Approved' }); showToast('Prescription approved.') }} disabled={rx.status === 'Approved' || rx.status === 'Dispensed'}>Approve</Button>
              <Button size="sm" variant="danger" disabled={rx.status === 'Rejected' || rx.status === 'Dispensed'} onClick={() => { savePrescription({ ...rx, status: 'Rejected' }); showToast('Prescription rejected.') }}>Reject</Button>
            </div>
          </div>
        ))}
      </Card>
      <Dialog open={open} title="Upload prescription" description="File upload is simulated for this demo." onClose={() => setOpen(false)}>
        <div className="space-y-3">
          <Select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>{patients.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}</Select>
          <Input value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} />
          <Input value={form.medicines} onChange={(e) => setForm({ ...form, medicines: e.target.value })} placeholder="Prescribed medicines" />
          <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Pharmacist notes" />
          <Input type="file" onChange={(e) => setForm({ ...form, fileName: e.target.files?.[0]?.name || 'demo-upload.pdf' })} />
          <Button className="w-full" onClick={() => { savePrescription({ ...form, medicines: form.medicines.split(',').map((x) => x.trim()), fileName: form.fileName || 'demo-upload.pdf' }); showToast('Prescription uploaded (simulated).'); setOpen(false) }}>Save upload</Button>
        </div>
      </Dialog>
      <Dialog open={Boolean(selected)} title="Prescription details" onClose={() => setSelected(null)}>
        {selected && <div className="space-y-2 text-sm"><p>{selected.doctor}</p><p>{selected.medicines.join(', ')}</p><p>{selected.notes}</p><p>File: {selected.fileName}</p><p>Status: {selected.status}</p><Button disabled={selected.status !== 'Approved'} onClick={() => { savePrescription({ ...selected, status: 'Dispensed' }); showToast('Marked as dispensed.'); setSelected(null) }}>Dispense</Button></div>}
      </Dialog>
    </div>
  )
}

export function PatientsPage() {
  const patients = useAppStore((s) => s.patients)
  const savePatient = useAppStore((s) => s.savePatient)
  const showToast = useAppStore((s) => s.showToast)
  const navigate = useNavigate()
  const { query, setQuery, filtered } = useSearch(patients, ['fullName', 'phone', 'email', 'id'])
  const [status, setStatus] = useState('All')
  const [open, setOpen] = useState(false)
  const form = useForm({ resolver: zodResolver(patientSchema), defaultValues: { fullName: '', phone: '', whatsapp: '', email: '', dob: '1995-01-01', address: '' } })
  const rows = filtered.filter((p) => status === 'All' || p.status === status)
  return (
    <div>
      <PageHeader eyebrow="Clinic" title="Patients" actions={<Button onClick={() => { form.reset({ fullName: '', phone: '', whatsapp: '', email: '', dob: '1995-01-01', address: '' }); setOpen(true) }}>Add patient</Button>} />
      <Card className="p-4">
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patients" />
          <Select value={status} onChange={(e) => setStatus(e.target.value)}><option>All</option><option>Active</option><option>Inactive</option></Select>
        </div>
        {rows.map((p) => (
          <div key={p.id} className="flex items-center justify-between border-b border-[#eef3f0] py-3 text-sm">
            <div><p className="font-medium">{p.fullName}</p><p className="text-[#75847C]">{p.id} · {p.phone}</p></div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => navigate(`/app/patients/${p.id}`)}>Profile</Button>
              <Button size="sm" variant="outline" onClick={() => { form.reset(p); setOpen(true) }}>Edit</Button>
            </div>
          </div>
        ))}
      </Card>
      <Dialog open={open} title="Patient" onClose={() => setOpen(false)}>
        <form className="space-y-3" onSubmit={form.handleSubmit((values) => { savePatient({ ...form.getValues(), ...values }); showToast('Patient saved.'); setOpen(false) })}>
          {['fullName', 'phone', 'whatsapp', 'email', 'address'].map((f) => <div key={f}><Label>{f}</Label><Input {...form.register(f)} /></div>)}
          <div><Label>Date of birth</Label><Input type="date" {...form.register('dob')} /></div>
          {Object.keys(form.formState.errors).length > 0 && <p className="text-sm text-[#DC4444]">Please complete all patient fields with a valid email.</p>}
          <Button type="submit" className="w-full">Save</Button>
        </form>
      </Dialog>
    </div>
  )
}

export function PatientProfilePage() {
  const { id } = useParams()
  const patients = useAppStore((s) => s.patients)
  const allAppointments = useAppStore((s) => s.appointments)
  const allSales = useAppStore((s) => s.sales)
  const allPrescriptions = useAppStore((s) => s.prescriptions)
  const allRecords = useAppStore((s) => s.treatmentRecords)
  const patient = patients.find((p) => p.id === id)
  const appointments = allAppointments.filter((a) => a.patientId === id)
  const sales = allSales.filter((x) => x.patientId === id)
  const prescriptions = allPrescriptions.filter((x) => x.patientId === id)
  const records = allRecords.filter((x) => x.patientId === id)
  const [tab, setTab] = useState('Overview')
  if (!patient) return <EmptyState title="Patient not found" />
  const tabs = ['Overview', 'Appointments', 'Prescriptions', 'Pharmacy Orders', 'Payments', 'Treatment History', 'Documents', 'Activity']
  return (
    <div>
      <PageHeader title={patient.fullName} description={`${patient.id} · ${patient.phone} · WhatsApp ${patient.whatsapp}`} />
      <div className="mb-4 flex flex-wrap gap-2">{tabs.map((t) => <Button key={t} size="sm" variant={tab === t ? 'default' : 'outline'} onClick={() => setTab(t)}>{t}</Button>)}</div>
      <Card className="p-5 text-sm">
        {tab === 'Overview' && <div className="space-y-1"><p>{patient.email}</p><p>{patient.address}</p><p>DOB {formatDate(patient.dob)}</p><p>Registered {formatDate(patient.registrationDate)}</p></div>}
        {tab === 'Appointments' && (appointments.length ? appointments.map((a) => <p key={a.id}>{a.date} {a.startTime} · {a.status}</p>) : <EmptyState title="No appointments" />)}
        {tab === 'Prescriptions' && (prescriptions.length ? prescriptions.map((p) => <p key={p.id}>{p.id} · {p.status}</p>) : <EmptyState title="No prescriptions" />)}
        {tab === 'Pharmacy Orders' && (sales.length ? sales.map((s) => <p key={s.id}>{s.invoiceNo} · {formatCurrency(s.total)}</p>) : <EmptyState title="No pharmacy orders" />)}
        {tab === 'Payments' && (sales.length ? sales.map((s) => <p key={s.id}>{s.paymentMethod} · {formatCurrency(s.total)}</p>) : <EmptyState title="No payments" />)}
        {tab === 'Treatment History' && (records.length ? records.map((r) => <p key={r.id}>{r.date} · {r.notes}</p>) : <EmptyState title="No treatment history" />)}
        {tab === 'Documents' && <p>Demo consent and prescription files are stored as simulated records for {patient.fullName}.</p>}
        {tab === 'Activity' && <p>Profile viewed in this demo session. Registration date {formatDate(patient.registrationDate)}.</p>}
      </Card>
    </div>
  )
}

export function AppointmentsPage() {
  const appointments = useAppStore((s) => s.appointments)
  const patients = useAppStore((s) => s.patients)
  const treatments = useAppStore((s) => s.treatments)
  const practitioners = useAppStore((s) => s.practitioners)
  const saveAppointment = useAppStore((s) => s.saveAppointment)
  const updateAppointmentStatus = useAppStore((s) => s.updateAppointmentStatus)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [date, setDate] = useState('')
  const [practitionerId, setPractitionerId] = useState('All')
  const [treatmentId, setTreatmentId] = useState('All')
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const emptyForm = { patientId: patients[0]?.id, treatmentId: treatments[0]?.id, practitionerId: practitioners[0]?.id, date: todayISO(), startTime: '11:00', duration: 30, price: 4000, paymentStatus: 'Unpaid', source: 'Front Desk', status: 'Confirmed' }
  const [form, setForm] = useState(emptyForm)
  const rows = appointments.filter((a) => {
    const name = patients.find((p) => p.id === a.patientId)?.fullName || ''
    return (status === 'All' || a.status === status)
      && (!date || a.date === date)
      && (practitionerId === 'All' || a.practitionerId === practitionerId)
      && (treatmentId === 'All' || a.treatmentId === treatmentId)
      && `${a.id} ${a.date} ${name}`.toLowerCase().includes(query.toLowerCase())
  })
  return (
    <div>
      <PageHeader eyebrow="Clinic" title="Appointments" description="Duplicate practitioner slots are blocked in demo state." actions={<Button onClick={() => { setForm(emptyForm); setOpen(true) }}>New appointment</Button>} />
      <Card className="p-4">
        <div className="mb-4 grid gap-3 md:grid-cols-5">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search appointments" />
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All</option>
            {['Pending', 'Confirmed', 'Checked In', 'In Consultation', 'In Progress', 'Completed', 'Cancelled', 'No Show', 'Rescheduled'].map((s) => <option key={s}>{s}</option>)}
          </Select>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Select value={practitionerId} onChange={(e) => setPractitionerId(e.target.value)}><option>All</option>{practitioners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
          <Select value={treatmentId} onChange={(e) => setTreatmentId(e.target.value)}><option>All</option>{treatments.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
        </div>
        {rows.length === 0 ? <EmptyState /> : rows.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef3f0] py-3 text-sm">
            <button type="button" className="text-left" onClick={() => setSelected(a)}>{a.id} · {patients.find((p) => p.id === a.patientId)?.fullName} · {a.date} {a.startTime} · {a.status}</button>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => updateAppointmentStatus(a.id, 'Checked In')}>Check in</Button>
              <Button size="sm" variant="outline" onClick={() => { setForm(a); setOpen(true) }}>Edit</Button>
              <Button size="sm" variant="danger" onClick={() => setCancelTarget(a)}>Cancel</Button>
            </div>
          </div>
        ))}
      </Card>
      <Dialog open={open} title={form.id ? 'Edit appointment' : 'Book appointment'} onClose={() => setOpen(false)}>
        <div className="space-y-3">
          <Select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>{patients.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}</Select>
          <Select value={form.treatmentId} onChange={(e) => {
            const treatment = treatments.find((t) => t.id === e.target.value)
            setForm({ ...form, treatmentId: e.target.value, duration: treatment?.duration, price: treatment?.price, practitionerId: treatment?.practitionerId || form.practitionerId })
          }}>{treatments.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
          <Select value={form.practitionerId} onChange={(e) => setForm({ ...form, practitionerId: e.target.value })}>{practitioners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
          <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
          <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {['Pending', 'Confirmed', 'Checked In', 'In Consultation', 'In Progress', 'Completed', 'Cancelled', 'No Show', 'Rescheduled'].map((s) => <option key={s}>{s}</option>)}
          </Select>
          <Button className="w-full" onClick={() => { if (saveAppointment(form)) setOpen(false) }}>Confirm booking</Button>
        </div>
      </Dialog>
      <Dialog open={Boolean(selected)} title="Appointment details" onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-2 text-sm">
            <p>{patients.find((p) => p.id === selected.patientId)?.fullName}</p>
            <p>{treatments.find((t) => t.id === selected.treatmentId)?.name}</p>
            <p>{practitioners.find((p) => p.id === selected.practitionerId)?.name}</p>
            <p>{selected.date} {selected.startTime}–{selected.endTime}</p>
            <p>{formatCurrency(selected.price)} · {selected.paymentStatus} · {selected.source}</p>
            <p>Status: {selected.status}</p>
            <Button onClick={() => { saveAppointment({ ...selected, startTime: '16:00', status: 'Rescheduled' }); setSelected(null) }}>Reschedule to 16:00</Button>
          </div>
        )}
      </Dialog>
      <ConfirmDialog open={Boolean(cancelTarget)} title="Cancel appointment" message="Cancel this demo appointment?" danger confirmLabel="Cancel appointment" onClose={() => setCancelTarget(null)} onConfirm={() => { updateAppointmentStatus(cancelTarget.id, 'Cancelled'); setCancelTarget(null) }} />
    </div>
  )
}

const STATUS_COLORS = {
  Pending: 'bg-[#F6EFE4]',
  Confirmed: 'bg-[#DDF5EA]',
  'Checked In': 'bg-[#E7F0FF]',
  Completed: 'bg-[#EEF3F0]',
  Cancelled: 'bg-[#FDECEC]',
  Rescheduled: 'bg-[#F8EBD8]',
}

export function CalendarPage() {
  const appointments = useAppStore((s) => s.appointments)
  const practitioners = useAppStore((s) => s.practitioners)
  const saveAppointment = useAppStore((s) => s.saveAppointment)
  const blockedDates = useAppStore((s) => s.blockedDates)
  const [view, setView] = useState('Weekly')
  const [offset, setOffset] = useState(0)
  const [practitionerId, setPractitionerId] = useState('All')
  const [selected, setSelected] = useState(null)
  const days = Array.from({ length: view === 'Daily' ? 1 : view === 'Weekly' ? 7 : 28 }, (_, i) => {
    return addDays(todayISO(), i + offset - (view === 'Monthly' ? 7 : 0))
  })
  const visible = appointments.filter((a) => practitionerId === 'All' || a.practitionerId === practitionerId)
  return (
    <div>
      <PageHeader eyebrow="Clinic" title="Appointment Calendar" description="Working hours 09:00-21:00. Break 13:00-14:00. Reschedule from the appointment popup." />
      <div className="mb-4 flex flex-wrap gap-2">
        {['Daily', 'Weekly', 'Monthly'].map((v) => <Button key={v} size="sm" variant={view === v ? 'default' : 'outline'} onClick={() => setView(v)}>{v}</Button>)}
        <Button size="sm" variant="outline" onClick={() => setOffset((n) => n - (view === 'Daily' ? 1 : view === 'Weekly' ? 7 : 28))}>Previous</Button>
        <Button size="sm" variant="outline" onClick={() => setOffset(0)}>Today</Button>
        <Button size="sm" variant="outline" onClick={() => setOffset((n) => n + (view === 'Daily' ? 1 : view === 'Weekly' ? 7 : 28))}>Next</Button>
        <Select className="w-56" value={practitionerId} onChange={(e) => setPractitionerId(e.target.value)}>
          <option>All</option>
          {practitioners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
      </div>
      <div className={`grid gap-3 ${view === 'Daily' ? 'md:grid-cols-1' : 'md:grid-cols-2 xl:grid-cols-4'}`}>
        {days.map((day) => (
          <Card key={day} className="p-3">
            <p className="mb-2 text-sm font-medium">{day}{blockedDates.includes(day) ? ' · Blocked' : ''}</p>
            <p className="mb-2 text-xs text-[#75847C]">Slots 10:00, 11:00, 12:00, 15:00, 16:00</p>
            {visible.filter((a) => a.date === day).map((a) => (
              <button key={a.id} type="button" onClick={() => setSelected(a)} className={`mb-2 w-full rounded-xl px-2 py-2 text-left text-xs ${STATUS_COLORS[a.status] || 'bg-[#DDF5EA]'}`}>{a.startTime} · {a.status}</button>
            ))}
          </Card>
        ))}
      </div>
      <Dialog open={Boolean(selected)} title="Appointment" onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-3 text-sm">
            <p>{selected.id} · {selected.startTime} · {selected.status}</p>
            <Button onClick={() => { saveAppointment({ ...selected, startTime: '15:00', status: 'Rescheduled' }); setSelected(null) }}>Move to 15:00</Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}

export function TreatmentsPage() {
  const treatments = useAppStore((s) => s.treatments)
  const saveTreatment = useAppStore((s) => s.saveTreatment)
  const showToast = useAppStore((s) => s.showToast)
  const practitioners = useAppStore((s) => s.practitioners)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(null)
  const blank = { name: '', description: '', duration: 30, price: 5000, prep: '', aftercare: '', availability: 'Available', practitionerId: practitioners[0]?.id, image: treatments[0]?.image }
  return (
    <div>
      <PageHeader eyebrow="Clinic" title="Treatments" description="Aesthetic services with preparation and aftercare guidance." actions={<Button onClick={() => { setForm(blank); setOpen(true) }}>Add service</Button>} />
      <div className="grid gap-4 md:grid-cols-2">
        {treatments.map((t) => (
          <Card key={t.id} className="overflow-hidden">
            <img src={t.image} alt={t.name} className="h-40 w-full object-cover" />
            <div className="p-4">
              <h2 className="font-display text-2xl">{t.name}</h2>
              <p className="mt-1 text-sm text-[#75847C]">{t.description}</p>
              <p className="mt-2 text-sm">{t.duration} min · {formatCurrency(t.price)} · {t.availability}</p>
              <p className="mt-1 text-xs text-[#75847C]">Prep: {t.prep}</p>
              <p className="text-xs text-[#75847C]">Aftercare: {t.aftercare}</p>
              <p className="text-xs">Practitioner: {practitioners.find((p) => p.id === t.practitionerId)?.name}</p>
              <Button className="mt-3" size="sm" variant="outline" onClick={() => { setForm(t); setOpen(true) }}>Edit service</Button>
            </div>
          </Card>
        ))}
      </div>
      <Dialog open={open} title="Treatment" onClose={() => setOpen(false)} wide>
        {form && (
          <div className="grid gap-3 sm:grid-cols-2">
            {['name', 'description', 'prep', 'aftercare', 'availability', 'image'].map((f) => <Input key={f} placeholder={f} value={form[f] || ''} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />)}
            <Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} />
            <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            <Select value={form.practitionerId} onChange={(e) => setForm({ ...form, practitionerId: e.target.value })}>{practitioners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
            <Button className="sm:col-span-2" onClick={() => { if (!form.name) { showToast('Service name is required.', 'error'); return } saveTreatment(form); showToast('Service saved.'); setOpen(false) }}>Save service</Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}

export function PractitionersPage() {
  const practitioners = useAppStore((s) => s.practitioners)
  const appointments = useAppStore((s) => s.appointments)
  const [query, setQuery] = useState('')
  const rows = practitioners.filter((p) => `${p.name} ${p.specialization}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <div>
      <PageHeader eyebrow="Clinic" title="Practitioners" description="Qualifications, hours, leave and assigned appointments." />
      <Input className="mb-4 max-w-md" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search practitioners" />
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((p) => (
          <Card key={p.id} className="p-5">
            <h2 className="font-semibold">{p.name}</h2>
            <p className="text-sm text-[#75847C]">{p.qualifications}</p>
            <p className="mt-2 text-sm">{p.specialization}</p>
            <p className="text-sm">{p.availability} · {p.hours}</p>
            <p className="text-sm">Leave: {p.leave}</p>
            <p className="mt-2 text-sm">Assigned appointments: {appointments.filter((a) => a.practitionerId === p.id).length}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function ConsultationsPage() {
  const consultations = useAppStore((s) => s.consultations)
  const saveConsultation = useAppStore((s) => s.saveConsultation)
  const patients = useAppStore((s) => s.patients)
  const showToast = useAppStore((s) => s.showToast)
  const [form, setForm] = useState({
    patientId: patients[0]?.id,
    skinConcerns: '',
    allergies: '',
    medications: '',
    conditions: '',
    recentTreatments: '',
    previousTreatments: '',
    notes: '',
    signature: '',
  })
  const flags = useMemo(() => {
    const text = `${form.allergies} ${form.conditions} ${form.recentTreatments}`.toLowerCase()
    const next = []
    if (text.includes('pregnan')) next.push('Pregnancy')
    if (text.includes('isotretinoin') || text.includes('retinoid')) next.push('Recent retinoid use')
    if (text.includes('keloid')) next.push('Keloid history')
    return next
  }, [form])

  return (
    <div>
      <PageHeader eyebrow="Clinic" title="Consultations" description="Frontend screening is not medical clearance." />
      <Card className="mb-4 space-y-3 p-5">
        <Select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>{patients.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}</Select>
        <Textarea placeholder="Skin concerns" value={form.skinConcerns} onChange={(e) => setForm({ ...form, skinConcerns: e.target.value })} />
        <Textarea placeholder="Allergies" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
        <Textarea placeholder="Current medications" value={form.medications} onChange={(e) => setForm({ ...form, medications: e.target.value })} />
        <Textarea placeholder="Relevant medical conditions" value={form.conditions} onChange={(e) => setForm({ ...form, conditions: e.target.value })} />
        <Textarea placeholder="Recent skin treatments" value={form.recentTreatments} onChange={(e) => setForm({ ...form, recentTreatments: e.target.value })} />
        <Textarea placeholder="Previous treatments" value={form.previousTreatments} onChange={(e) => setForm({ ...form, previousTreatments: e.target.value })} />
        <Textarea placeholder="Practitioner medical notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <Input placeholder="Digital signature (type full name)" value={form.signature} onChange={(e) => setForm({ ...form, signature: e.target.value })} />
        {flags.length > 0 && <Badge tone="danger">Contraindication review: {flags.join(', ')}</Badge>}
        <p className="text-xs text-[#75847C]">This consultation form does not constitute medical clearance.</p>
        <Button onClick={() => { if (!form.signature) { showToast('Digital signature is required.', 'error'); return } saveConsultation({ ...form, flags, status: 'Reviewed' }); showToast('Consultation saved. Not a medical clearance.') }}>Save consultation</Button>
      </Card>
      {consultations.map((c) => (
        <Card key={c.id} className="mb-3 p-4 text-sm">
          <p className="font-medium">{patients.find((p) => p.id === c.patientId)?.fullName}</p>
          <p>{c.notes || c.skinConcerns}</p>
          {c.flags?.length > 0 && <Badge tone="danger">Contraindication review: {c.flags.join(', ')}</Badge>}
        </Card>
      ))}
    </div>
  )
}

export function TreatmentRecordsPage() {
  const records = useAppStore((s) => s.treatmentRecords)
  const saveTreatmentRecord = useAppStore((s) => s.saveTreatmentRecord)
  const patients = useAppStore((s) => s.patients)
  const practitioners = useAppStore((s) => s.practitioners)
  const treatments = useAppStore((s) => s.treatments)
  const showToast = useAppStore((s) => s.showToast)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ patientId: patients[0]?.id, practitionerId: practitioners[0]?.id, treatmentId: treatments[0]?.id, date: todayISO(), notes: '', productsUsed: '', response: '', aftercare: '', followUpDate: todayISO() })
  const rows = records.filter((r) => `${patients.find((p) => p.id === r.patientId)?.fullName} ${r.notes}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <div>
      <PageHeader eyebrow="Clinic" title="Treatment Records" actions={<Button onClick={() => { setForm({ patientId: patients[0]?.id, practitionerId: practitioners[0]?.id, treatmentId: treatments[0]?.id, date: todayISO(), notes: '', productsUsed: '', response: '', aftercare: '', followUpDate: todayISO() }); setOpen(true) }}>Add record</Button>} />
      <Input className="mb-4 max-w-md" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search records" />
      {rows.map((r) => (
        <Card key={r.id} className="mb-3 p-4 text-sm">
          <p className="font-medium">{patients.find((p) => p.id === r.patientId)?.fullName} · {r.date}</p>
          <p>{treatments.find((t) => t.id === r.treatmentId)?.name} · {practitioners.find((p) => p.id === r.practitionerId)?.name}</p>
          <p>{r.notes}</p>
          <p>Products: {r.productsUsed}</p>
          <p>Response: {r.response}</p>
          <p>Follow-up: {r.followUpDate}</p>
          <Button size="sm" variant="outline" className="mt-2" onClick={() => { setForm(r); setOpen(true) }}>Edit</Button>
        </Card>
      ))}
      <Dialog open={open} title="Treatment record" onClose={() => setOpen(false)}>
        <div className="space-y-3">
          <Select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>{patients.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}</Select>
          <Select value={form.practitionerId} onChange={(e) => setForm({ ...form, practitionerId: e.target.value })}>{practitioners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
          <Select value={form.treatmentId} onChange={(e) => setForm({ ...form, treatmentId: e.target.value })}>{treatments.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
          <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <Textarea placeholder="Procedure notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <Input placeholder="Products used" value={form.productsUsed} onChange={(e) => setForm({ ...form, productsUsed: e.target.value })} />
          <Input placeholder="Patient response" value={form.response} onChange={(e) => setForm({ ...form, response: e.target.value })} />
          <Textarea placeholder="Aftercare" value={form.aftercare} onChange={(e) => setForm({ ...form, aftercare: e.target.value })} />
          <Input type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} />
          <Button className="w-full" onClick={() => { if (!form.notes) { showToast('Procedure notes are required.', 'error'); return } saveTreatmentRecord(form); showToast('Treatment record saved.'); setOpen(false) }}>Save record</Button>
        </div>
      </Dialog>
    </div>
  )
}
