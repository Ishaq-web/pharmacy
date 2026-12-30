import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AlertTriangle, CalendarDays, Pill, Wallet } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader'
import StatCard from '@/components/shared/StatCard'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/store/useAppStore'
import { expiryStatus, formatCurrency, saleCost, stockStatus, todayISO } from '@/lib/utils'

const PIE_COLORS = ['#087F5B', '#D9A86C', '#DC4444', '#75847C']

export default function DashboardPage() {
  const navigate = useNavigate()
  const sales = useAppStore((s) => s.sales)
  const medicines = useAppStore((s) => s.medicines)
  const patients = useAppStore((s) => s.patients)
  const appointments = useAppStore((s) => s.appointments)
  const prescriptions = useAppStore((s) => s.prescriptions)
  const expenses = useAppStore((s) => s.expenses)
  const returns = useAppStore((s) => s.returns)
  const today = todayISO()

  const stats = useMemo(() => {
    const returnedIds = new Set((returns || []).map((r) => r.saleId))
    const activeSales = sales.filter((s) => s.status !== 'Returned' && !returnedIds.has(s.id))
    const revenue = activeSales.reduce((s, x) => s + x.total, 0)
    const todaySales = activeSales.filter((s) => s.date === today).reduce((s, x) => s + x.total, 0)
    const monthSales = activeSales.filter((s) => s.date.slice(0, 7) === today.slice(0, 7)).reduce((s, x) => s + x.total, 0)
    const cogs = activeSales.reduce((sum, sale) => sum + saleCost(sale, medicines), 0)
    const expenseTotal = expenses.reduce((s, x) => s + x.amount, 0)
    const clinicPaid = appointments.filter((a) => a.paymentStatus === 'Paid').reduce((s, x) => s + x.price, 0)
    return {
      revenue: revenue + clinicPaid,
      todaySales,
      monthSales,
      profit: revenue + clinicPaid - cogs - expenseTotal,
      medicines: medicines.filter((m) => !m.archived).length,
      lowStock: medicines.filter((m) => stockStatus(m) === 'Low Stock').length,
      expiring: medicines.filter((m) => expiryStatus(m) === 'Expiring Soon').length,
      patients: patients.length,
      todayAppointments: appointments.filter((a) => a.date === today).length,
      upcoming: appointments.filter((a) => a.date > today && a.status !== 'Cancelled').length,
      completed: appointments.filter((a) => a.status === 'Completed').length,
      pendingRx: prescriptions.filter((p) => p.status === 'Pending').length,
    }
  }, [sales, medicines, patients, appointments, prescriptions, expenses, returns, today])

  const revenueByDay = useMemo(() => {
    const map = {}
    const returnedIds = new Set((returns || []).map((r) => r.saleId))
    sales.filter((sale) => sale.status !== 'Returned' && !returnedIds.has(sale.id)).forEach((sale) => {
      map[sale.date] = (map[sale.date] || 0) + sale.total
    })
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([date, total]) => ({ date: date.slice(5), total }))
  }, [sales, returns])

  const inventoryChart = [
    { name: 'In stock', value: medicines.filter((m) => stockStatus(m) === 'In Stock').length },
    { name: 'Low', value: stats.lowStock },
    { name: 'Out', value: medicines.filter((m) => stockStatus(m) === 'Out of Stock').length },
    { name: 'Expiring', value: stats.expiring },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader
        eyebrow="Overview"
        title="Clinic command center"
        description="Live demo figures generated from pharmacy, clinic and finance activity."
        actions={
          <>
            <Button onClick={() => navigate('/app/pos')}>Open POS</Button>
            <Button variant="outline" onClick={() => navigate('/app/appointments')}>Book appointment</Button>
            <Button variant="secondary" onClick={() => navigate('/app/medicines?new=1')}>Add medicine</Button>
            <Button variant="outline" onClick={() => navigate('/app/patients')}>New patient</Button>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Revenue" value={formatCurrency(stats.revenue)} icon={Wallet} hint="Pharmacy + paid clinic" />
        <StatCard label="Today's Sales" value={formatCurrency(stats.todaySales)} icon={Wallet} />
        <StatCard label="Monthly Revenue" value={formatCurrency(stats.monthSales)} icon={Wallet} />
        <StatCard label="Net Profit" value={formatCurrency(stats.profit)} icon={Wallet} />
        <StatCard label="Total Medicines" value={stats.medicines} icon={Pill} />
        <StatCard label="Low Stock" value={stats.lowStock} icon={AlertTriangle} />
        <StatCard label="Expiring Medicines" value={stats.expiring} icon={AlertTriangle} />
        <StatCard label="Total Patients" value={stats.patients} icon={CalendarDays} />
        <StatCard label="Today's Appointments" value={stats.todayAppointments} icon={CalendarDays} />
        <StatCard label="Upcoming Appointments" value={stats.upcoming} icon={CalendarDays} />
        <StatCard label="Completed Appointments" value={stats.completed} icon={CalendarDays} />
        <StatCard label="Pending Prescriptions" value={stats.pendingRx} icon={Pill} />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <h2 className="mb-4 font-semibold">Revenue trend</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={revenueByDay}>
                <CartesianGrid stroke="#e4eee8" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area dataKey="total" stroke="#087F5B" fill="#DDF5EA" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Inventory mix</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={inventoryChart} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                  {inventoryChart.map((entry, i) => <Cell key={entry.name} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Appointment statistics</h2>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={[{ name: 'Today', value: stats.todayAppointments }, { name: 'Upcoming', value: stats.upcoming }, { name: 'Completed', value: stats.completed }]}>
                <CartesianGrid stroke="#e4eee8" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#087F5B" radius={8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Sales analytics</h2>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={sales.filter((s) => s.status !== 'Returned').slice(0, 8).map((s) => ({ name: s.invoiceNo.slice(-3), total: s.total }))}>
                <CartesianGrid stroke="#e4eee8" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#D9A86C" radius={8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Recent transactions</h2>
          {sales.filter((sale) => sale.status !== 'Returned').slice(0, 5).map((sale) => (
            <div key={sale.id} className="flex justify-between border-b border-[#eef3f0] py-2 text-sm">
              <span>{sale.invoiceNo}</span>
              <span>{formatCurrency(sale.total)}</span>
            </div>
          ))}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Upcoming appointments</h2>
          {appointments.filter((a) => a.date >= today && a.status !== 'Cancelled').slice(0, 5).map((apt) => (
            <div key={apt.id} className="border-b border-[#eef3f0] py-2 text-sm">
              {patients.find((p) => p.id === apt.patientId)?.fullName} · {apt.date} · {apt.startTime}
            </div>
          ))}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Recent patients</h2>
          {patients.slice(0, 5).map((p) => (
            <button key={p.id} type="button" className="flex w-full justify-between border-b border-[#eef3f0] py-2 text-left text-sm" onClick={() => navigate(`/app/patients/${p.id}`)}>
              <span>{p.fullName}</span>
              <span className="text-[#75847C]">{p.phone}</span>
            </button>
          ))}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Low-stock alerts</h2>
          {medicines.filter((m) => stockStatus(m) !== 'In Stock' && !m.archived).slice(0, 5).map((m) => (
            <div key={m.id} className="flex justify-between border-b border-[#eef3f0] py-2 text-sm">
              <span>{m.name}</span>
              <span>{m.quantity} left</span>
            </div>
          ))}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Expiry alerts</h2>
          {medicines.filter((m) => expiryStatus(m) !== 'Valid' && !m.archived).slice(0, 5).map((m) => (
            <div key={m.id} className="flex justify-between border-b border-[#eef3f0] py-2 text-sm">
              <span>{m.name}</span>
              <span>{expiryStatus(m)}</span>
            </div>
          ))}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Quick actions</h2>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => navigate('/app/purchases')}>Receive stock</Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/app/prescriptions')}>Review Rx</Button>
            <Button size="sm" variant="outline" onClick={() => navigate('/app/whatsapp')}>WhatsApp demo</Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('/app/automation')}>Run automation</Button>
          </div>
        </Card>
      </div>
    </motion.div>
  )
}
