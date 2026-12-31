import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/auth/useAuth'
import { useAppStore } from '@/store/useAppStore'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const clinicName = useAppStore((s) => s.settings.pharmacyName)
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
    <div className="flex min-h-screen items-center justify-center bg-[#F7FAF8] px-4 text-[#172B25]">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="font-display text-4xl">Aether</p>
          <p className="mt-1 text-sm text-[#75847C]">{clinicName}</p>
        </div>
        <Card className="p-5">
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
        </Card>
      </div>
    </div>
  )
}
