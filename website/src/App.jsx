import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { ADMIN_LOGIN_URL } from '@/lib/links'
import {
  AboutPage,
  BookingPage,
  CategoriesPublicPage,
  ContactPage,
  HomePage,
  MicroneedlingPage,
  PatientDashboardPage,
  PatientLoginPage,
  ProductDetailsPage,
  RegisterPage,
  ServicesPage,
  SignatureTreatmentPage,
  StorePage,
} from '@/pages/public/PublicPages'

function StaffLoginRedirect() {
  useEffect(() => {
    window.location.replace(ADMIN_LOGIN_URL)
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#D0C8BB] text-sm text-[#7a7268]">
      Opening staff login…
    </div>
  )
}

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
    return <div className="flex min-h-screen items-center justify-center bg-[#D0C8BB] text-sm text-[#7a7268]">Loading saved clinic data…</div>
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/store" element={<StorePage />} />
      <Route path="/store/:id" element={<ProductDetailsPage />} />
      <Route path="/categories" element={<CategoriesPublicPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/treatments/:slug" element={<SignatureTreatmentPage />} />
      <Route path="/microneedling" element={<MicroneedlingPage />} />
      <Route path="/booking" element={<BookingPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/login" element={<StaffLoginRedirect />} />
      <Route path="/patient-login" element={<PatientLoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/patient" element={<PatientDashboardPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
