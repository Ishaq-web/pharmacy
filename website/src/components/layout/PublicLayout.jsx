import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { CLINIC, whatsappLink } from '@/lib/clinic'
import { ADMIN_LOGIN_URL } from '@/lib/links'
import { useAppStore } from '@/store/useAppStore'

const NAV = [
  { id: 'about', label: 'About' },
  { id: 'treatments', label: 'Treatments' },
  { id: 'contact', label: 'Contact' },
]

export function GoldButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex h-11 items-center justify-center rounded-[2px] bg-[#7c6344] px-5 text-[13px] font-medium tracking-[0.04em] text-white transition hover:bg-[#6a5338] ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function GoldLink({ to, children, className = '' }) {
  return (
    <Link
      to={to}
      className={`inline-flex h-11 items-center justify-center rounded-[2px] bg-[#7c6344] px-5 text-[13px] font-medium tracking-[0.04em] text-white transition hover:bg-[#6a5338] ${className}`}
    >
      {children}
    </Link>
  )
}

function ToastHost() {
  const toast = useAppStore((s) => s.toast)
  const clearToast = useAppStore((s) => s.clearToast)

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => clearToast(), 3200)
    return () => clearTimeout(timer)
  }, [toast, clearToast])

  if (!toast) return null
  return (
    <div className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-[3px] px-4 py-2 text-[12px] text-white shadow-lg ${toast.tone === 'error' ? 'bg-[#8a3d32]' : 'bg-[#2d2824]'}`}>
      {toast.message}
    </div>
  )
}

function scrollToSection(id) {
  const target = document.getElementById(id)
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function PublicLayout({ children }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setOpen(false)
    const sectionId = location.hash.replace('#', '')
    if (location.pathname === '/' && sectionId) {
      const timer = window.setTimeout(() => scrollToSection(sectionId), 60)
      return () => window.clearTimeout(timer)
    }
    if (!location.hash) window.scrollTo(0, 0)
    return undefined
  }, [location.pathname, location.hash])

  function goToSection(id) {
    setOpen(false)
    if (location.pathname === '/') {
      scrollToSection(id)
      window.history.replaceState(null, '', `/#${id}`)
      return
    }
    navigate(`/#${id}`)
  }

  function goHome() {
    setOpen(false)
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      window.history.replaceState(null, '', '/')
      return
    }
    navigate('/')
  }

  return (
    <div className="site-shell">
      <div className="site-frame">
        <header className="sticky-nav">
          <div className="mx-auto flex h-[68px] w-full max-w-[1280px] items-center justify-between gap-3 px-4 md:h-[76px] md:px-10">
            <button type="button" onClick={goHome} className="leading-none text-left">
              <p className="font-display text-[24px] leading-none text-[#2a2521] md:text-[28px]">Auréa Clinic</p>
              <p className="mt-[3px] text-[11px] tracking-[0.04em] text-[#7a7268]">Luxury Beauty Solutions</p>
            </button>
            <nav className="hidden items-center gap-8 text-[14px] text-[#3a342e] md:flex">
              {NAV.map((item) => (
                <button key={item.id} type="button" onClick={() => goToSection(item.id)} className="hover:text-[#7c6344]">
                  {item.label}
                </button>
              ))}
              <GoldLink to="/booking" className="h-10 px-5 text-[13px]">Book Now</GoldLink>
            </nav>
            <button
              type="button"
              className="text-[#2d2824] md:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
          {open && (
            <div className="border-t border-[#cbbfae] px-5 py-3 md:hidden">
              <div className="flex flex-col gap-3 text-[13px] text-[#3d3833]">
                {NAV.map((item) => (
                  <button key={item.id} type="button" className="text-left" onClick={() => goToSection(item.id)}>{item.label}</button>
                ))}
                <Link to="/store" onClick={() => setOpen(false)}>Pharmacy</Link>
                <Link to="/categories" onClick={() => setOpen(false)}>Categories</Link>
                <Link to="/booking" onClick={() => setOpen(false)}>Book Now</Link>
                <Link to="/patient-login" onClick={() => setOpen(false)}>Patient login</Link>
                <a href={ADMIN_LOGIN_URL}>Staff login</a>
                <a href={whatsappLink('Hello Auréa Clinic, I would like to ask about a treatment.')} target="_blank" rel="noreferrer">WhatsApp</a>
              </div>
            </div>
          )}
        </header>
        {children}
        <footer className="bg-[#151519] px-6 py-12 text-center text-[#d8d0c2]">
          <p className="font-display text-[36px] text-white">{CLINIC.name}</p>
          <p className="mt-1 text-[12px] tracking-[0.14em] text-[#b7ad9f]">{CLINIC.tagline}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[14px]">
            <button type="button" onClick={() => goToSection('about')}>About</button>
            <button type="button" onClick={() => goToSection('treatments')}>Treatments</button>
            <Link to="/booking">Book Now</Link>
            <button type="button" onClick={() => goToSection('contact')}>Contact</button>
            <Link to="/store">Pharmacy</Link>
            <Link to="/categories">Categories</Link>
            <Link to="/patient-login">Patient login</Link>
            <a href={ADMIN_LOGIN_URL}>Staff login</a>
            <a href={whatsappLink('Hello Auréa Clinic, I would like to ask about a treatment.')} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
          <p className="mt-5 text-[13px] text-[#9a9186]">{CLINIC.address}</p>
          <p className="text-[13px] text-[#9a9186]">{CLINIC.phone} · {CLINIC.email}</p>
          <p className="mt-3 text-[12px] text-[#7d756c]">Demo website. WhatsApp opens click-to-chat only. No automatic messages are sent.</p>
        </footer>
      </div>
      <ToastHost />
    </div>
  )
}
