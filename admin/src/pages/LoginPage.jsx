import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/auth/useAuth'
import { useAppStore } from '@/store/useAppStore'
import { WEBSITE_ORIGIN } from '@/lib/links'

export function PublicLayout({ children }) {
  const settings = useAppStore((s) => s.settings)
  const { isAuthenticated } = useAuth()
  return (
    <div className="min-h-screen bg-[#F7FAF8] text-[#172B25]">
      <header className="sticky top-0 z-20 border-b border-[#e4eee8] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <a href={WEBSITE_ORIGIN} className="font-display text-3xl">Aether</a>
          <nav className="hidden gap-4 text-sm lg:flex">
            <a href={`${WEBSITE_ORIGIN}/about`}>About</a>
            <a href={`${WEBSITE_ORIGIN}/store`}>Pharmacy</a>
            <a href={`${WEBSITE_ORIGIN}/categories`}>Categories</a>
            <a href={`${WEBSITE_ORIGIN}/services`}>Services</a>
            <a href={`${WEBSITE_ORIGIN}/booking`}>Book</a>
            <a href={`${WEBSITE_ORIGIN}/contact`}>Contact</a>
          </nav>
          <div className="flex gap-2">
            <Link to={isAuthenticated ? '/app' : '/login'}><Button variant="outline" size="sm">Login</Button></Link>
            <Link to={isAuthenticated ? '/app' : '/login'}><Button size="sm">Staff demo</Button></Link>
          </div>
        </div>
        <nav className="flex gap-3 overflow-x-auto px-4 pb-3 text-sm lg:hidden">
          <a href={`${WEBSITE_ORIGIN}/about`}>About</a>
          <a href={`${WEBSITE_ORIGIN}/store`}>Pharmacy</a>
          <a href={`${WEBSITE_ORIGIN}/categories`}>Categories</a>
          <a href={`${WEBSITE_ORIGIN}/services`}>Services</a>
          <a href={`${WEBSITE_ORIGIN}/booking`}>Book</a>
          <a href={`${WEBSITE_ORIGIN}/contact`}>Contact</a>
        </nav>
      </header>
      {children}
      <footer className="mt-16 border-t border-[#e4eee8] bg-white px-4 py-8 text-sm text-[#75847C]">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          <div>
            <p className="font-medium text-[#172B25]">{settings.pharmacyName}</p>
            <p>{settings.address}</p>
          </div>
          <div>
            <p>Opening hours</p>
            <p>{settings.openingHours}</p>
          </div>
          <div>
            <p>{settings.phone}</p>
            <p>{settings.email}</p>
            <p className="mt-2 text-xs">Demo website. No real payments or medical clearance.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return
    setError('')
    if (!email.trim() || !password) {
      setError('Enter both email and password.')
      return
    }
    setLoading(true)
    try {
      const result = await login(email, password)
      if (!result.ok) {
        setError(result.error)
        return
      }
      navigate('/app', { replace: true })
    } finally {
      setLoading(false)
    }
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-4xl">Staff login</h1>
        <p className="mt-2 text-sm text-[#75847C]">Sign in to open the pharmacy dashboard.</p>
        <Card className="mt-6 p-5">
          <form
            className="space-y-3"
            onSubmit={handleSubmit}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || loading) return
              event.preventDefault()
              event.currentTarget.requestSubmit()
            }}
          >
            <Input
              type="email"
              autoComplete="username"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            {error && <p className="text-sm text-[#DC4444]">{error}</p>}
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? 'Logging in…' : 'Login'}
            </Button>
          </form>
          <a href={`${WEBSITE_ORIGIN}/patient-login`} className="mt-3 inline-block text-sm text-[#087F5B]">Patient login</a>
        </Card>
      </div>
    </PublicLayout>
  )
}
