import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import PageHeader from '@/components/shared/PageHeader'
import StatCard from '@/components/shared/StatCard'
import EmptyState from '@/components/shared/EmptyState'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Badge, Card } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useAppStore } from '@/store/useAppStore'
import { addDays, downloadCSV, expiryStatus, formatCurrency, formatDateTime, localDateISO, saleCost, stockStatus, todayISO } from '@/lib/utils'

export function AutomationPage() {
  const rules = useAppStore((s) => s.automationRules)
  const saveRule = useAppStore((s) => s.saveRule)
  const deleteRule = useAppStore((s) => s.deleteRule)
  const toggleRule = useAppStore((s) => s.toggleRule)
  const runRule = useAppStore((s) => s.runRule)
  const history = useAppStore((s) => s.executionHistory) || []
  const medicines = useAppStore((s) => s.medicines)
  const suggestions = medicines
    .filter((m) => !m.archived && m.quantity <= m.minStock)
    .map((m) => ({
      id: `sug-${m.id}`,
      medicineId: m.id,
      name: m.name,
      suggestedQty: Math.max(m.minStock * 2 - m.quantity, m.minStock),
      reason: m.quantity === 0 ? 'Out of stock' : 'Below minimum',
    }))
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [category, setCategory] = useState('All')
  const [form, setForm] = useState({ name: '', trigger: 'Medicine stock below minimum', conditions: '', action: '', channel: 'In-app', status: 'Enabled' })
  const categories = {
    Inventory: ['Low stock watch', 'Expiry watch', 'Out of stock'],
    Appointments: ['Booking confirmation', '24-hour reminder', '2-hour reminder'],
    Pharmacy: ['Order confirmation', 'Prescription received'],
    Finance: ['Daily sales summary', 'Outstanding payment'],
  }
  const visible = rules.filter((rule) => category === 'All' || (categories[category] || []).some((name) => rule.name.includes(name.split(' ')[0]) || rule.trigger.toLowerCase().includes(category.toLowerCase()) || rule.name.toLowerCase().includes(category.toLowerCase()) || (category === 'Inventory' && /stock|expir/i.test(rule.name + rule.trigger)) || (category === 'Appointments' && /appoint|book|remind/i.test(rule.name + rule.trigger)) || (category === 'Pharmacy' && /order|prescription|payment/i.test(rule.name + rule.trigger)) || (category === 'Finance' && /sales|payment|report/i.test(rule.name + rule.trigger))))
  return (
    <div>
      <PageHeader eyebrow="Automation" title="Automation Center" description="Simulations run only while this demo is open. No jobs execute while the app is closed." actions={<Button onClick={() => { setEditing(null); setForm({ name: '', trigger: 'Medicine stock below minimum', conditions: '', action: '', channel: 'In-app', status: 'Enabled' }); setOpen(true) }}>Create rule</Button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        {['All', 'Inventory', 'Appointments', 'Pharmacy', 'Finance'].map((c) => <Button key={c} size="sm" variant={category === c ? 'default' : 'outline'} onClick={() => setCategory(c)}>{c}</Button>)}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {visible.map((rule) => (
          <Card key={rule.id} className="p-4">
            <div className="flex justify-between"><h2 className="font-medium">{rule.name}</h2><Badge>{rule.status}</Badge></div>
            <p className="mt-2 text-sm text-[#75847C]">{rule.trigger}</p>
            <p className="text-sm">{rule.conditions}</p>
            <p className="text-sm">{rule.action}</p>
            <p className="text-xs text-[#75847C]">{rule.channel}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => toggleRule(rule.id)}>{rule.status === 'Enabled' ? 'Disable' : 'Enable'}</Button>
              <Button size="sm" variant="outline" onClick={() => { setEditing(rule); setForm(rule); setOpen(true) }}>Edit</Button>
              <Button size="sm" onClick={() => runRule(rule.id)}>Run test</Button>
              <Button size="sm" variant="danger" onClick={() => setPendingDelete(rule)}>Delete</Button>
            </div>
          </Card>
        ))}
      </div>
      <Card className="mt-4 p-4">
        <h2 className="mb-2 font-semibold">Purchase suggestions</h2>
        {suggestions.map((s) => <p key={s.id} className="py-1 text-sm">{s.name} · suggest {s.suggestedQty} · {s.reason}</p>)}
      </Card>
      <Card className="mt-4 p-4">
        <h2 className="mb-2 font-semibold">Execution history</h2>
        {history.map((n) => <p key={n.id} className="py-1 text-sm">{formatDateTime(n.createdAt)} · {n.ruleName} · {n.result}</p>)}
      </Card>
      <Dialog open={open} title="Rule builder" onClose={() => setOpen(false)}>
        <div className="space-y-3">
          {['name', 'trigger', 'conditions', 'action', 'channel'].map((f) => <Input key={f} placeholder={f} value={form[f] || ''} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />)}
          <Button className="w-full" onClick={() => { if (!form.name) return; saveRule({ ...editing, ...form }); setOpen(false) }}>Save rule</Button>
        </div>
      </Dialog>
      <ConfirmDialog open={Boolean(pendingDelete)} title="Delete rule" message={`Delete ${pendingDelete?.name}?`} danger confirmLabel="Delete" onClose={() => setPendingDelete(null)} onConfirm={() => { deleteRule(pendingDelete.id); setPendingDelete(null) }} />
    </div>
  )
}

export function WhatsAppPage() {
  const messages = useAppStore((s) => s.whatsappMessages)
  const templates = useAppStore((s) => s.templates)
  const patients = useAppStore((s) => s.patients)
  const saveTemplate = useAppStore((s) => s.saveTemplate)
  const sendWhatsAppDemo = useAppStore((s) => s.sendWhatsAppDemo)
  const retryWhatsApp = useAppStore((s) => s.retryWhatsApp)
  const showToast = useAppStore((s) => s.showToast)
  const [active, setActive] = useState(templates[0])
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')
  const today = todayISO()
  const stats = {
    sent: messages.length,
    delivered: messages.filter((m) => m.status === 'Delivered' || m.status === 'Read').length,
    read: messages.filter((m) => m.status === 'Read').length,
    failed: messages.filter((m) => m.status === 'Failed').length,
    pending: messages.filter((m) => m.status === 'Pending').length,
  }
  const preview = (active?.body || '')
    .replaceAll('{{patient_name}}', patients[0]?.fullName || 'Patient')
    .replaceAll('{{service_name}}', 'Microneedling')
    .replaceAll('{{appointment_date}}', today)
    .replaceAll('{{appointment_time}}', '11:00')
    .replaceAll('{{practitioner_name}}', 'Dr. Hira Aslam')
  const rows = messages.filter((m) => (category === 'All' || m.category === category) && (status === 'All' || m.status === status))
  return (
    <div>
      <PageHeader eyebrow="Automation" title="WhatsApp Notifications" description="Simulated demo notifications only. No WhatsApp API is connected." />
      <div className="mb-4 grid gap-4 md:grid-cols-5">
        <StatCard label="Messages sent today" value={messages.filter((m) => localDateISO(m.createdAt) === today).length} />
        <StatCard label="Delivered" value={stats.delivered} />
        <StatCard label="Read" value={stats.read} />
        <StatCard label="Failed" value={stats.failed} />
        <StatCard label="Pending" value={stats.pending} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-3 font-semibold">Template editor</h2>
          <Select value={active?.id} onChange={(e) => setActive(templates.find((t) => t.id === e.target.value))}>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.category} · {t.name}</option>)}
          </Select>
          <Textarea className="mt-3 min-h-40" value={active?.body || ''} onChange={(e) => setActive({ ...active, body: e.target.value })} />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={() => { saveTemplate(active); showToast('Template saved.') }}>Save template</Button>
            <Button variant="outline" onClick={() => { sendWhatsAppDemo({ patientId: patients[0].id, category: active.category, template: active.name, body: preview }); showToast('Test message simulated.') }}>Send test</Button>
            <Button variant="secondary" onClick={() => { saveTemplate({ ...active, enabled: !active.enabled }); setActive({ ...active, enabled: !active.enabled }) }}>{active?.enabled ? 'Disable' : 'Enable'}</Button>
          </div>
        </Card>
        <Card className="bg-[#075E54] p-4 text-white">
          <p className="mb-3 text-sm opacity-80">Conversation preview · simulated</p>
          <div className="rounded-2xl bg-[#DCF8C6] p-3 text-sm whitespace-pre-wrap text-[#172B25]">{preview}</div>
          <p className="mt-3 text-xs opacity-80">Demo notification only. Not sent to WhatsApp.</p>
        </Card>
      </div>
      <Card className="mt-4 p-4">
        <div className="mb-3 grid gap-3 md:grid-cols-2">
          <Select value={category} onChange={(e) => setCategory(e.target.value)}><option>All</option><option>Appointments</option><option>Pharmacy</option></Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>{['All', 'Sent', 'Delivered', 'Read', 'Failed', 'Pending'].map((s) => <option key={s}>{s}</option>)}</Select>
        </div>
        {rows.map((m) => (
          <div key={m.id} className="flex items-center justify-between border-b border-[#eef3f0] py-2 text-sm">
            <span>{m.template} · <Badge tone={m.status === 'Failed' ? 'danger' : 'default'}>{m.status}</Badge> · demo</span>
            {m.status === 'Failed' && <Button size="sm" onClick={() => { retryWhatsApp(m.id); showToast('Retry simulated.') }}>Retry</Button>}
          </div>
        ))}
      </Card>
    </div>
  )
}

export function NotificationsPage() {
  const notifications = useAppStore((s) => s.notifications)
  const markNotificationRead = useAppStore((s) => s.markNotificationRead)
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [selected, setSelected] = useState(null)
  const rows = notifications.filter((n) => (category === 'All' || n.category === category) && n.title.toLowerCase().includes(query.toLowerCase()) && (!unreadOnly || !n.read))
  return (
    <div>
      <PageHeader eyebrow="Automation" title="Notification Center" actions={<Button onClick={markAllNotificationsRead}>Mark all as read</Button>} />
      <Card className="p-4">
        <div className="mb-4 grid gap-3 md:grid-cols-3">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notifications" />
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            {['All', 'Inventory', 'Expiry', 'Appointments', 'Prescriptions', 'Payments', 'Orders', 'System', 'Automation'].map((c) => <option key={c}>{c}</option>)}
          </Select>
          <Button variant="outline" onClick={() => setUnreadOnly((v) => !v)}>{unreadOnly ? 'Show all' : 'Unread only'}</Button>
        </div>
        {rows.length === 0 ? <EmptyState /> : rows.map((n) => (
          <button key={n.id} type="button" onClick={() => { setSelected(n); markNotificationRead(n.id) }} className={`mb-2 w-full rounded-xl px-3 py-3 text-left text-sm ${n.read ? 'bg-[#F7FAF8]' : 'bg-[#DDF5EA]'}`}>
            {n.title} · {n.category} · {n.priority} · {formatDateTime(n.createdAt)}
          </button>
        ))}
      </Card>
      <Dialog open={Boolean(selected)} title={selected?.title} onClose={() => setSelected(null)}>
        <p className="text-sm">{selected?.message}</p>
      </Dialog>
    </div>
  )
}

export function AlertsPage() {
  const medicines = useAppStore((s) => s.medicines)
  const [query, setQuery] = useState('')
  const alerts = medicines.filter((m) => !m.archived && (stockStatus(m) !== 'In Stock' || expiryStatus(m) !== 'Valid') && m.name.toLowerCase().includes(query.toLowerCase()))
  return (
    <div>
      <PageHeader eyebrow="Automation" title="Alert Management" description="Inventory and expiry alerts generated from live demo stock." />
      <Card className="p-4">
        <Input className="mb-4" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search alerts" />
        {alerts.length === 0 ? <EmptyState title="No inventory or expiry alerts" /> : alerts.map((m) => (
          <div key={m.id} className="flex justify-between border-b border-[#eef3f0] py-2 text-sm">
            <span>{m.name}</span>
            <Badge tone="warning">{stockStatus(m)} / {expiryStatus(m)}</Badge>
          </div>
        ))}
      </Card>
    </div>
  )
}

export function ExpensesPage() {
  const expenses = useAppStore((s) => s.expenses)
  const saveExpense = useAppStore((s) => s.saveExpense)
  const showToast = useAppStore((s) => s.showToast)
  const [title, setTitle] = useState('Clinic consumables')
  const [amount, setAmount] = useState(4500)
  const [category, setCategory] = useState('Clinic')
  const [query, setQuery] = useState('')
  return (
    <div>
      <PageHeader eyebrow="Finance" title="Expenses" />
      <Card className="mb-4 flex max-w-xl flex-col gap-3 p-5">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>{['Operations', 'Payroll', 'Utilities', 'Marketing', 'Clinic'].map((c) => <option key={c}>{c}</option>)}</Select>
        <Button onClick={() => { if (!title || Number(amount) <= 0) { showToast('Enter a valid expense.', 'error'); return } saveExpense({ title, category, amount: Number(amount), status: 'Paid' }); showToast('Expense added.') }}>Add expense</Button>
      </Card>
      <Card className="p-4">
        <Input className="mb-3" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search expenses" />
        {expenses.filter((e) => e.title.toLowerCase().includes(query.toLowerCase())).map((e) => <p key={e.id} className="py-2 text-sm">{e.title} · {e.category} · {formatCurrency(e.amount)} · {e.status}</p>)}
      </Card>
    </div>
  )
}

export function PaymentsPage() {
  const sales = useAppStore((s) => s.sales)
  const purchases = useAppStore((s) => s.purchases)
  const suppliers = useAppStore((s) => s.suppliers)
  const returns = useAppStore((s) => s.returns)
  const appointments = useAppStore((s) => s.appointments)
  return (
    <div>
      <PageHeader eyebrow="Finance" title="Payments" description="Customer receipts, supplier balances, refunds and simulated settlements." />
      <div className="mb-4 grid gap-4 md:grid-cols-3">
        <StatCard label="Customer payments" value={formatCurrency(sales.filter((s) => s.status !== 'Returned' && !(returns || []).some((r) => r.saleId === s.id)).reduce((s, x) => s + x.total, 0))} />
        <StatCard label="Clinic unpaid" value={appointments.filter((a) => a.paymentStatus !== 'Paid').length} />
        <StatCard label="Refunds" value={formatCurrency(returns.reduce((s, x) => s + x.amount, 0))} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4"><h2 className="mb-2 font-semibold">Customer payments</h2>{sales.slice(0, 8).map((s) => <p key={s.id} className="py-1 text-sm">{s.invoiceNo} · {s.status} · {formatCurrency(s.total)}</p>)}</Card>
        <Card className="p-4"><h2 className="mb-2 font-semibold">Supplier outstanding</h2>{suppliers.map((s) => <p key={s.id} className="py-1 text-sm">{s.name} · {formatCurrency(s.outstanding)}</p>)}</Card>
      </div>
      <Card className="mt-4 p-4"><h2 className="mb-2 font-semibold">Purchase payments</h2>{purchases.map((p) => <p key={p.id} className="py-1 text-sm">{p.poNumber} · {formatCurrency(p.total)}</p>)}</Card>
    </div>
  )
}

export function FinanceReportsPage() {
  const sales = useAppStore((s) => s.sales)
  const expenses = useAppStore((s) => s.expenses)
  const appointments = useAppStore((s) => s.appointments)
  const medicines = useAppStore((s) => s.medicines)
  const returns = useAppStore((s) => s.returns)
  const [range, setRange] = useState('Monthly')
  const today = todayISO()
  const inRange = (date) => {
    if (range === 'Daily') return date === today
    if (range === 'Weekly') return date >= addDays(today, -6)
    if (range === 'Monthly') return date.slice(0, 7) === today.slice(0, 7)
    return date.slice(0, 4) === today.slice(0, 4)
  }
  const returnedIds = new Set((returns || []).map((r) => r.saleId))
  const activeSales = sales.filter((s) => s.status !== 'Returned' && !returnedIds.has(s.id))
  const filteredSales = activeSales.filter((s) => inRange(s.date))
  const rangeIncome = filteredSales.reduce((s, x) => s + x.total, 0)
  const rangeCogs = filteredSales.reduce((sum, sale) => sum + saleCost(sale, medicines), 0)
  const rangeExpenses = expenses.filter((e) => inRange(e.date)).reduce((s, x) => s + x.amount, 0)
  const rangeClinic = appointments.filter((a) => a.paymentStatus === 'Paid' && inRange(a.date)).reduce((s, x) => s + x.price, 0)
  const rangeNet = rangeIncome + rangeClinic - rangeCogs - rangeExpenses
  return (
    <div>
      <PageHeader eyebrow="Finance" title="Financial Reports" actions={<Select className="w-40" value={range} onChange={(e) => setRange(e.target.value)}><option>Daily</option><option>Weekly</option><option>Monthly</option><option>Yearly</option></Select>} />
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label={`${range} pharmacy income`} value={formatCurrency(rangeIncome)} />
        <StatCard label="Clinic paid" value={formatCurrency(rangeClinic)} />
        <StatCard label="Expenses" value={formatCurrency(rangeExpenses)} />
        <StatCard label="Net" value={formatCurrency(rangeNet)} />
      </div>
      <Card className="mt-4 h-72 p-4">
        <ResponsiveContainer>
          <BarChart data={[{ name: 'Pharmacy', value: rangeIncome }, { name: 'Clinic', value: rangeClinic }, { name: 'COGS', value: rangeCogs }, { name: 'Expenses', value: rangeExpenses }]}>
            <CartesianGrid stroke="#e4eee8" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" fill="#087F5B" />
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card className="mt-4 p-4">
        <h2 className="mb-2 font-semibold">Daily closing snapshot</h2>
        <p className="text-sm">Today sales {formatCurrency(activeSales.filter((s) => s.date === today).reduce((s, x) => s + x.total, 0))}. Profit uses selling price minus purchase cost, then expenses.</p>
      </Card>
    </div>
  )
}

export function AnalyticsPage() {
  const sales = useAppStore((s) => s.sales)
  const appointments = useAppStore((s) => s.appointments)
  const medicines = useAppStore((s) => s.medicines)
  const practitioners = useAppStore((s) => s.practitioners)
  const treatments = useAppStore((s) => s.treatments)
  const [from, setFrom] = useState('')
  const salesRows = sales.filter((s) => s.status !== 'Returned' && (!from || s.date >= from))
  const practitionerData = practitioners.map((p) => ({ name: p.name.split(' ').slice(-1)[0], value: appointments.filter((a) => a.practitionerId === p.id).length }))
  const treatmentData = treatments.map((t) => ({ name: t.name.split(' ')[0], value: appointments.filter((a) => a.treatmentId === t.id).reduce((s, a) => s + a.price, 0) }))
  return (
    <div>
      <PageHeader eyebrow="Main" title="Analytics" description="Sales, appointments, inventory and practitioner performance from demo data." actions={<Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Sales in range" value={salesRows.length} />
        <StatCard label="Low stock" value={medicines.filter((m) => stockStatus(m) === 'Low Stock').length} />
        <StatCard label="Completed visits" value={appointments.filter((a) => a.status === 'Completed').length} />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card className="h-72 p-4">
          <h2 className="mb-3 font-semibold">Practitioner performance</h2>
          <ResponsiveContainer>
            <BarChart data={practitionerData}><CartesianGrid stroke="#e4eee8" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" fill="#087F5B" /></BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="h-72 p-4">
          <h2 className="mb-3 font-semibold">Treatment revenue</h2>
          <ResponsiveContainer>
            <LineChart data={treatmentData}><CartesianGrid stroke="#e4eee8" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Line dataKey="value" stroke="#D9A86C" /></LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}

export function ReportsPage() {
  const sales = useAppStore((s) => s.sales)
  const purchases = useAppStore((s) => s.purchases)
  const medicines = useAppStore((s) => s.medicines)
  const patients = useAppStore((s) => s.patients)
  const appointments = useAppStore((s) => s.appointments)
  const whatsapp = useAppStore((s) => s.whatsappMessages)
  const expenses = useAppStore((s) => s.expenses)
  const rules = useAppStore((s) => s.automationRules)
  const [tab, setTab] = useState('Sales')
  const [query, setQuery] = useState('')
  const tabs = ['Sales', 'Purchases', 'Inventory', 'Expiry', 'Patients', 'Appointments', 'Expenses', 'WhatsApp', 'Automation']
  const q = query.toLowerCase()
  const exportRows = {
    Sales: sales.map(({ items: _items, ...r }) => r),
    Purchases: purchases.map(({ items: _items, ...r }) => r),
    Inventory: medicines.map((m) => ({ name: m.name, sku: m.sku, quantity: m.quantity, expiryDate: m.expiryDate, status: stockStatus(m) })),
    Expiry: medicines.filter((m) => expiryStatus(m) !== 'Valid').map((m) => ({ name: m.name, expiryDate: m.expiryDate, status: expiryStatus(m), quantity: m.quantity })),
    Patients: patients.map((p) => ({ id: p.id, fullName: p.fullName, phone: p.phone, status: p.status })),
    Appointments: appointments.map((a) => ({ id: a.id, date: a.date, status: a.status, paymentStatus: a.paymentStatus })),
    Expenses: expenses.map((e) => ({ title: e.title, category: e.category, amount: e.amount, date: e.date })),
    WhatsApp: whatsapp.map((m) => ({ template: m.template, status: m.status, createdAt: m.createdAt })),
    Automation: rules.map((r) => ({ name: r.name, status: r.status, trigger: r.trigger })),
  }
  return (
    <div>
      <PageHeader eyebrow="Management" title="Reports" actions={<><Button variant="outline" onClick={() => downloadCSV(`report-${tab.toLowerCase()}.csv`, exportRows[tab] || [])}>Export CSV</Button><Button variant="outline" onClick={() => window.print()}>Print</Button></>} />
      <div className="mb-4 flex flex-wrap gap-2">{tabs.map((t) => <Button key={t} size="sm" variant={tab === t ? 'default' : 'outline'} onClick={() => setTab(t)}>{t}</Button>)}</div>
      <Input className="mb-4 max-w-md" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search current report" />
      <div className="mb-4 grid gap-4 md:grid-cols-3">
        <StatCard label="Sales" value={sales.length} />
        <StatCard label="Purchases" value={purchases.length} />
        <StatCard label="Inventory items" value={medicines.filter((m) => !m.archived).length} />
        <StatCard label="Patients" value={patients.length} />
        <StatCard label="Appointments" value={appointments.length} />
        <StatCard label="WhatsApp demo messages" value={whatsapp.length} />
      </div>
      <Card className="p-4 text-sm">
        {tab === 'Sales' && sales.filter((s) => `${s.invoiceNo} ${s.status}`.toLowerCase().includes(q)).map((s) => <p key={s.id} className="py-1">{s.invoiceNo} · {s.status} · {formatCurrency(s.total)}</p>)}
        {tab === 'Purchases' && purchases.filter((p) => `${p.poNumber} ${p.status}`.toLowerCase().includes(q)).map((p) => <p key={p.id} className="py-1">{p.poNumber} · {p.status} · {formatCurrency(p.total)}</p>)}
        {tab === 'Inventory' && medicines.filter((m) => !m.archived && `${m.name} ${m.sku}`.toLowerCase().includes(q)).map((m) => <p key={m.id} className="py-1">{m.name} · {m.quantity}</p>)}
        {tab === 'Expiry' && medicines.filter((m) => expiryStatus(m) !== 'Valid' && m.name.toLowerCase().includes(q)).map((m) => <p key={m.id} className="py-1">{m.name} · {expiryStatus(m)}</p>)}
        {tab === 'Patients' && patients.filter((p) => p.fullName.toLowerCase().includes(q)).map((p) => <p key={p.id} className="py-1">{p.fullName}</p>)}
        {tab === 'Appointments' && appointments.filter((a) => `${a.id} ${a.status} ${a.date}`.toLowerCase().includes(q)).map((a) => <p key={a.id} className="py-1">{a.id} · {a.status}</p>)}
        {tab === 'Expenses' && expenses.filter((e) => `${e.title} ${e.category}`.toLowerCase().includes(q)).map((e) => <p key={e.id} className="py-1">{e.title} · {formatCurrency(e.amount)}</p>)}
        {tab === 'WhatsApp' && whatsapp.filter((m) => `${m.template} ${m.status}`.toLowerCase().includes(q)).map((m) => <p key={m.id} className="py-1">{m.template} · {m.status}</p>)}
        {tab === 'Automation' && rules.filter((r) => `${r.name} ${r.status}`.toLowerCase().includes(q)).map((r) => <p key={r.id} className="py-1">{r.name} · {r.status}</p>)}
      </Card>
    </div>
  )
}

export function StaffPage() {
  const staff = useAppStore((s) => s.staff)
  const saveStaff = useAppStore((s) => s.saveStaff)
  const showToast = useAppStore((s) => s.showToast)
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  return (
    <div>
      <PageHeader eyebrow="Management" title="Staff" description="Directory, roles and activity for the demo clinic team." />
      <Card className="mb-4 flex max-w-xl gap-2 p-4">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Staff name" />
        <Button onClick={() => { if (!name) return; saveStaff({ name, role: 'Support', department: 'Operations', phone: '0300-0000000' }); showToast('Staff added.'); setName('') }}>Add</Button>
      </Card>
      <Input className="mb-4 max-w-md" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search staff" />
      {staff.filter((s) => s.name.toLowerCase().includes(query.toLowerCase())).map((s) => (
        <Card key={s.id} className="mb-2 flex items-center justify-between p-4 text-sm">
          <span>{s.name} · {s.role} · {s.department} · {s.status}</span>
          <Button size="sm" variant="outline" onClick={() => setEditing(s)}>Edit</Button>
        </Card>
      ))}
      <Dialog open={Boolean(editing)} title="Edit staff" onClose={() => setEditing(null)}>
        {editing && (
          <div className="space-y-3">
            <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <Input value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} />
            <Input value={editing.department} onChange={(e) => setEditing({ ...editing, department: e.target.value })} />
            <Button className="w-full" onClick={() => { saveStaff(editing); showToast('Staff updated.'); setEditing(null) }}>Save</Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}

export function RolesPage() {
  const currentRole = useAppStore((s) => s.currentRole)
  const setRole = useAppStore((s) => s.setRole)
  return (
    <div>
      <PageHeader eyebrow="Management" title="User Roles" description="Frontend demo role switching, not real security." />
      <div className="flex flex-wrap gap-2">
        {['Admin', 'Pharmacist', 'Practitioner', 'Receptionist'].map((role) => (
          <Button key={role} variant={currentRole === role ? 'default' : 'outline'} onClick={() => setRole(role)}>{role}</Button>
        ))}
      </div>
      <Card className="mt-4 p-5 text-sm">
        <p>Current demo role: {currentRole}</p>
        <p className="mt-2 text-[#75847C]">Sidebar items change to preview a role experience. This is not authentication or authorization.</p>
      </Card>
    </div>
  )
}

export function SettingsPage() {
  const settings = useAppStore((s) => s.settings)
  const prefs = useAppStore((s) => s.notificationPrefs) || {}
  const updateSettings = useAppStore((s) => s.updateSettings)
  const updateNotificationPrefs = useAppStore((s) => s.updateNotificationPrefs)
  const resetDemo = useAppStore((s) => s.resetDemo)
  const showToast = useAppStore((s) => s.showToast)
  const [form, setForm] = useState(settings)
  const [section, setSection] = useState('Profile')
  const sections = ['Profile', 'Hours', 'Appointments', 'Notifications', 'Finance', 'Receipt', 'Theme', 'Demo data']
  return (
    <div>
      <PageHeader eyebrow="Management" title="Settings" />
      <div className="mb-4 flex flex-wrap gap-2">{sections.map((s) => <Button key={s} size="sm" variant={section === s ? 'default' : 'outline'} onClick={() => setSection(s)}>{s}</Button>)}</div>
      <Card className="max-w-2xl space-y-3 p-5">
        {section === 'Profile' && ['pharmacyName', 'phone', 'email', 'address'].map((f) => (
          <Input key={f} value={form[f] || ''} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
        ))}
        {section === 'Hours' && <Input value={form.openingHours || ''} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} />}
        {section === 'Appointments' && <p className="text-sm text-[#75847C]">Default slots: 10:00, 11:00, 12:00, 15:00, 16:00. Break 13:00-14:00.</p>}
        {section === 'Notifications' && Object.keys(prefs).map((key) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={Boolean(prefs[key])} onChange={(e) => updateNotificationPrefs({ [key]: e.target.checked })} />
            {key} notifications
          </label>
        ))}
        {section === 'Finance' && (
          <>
            <Input value={form.currency || 'PKR'} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
            <Input type="number" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} />
          </>
        )}
        {section === 'Receipt' && <Input value={form.receiptFooter || ''} onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })} />}
        {section === 'Theme' && <Select value={form.theme || 'Light'} onChange={(e) => setForm({ ...form, theme: e.target.value })}><option>Light</option><option>Mint</option></Select>}
        {section === 'Demo data' && <Button variant="outline" onClick={resetDemo}>Reset demo data</Button>}
        <Button onClick={() => { updateSettings(form); showToast('Settings saved.') }}>Save settings</Button>
      </Card>
    </div>
  )
}
