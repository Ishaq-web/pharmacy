import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, Menu, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react'
import { motion } from 'framer-motion'
import { NAV_GROUPS } from '@/lib/nav'
import { useAuth } from '@/auth/useAuth'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/input'
import { WEBSITE_ORIGIN } from '@/lib/links'

const ROLE_NAV = {
  Admin: null,
  Pharmacist: ['Dashboard', 'Medicines', 'Categories', 'Inventory', 'Stock Adjustments', 'Purchases', 'Suppliers', 'POS / Sales', 'Sales History', 'Returns', 'Prescriptions', 'Notification Center', 'Alert Management'],
  Practitioner: ['Dashboard', 'Patients', 'Appointments', 'Appointment Calendar', 'Treatments', 'Practitioners', 'Consultations', 'Treatment Records', 'Notification Center'],
  Receptionist: ['Dashboard', 'Patients', 'Appointments', 'Appointment Calendar', 'POS / Sales', 'Sales History', 'Notification Center', 'WhatsApp Notifications'],
}

export default function AdminLayout() {
  const collapsed = useAppStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useAppStore((s) => s.toggleSidebar)
  const currentRole = useAppStore((s) => s.currentRole)
  const setRole = useAppStore((s) => s.setRole)
  const notifications = useAppStore((s) => s.notifications)
  const resetDemo = useAppStore((s) => s.resetDemo)
  const toast = useAppStore((s) => s.toast)
  const clearToast = useAppStore((s) => s.clearToast)
  const { logout } = useAuth()
  const unread = notifications.filter((n) => !n.read).length
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }
  const [moduleQuery, setModuleQuery] = useState('')
  const visibleGroups = useMemo(() => {
    const allowed = ROLE_NAV[currentRole]
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => !allowed || allowed.includes(item.label)),
    })).filter((group) => group.items.length)
  }, [currentRole])
  const searchHits = NAV_GROUPS.flatMap((g) => g.items).filter((item) =>
    item.label.toLowerCase().includes(moduleQuery.toLowerCase()),
  )

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => clearToast(), 3200)
    return () => clearTimeout(timer)
  }, [toast, clearToast])

  return (
    <div className="min-h-screen bg-[#F7FAF8] text-[#172B25]">
      <div className="flex min-h-screen">
        <aside className={`sticky top-0 hidden h-screen flex-col border-r border-[#e4eee8] bg-white lg:flex ${collapsed ? 'w-20' : 'w-72'}`}>
          <div className="flex items-center justify-between px-4 py-5">
            {!collapsed && (
              <div>
                <p className="font-display text-2xl">Aether</p>
                <p className="text-xs text-[#75847C]">Clinic & Pharmacy</p>
              </div>
            )}
            <Button variant="ghost" size="icon" onClick={toggleSidebar} aria-label="Toggle sidebar">
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </Button>
          </div>
          <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-6">
            {visibleGroups.map((group) => (
              <div key={group.label}>
                {!collapsed && <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#75847C]">{group.label}</p>}
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end
                      className={({ isActive }) =>
                        `block rounded-xl px-3 py-2 text-sm transition ${isActive ? 'bg-[#087F5B] text-white' : 'text-[#3d524a] hover:bg-[#DDF5EA]'}`
                      }
                    >
                      {collapsed ? item.label.slice(0, 1) : item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-[#e4eee8] bg-white/90 px-4 py-3 backdrop-blur">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="lg:hidden" onClick={() => navigate('/app')} aria-label="Open dashboard">
                  <Menu size={16} />
                </Button>
                <div className="relative hidden sm:block">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#75847C]" />
                  <input
                    className="h-10 w-72 rounded-xl border border-[#d7e6de] bg-[#F7FAF8] pl-9 pr-3 text-sm outline-none"
                    placeholder="Search modules"
                    value={moduleQuery}
                    onChange={(e) => setModuleQuery(e.target.value)}
                  />
                  {moduleQuery && (
                    <div className="absolute left-0 right-0 top-11 z-30 rounded-xl border border-[#e4eee8] bg-white p-2 shadow-lg">
                      {searchHits.length === 0 && <p className="px-2 py-1 text-xs text-[#75847C]">No modules found</p>}
                      {searchHits.map((item) => (
                        <button
                          key={item.to}
                          type="button"
                          className="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[#DDF5EA]"
                          onClick={() => {
                            navigate(item.to)
                            setModuleQuery('')
                          }}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#DDF5EA] px-3 py-1 text-xs text-[#087F5B]">Demo data</span>
                <Select value={currentRole} onChange={(e) => setRole(e.target.value)} className="w-40">
                  <option>Admin</option>
                  <option>Pharmacist</option>
                  <option>Practitioner</option>
                  <option>Receptionist</option>
                </Select>
                <Button variant="outline" onClick={() => navigate('/app/notifications')}>
                  <Bell size={16} />
                  {unread}
                </Button>
                <Button variant="secondary" onClick={resetDemo}>Reset demo</Button>
<<<<<<< HEAD:admin/src/components/layout/AdminLayout.jsx
                <Button variant="outline" onClick={() => { window.location.href = WEBSITE_ORIGIN }}>Website</Button>
=======
                <Button variant="outline" onClick={() => navigate('/')}>Website</Button>
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe:src/components/layout/AdminLayout.jsx
                <Button variant="outline" onClick={handleLogout}>Logout</Button>
              </div>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto lg:hidden">
              {visibleGroups.flatMap((g) => g.items).map((item) => (
                <NavLink key={item.to} to={item.to} end className="whitespace-nowrap rounded-full bg-[#F7FAF8] px-3 py-1 text-xs">
                  {item.label}
                </NavLink>
              ))}
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>
      {toast && (
        <button
          type="button"
          onClick={clearToast}
          className={`fixed bottom-5 right-5 z-50 rounded-2xl px-4 py-3 text-sm text-white shadow-xl ${toast.tone === 'error' ? 'bg-[#DC4444]' : 'bg-[#087F5B]'}`}
        >
          {toast.message}
        </button>
      )}
    </div>
  )
}
