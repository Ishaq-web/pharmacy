import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { GuestRoute, ProtectedRoute } from '@/components/auth/ProtectedRoute'
import AdminLayout from '@/components/layout/AdminLayout'
import DashboardPage from '@/pages/admin/DashboardPage'
import MedicinesPage from '@/pages/admin/MedicinesPage'
import POSPage from '@/pages/admin/POSPage'
import { LoginPage } from '@/pages/LoginPage'
import {
  AppointmentsPage,
  CalendarPage,
  CategoriesPage,
  ConsultationsPage,
  InventoryPage,
  PatientProfilePage,
  PatientsPage,
  PractitionersPage,
  PrescriptionsPage,
  PurchasesPage,
  ReturnsPage,
  SalesHistoryPage,
  StockAdjustmentsPage,
  SuppliersPage,
  TreatmentRecordsPage,
  TreatmentsPage,
} from '@/pages/admin/ModulePages'
import {
  AlertsPage,
  AnalyticsPage,
  AutomationPage,
  ExpensesPage,
  FinanceReportsPage,
  NotificationsPage,
  PaymentsPage,
  ReportsPage,
  RolesPage,
  SettingsPage,
  StaffPage,
  WhatsAppPage,
} from '@/pages/admin/OpsPages'
<<<<<<< HEAD:admin/src/App.jsx
=======
import {
  AboutPage,
  BookingPage,
  CategoriesPublicPage,
  ContactPage,
  HomePage,
  LoginPage,
  MicroneedlingPage,
  PatientDashboardPage,
  PatientLoginPage,
  ProductDetailsPage,
  RegisterPage,
  ServicesPage,
  StorePage,
} from '@/pages/public/PublicPages'
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe:src/App.jsx

export default function App() {
  const hydrated = useAppStore((s) => s.hydrated)
  const setHydrated = useAppStore((s) => s.setHydrated)

  useEffect(() => {
    const finish = () => setHydrated(true)
    const unsub = useAppStore.persist.onFinishHydration(finish)
    if (useAppStore.persist.hasHydrated()) finish()
    return unsub
  }, [setHydrated])

  if (!hydrated) {
    return <div className="flex min-h-screen items-center justify-center bg-[#F7FAF8] text-sm text-[#75847C]">Loading saved clinic data…</div>
  }

  return (
    <Routes>
<<<<<<< HEAD:admin/src/App.jsx
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
=======
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/store" element={<StorePage />} />
      <Route path="/store/:id" element={<ProductDetailsPage />} />
      <Route path="/categories" element={<CategoriesPublicPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/microneedling" element={<MicroneedlingPage />} />
      <Route path="/booking" element={<BookingPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/patient-login" element={<PatientLoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/patient" element={<PatientDashboardPage />} />
>>>>>>> b37a489fb99af720043d8cdb5ff73ee142f2bdbe:src/App.jsx
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="medicines" element={<MedicinesPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="stock-adjustments" element={<StockAdjustmentsPage />} />
        <Route path="purchases" element={<PurchasesPage />} />
        <Route path="suppliers" element={<SuppliersPage />} />
        <Route path="pos" element={<POSPage />} />
        <Route path="sales-history" element={<SalesHistoryPage />} />
        <Route path="returns" element={<ReturnsPage />} />
        <Route path="prescriptions" element={<PrescriptionsPage />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="patients/:id" element={<PatientProfilePage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="treatments" element={<TreatmentsPage />} />
        <Route path="practitioners" element={<PractitionersPage />} />
        <Route path="consultations" element={<ConsultationsPage />} />
        <Route path="treatment-records" element={<TreatmentRecordsPage />} />
        <Route path="automation" element={<AutomationPage />} />
        <Route path="whatsapp" element={<WhatsAppPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="financial-reports" element={<FinanceReportsPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="roles" element={<RolesPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  )
}
