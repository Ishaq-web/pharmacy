import { useMemo, useState } from 'react'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Select } from '@/components/ui/input'
import { useAppStore } from '@/store/useAppStore'
import { formatCurrency } from '@/lib/utils'

export default function POSPage() {
  const medicines = useAppStore((s) => s.medicines).filter((m) => !m.archived)
  const categories = useAppStore((s) => s.categories)
  const patients = useAppStore((s) => s.patients)
  const cart = useAppStore((s) => s.cart)
  const addToCart = useAppStore((s) => s.addToCart)
  const changeCartQty = useAppStore((s) => s.changeCartQty)
  const removeFromCart = useAppStore((s) => s.removeFromCart)
  const posCustomerId = useAppStore((s) => s.posCustomerId)
  const setPosCustomer = useAppStore((s) => s.setPosCustomer)
  const checkout = useAppStore((s) => s.checkout)
  const settings = useAppStore((s) => s.settings)
  const showToast = useAppStore((s) => s.showToast)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [barcode, setBarcode] = useState('')
  const [discount, setDiscount] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [cashPart, setCashPart] = useState(0)
  const [invoice, setInvoice] = useState(null)

  const products = useMemo(
    () =>
      medicines.filter(
        (m) =>
          m.quantity > 0 &&
          (category === 'All' || m.category === category) &&
          `${m.name} ${m.barcode} ${m.genericName}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [medicines, category, query],
  )

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const tax = Math.round(subtotal * (settings.taxRate / 100))
  const total = Math.max(0, subtotal - Number(discount || 0) + tax)
  const cardPart = Math.max(0, total - Number(cashPart || 0))

  const scanBarcode = () => {
    const match = medicines.find((m) => m.barcode === barcode)
    if (!match) {
      showToast('No medicine found for that barcode.', 'error')
      return
    }
    addToCart(match)
    setBarcode('')
  }

  return (
    <div>
      <PageHeader eyebrow="Pharmacy" title="POS / Sales" description="Simulated checkout only. No real payment is processed." />
      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <Card className="p-4">
          <div className="mb-4 grid gap-3 md:grid-cols-3">
            <Input placeholder="Search medicines" value={query} onChange={(e) => setQuery(e.target.value)} />
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>All</option>
              {categories.map((c) => <option key={c.id}>{c.name}</option>)}
            </Select>
            <div className="flex gap-2">
              <Input placeholder="Scan barcode" value={barcode} onChange={(e) => setBarcode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && scanBarcode()} />
              <Button variant="outline" onClick={scanBarcode}>Add</Button>
            </div>
          </div>
          {products.length === 0 ? <EmptyState title="No medicines match" /> : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((m) => (
                <button key={m.id} type="button" onClick={() => addToCart(m)} className="rounded-2xl border border-[#e4eee8] p-4 text-left transition hover:border-[#087F5B] hover:shadow-sm">
                  <p className="font-medium">{m.name}</p>
                  <p className="text-xs text-[#75847C]">{m.category} · {m.quantity} in stock</p>
                  <p className="mt-2 text-[#087F5B]">{formatCurrency(m.sellingPrice)}</p>
                </button>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-4">
          <h2 className="mb-3 font-semibold">Cart</h2>
          <Select value={posCustomerId} onChange={(e) => setPosCustomer(e.target.value)} className="mb-3">
            {patients.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
          </Select>
          {cart.length === 0 ? <EmptyState title="Cart is empty" description="Select a medicine or scan a barcode." /> : (
            <div className="space-y-2">
              {cart.map((item) => (
                <div key={item.medicineId} className="flex items-center justify-between rounded-xl bg-[#F7FAF8] px-3 py-2 text-sm">
                  <span>{item.name}</span>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => changeCartQty(item.medicineId, item.qty - 1)}>-</Button>
                    <span>{item.qty}</span>
                    <Button size="sm" variant="outline" onClick={() => changeCartQty(item.medicineId, item.qty + 1)}>+</Button>
                    <Button size="sm" variant="ghost" onClick={() => removeFromCart(item.medicineId)}>Remove</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 space-y-2 text-sm">
            <Input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="Discount" />
            <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option>Cash</option>
              <option>Card</option>
              <option>Digital</option>
              <option>Split</option>
            </Select>
            {paymentMethod === 'Split' && (
              <div className="space-y-2 rounded-xl bg-[#F7FAF8] p-3">
                <p>Split payment simulation</p>
                <Input type="number" value={cashPart} onChange={(e) => setCashPart(e.target.value)} placeholder="Cash portion" />
                <p>Card/digital remainder: {formatCurrency(cardPart)}</p>
              </div>
            )}
            <p>Subtotal: {formatCurrency(subtotal)}</p>
            <p>Tax: {formatCurrency(tax)}</p>
            <p className="font-semibold">Total: {formatCurrency(total)}</p>
            <Button
              className="w-full"
              onClick={() => {
                const sale = checkout({
                  discount,
                  taxRate: settings.taxRate,
                  paymentMethod,
                  split: { cash: Number(cashPart || 0), other: cardPart },
                })
                if (sale) setInvoice(sale)
              }}
            >
              Checkout
            </Button>
          </div>
        </Card>
      </div>
      <Dialog open={Boolean(invoice)} title="Invoice preview" description="Simulated receipt. No payment processor was charged." onClose={() => setInvoice(null)}>
        {invoice && (
          <div className="space-y-2 text-sm">
            <p className="font-semibold">{invoice.invoiceNo}</p>
            <p>{patients.find((p) => p.id === invoice.patientId)?.fullName}</p>
            {invoice.items.map((i) => <p key={i.medicineId}>{i.name} × {i.qty}</p>)}
            <p>Method: {invoice.paymentMethod}{invoice.split ? ` · Cash ${formatCurrency(invoice.split.cash)} + ${formatCurrency(invoice.split.other)}` : ''}</p>
            <p className="font-semibold">{formatCurrency(invoice.total)}</p>
            <p className="text-xs text-[#75847C]">{settings.receiptFooter}</p>
            <Button className="w-full" onClick={() => window.print()}>Print receipt</Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}
