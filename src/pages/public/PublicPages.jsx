import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useAuth } from '@/auth/useAuth'
import { useAppStore } from '@/store/useAppStore'
import { formatCurrency, todayISO } from '@/lib/utils'

const SLOTS = ['10:00', '11:00', '12:00', '15:00', '16:00']

export function PublicLayout({ children }) {
  const settings = useAppStore((s) => s.settings)
  const { isAuthenticated } = useAuth()
  return (
    <div className="min-h-screen bg-[#F7FAF8] text-[#172B25]">
      <header className="sticky top-0 z-20 border-b border-[#e4eee8] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="font-display text-3xl">Aether</Link>
          <nav className="hidden gap-4 text-sm lg:flex">
            <Link to="/about">About</Link>
            <Link to="/store">Pharmacy</Link>
            <Link to="/categories">Categories</Link>
            <Link to="/services">Services</Link>
            <Link to="/booking">Book</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <div className="flex gap-2">
            <Link to={isAuthenticated ? '/app' : '/login'}><Button variant="outline" size="sm">Login</Button></Link>
            <Link to={isAuthenticated ? '/app' : '/login'}><Button size="sm">Staff demo</Button></Link>
          </div>
        </div>
        <nav className="flex gap-3 overflow-x-auto px-4 pb-3 text-sm lg:hidden">
          <Link to="/about">About</Link>
          <Link to="/store">Pharmacy</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/services">Services</Link>
          <Link to="/booking">Book</Link>
          <Link to="/contact">Contact</Link>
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

export function HomePage() {
  const medicines = useAppStore((s) => s.medicines).slice(0, 4)
  const treatments = useAppStore((s) => s.treatments)
  const settings = useAppStore((s) => s.settings)
  return (
    <PublicLayout>
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#087F5B]">Pharmacy & aesthetic clinic</p>
          <h1 className="mt-3 font-display text-5xl leading-tight sm:text-6xl">Care that feels calm, precise and personal.</h1>
          <p className="mt-4 max-w-xl text-[#75847C]">A premium demo experience for medicines, skin treatments and appointment booking.</p>
          <div className="mt-6 flex gap-3">
            <Link to="/booking"><Button>Book microneedling</Button></Link>
            <Link to="/store"><Button variant="outline">Visit pharmacy</Button></Link>
          </div>
        </motion.div>
        <img className="h-[420px] w-full rounded-[2rem] object-cover" src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=70" alt="Clinic interior" />
      </section>
      <section className="mx-auto max-w-6xl px-4">
        <h2 className="font-display text-4xl">Healthcare services</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {['Prescription dispensing', 'Aesthetic treatments', 'Skin consultations'].map((item) => (
            <Card key={item} className="p-5"><h3 className="font-medium">{item}</h3><p className="mt-2 text-sm text-[#75847C]">Coordinated pharmacy and clinic care in one calm setting.</p></Card>
          ))}
        </div>
      </section>
      <section className="mx-auto mt-16 max-w-6xl px-4">
        <h2 className="font-display text-4xl">Featured medicines</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {medicines.map((m) => (
            <Link key={m.id} to={`/store/${m.id}`}><Card className="p-4"><p className="font-medium">{m.name}</p><p className="text-sm text-[#087F5B]">{formatCurrency(m.sellingPrice)}</p></Card></Link>
          ))}
        </div>
      </section>
      <section className="mx-auto mt-16 max-w-6xl px-4">
        <h2 className="font-display text-4xl">Treatment showcase</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {treatments.slice(0, 3).map((t) => (
            <Card key={t.id} className="overflow-hidden">
              <img src={t.image} alt={t.name} className="h-44 w-full object-cover" />
              <div className="p-4"><h3 className="font-medium">{t.name}</h3><p className="text-sm text-[#75847C]">{t.description}</p></div>
            </Card>
          ))}
        </div>
        <Link to="/microneedling"><Button className="mt-6">Explore microneedling</Button></Link>
      </section>
      <section className="mx-auto mt-16 max-w-6xl px-4">
        <h2 className="font-display text-4xl">Why choose us</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {['Licensed pharmacists on duty', 'Consultant-led aesthetic care', 'Clear aftercare and follow-up'].map((item) => (
            <Card key={item} className="p-5 text-sm">{item}</Card>
          ))}
        </div>
      </section>
      <section className="mx-auto mt-16 max-w-6xl px-4">
        <h2 className="font-display text-4xl">Testimonials</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ['Ayesha Rahman', 'The microneedling consult felt thorough and unhurried.'],
            ['Hassan Malik', 'Pharmacy staff explained my prescription clearly.'],
            ['Fatima Noor', 'Booking online was simple and the clinic felt calm.'],
          ].map(([name, quote]) => (
            <Card key={name} className="p-5"><p className="text-sm text-[#75847C]">“{quote}”</p><p className="mt-3 font-medium">{name}</p></Card>
          ))}
        </div>
      </section>
      <section className="mx-auto mt-16 max-w-6xl px-4">
        <Card className="grid gap-4 p-6 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl">Opening hours</h2>
            <p className="mt-2 text-[#75847C]">{settings.openingHours}</p>
          </div>
          <div>
            <h2 className="font-display text-3xl">Visit us</h2>
            <p className="mt-2 text-[#75847C]">{settings.address}</p>
            <p className="text-[#75847C]">{settings.phone}</p>
          </div>
        </Card>
      </section>
    </PublicLayout>
  )
}

export function AboutPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-5xl">About Aether</h1>
        <p className="mt-4 text-[#75847C]">Aether is a demo pharmacy and aesthetic clinic in Gulberg, Lahore. The public site and staff dashboard share the same frontend demo data.</p>
        <img className="mt-8 h-72 w-full rounded-[2rem] object-cover" src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1400&q=70" alt="Clinic corridor" />
      </div>
    </PublicLayout>
  )
}

export function StorePage() {
  const medicines = useAppStore((s) => s.medicines).filter((m) => !m.archived)
  const categories = useAppStore((s) => s.categories)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const rows = medicines.filter((m) => m.name.toLowerCase().includes(query.toLowerCase()) && (category === 'All' || m.category === category))
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="font-display text-5xl">Pharmacy store</h1>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search medicines" />
          <Select value={category} onChange={(e) => setCategory(e.target.value)}><option>All</option>{categories.map((c) => <option key={c.id}>{c.name}</option>)}</Select>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {rows.map((m) => <Link key={m.id} to={`/store/${m.id}`}><Card className="p-4"><p className="font-medium">{m.name}</p><p className="text-sm text-[#75847C]">{m.category}</p><p className="mt-2 text-[#087F5B]">{formatCurrency(m.sellingPrice)}</p></Card></Link>)}
        </div>
      </div>
    </PublicLayout>
  )
}

export function CategoriesPublicPage() {
  const categories = useAppStore((s) => s.categories)
  return <PublicLayout><div className="mx-auto max-w-6xl px-4 py-12"><h1 className="font-display text-5xl">Categories</h1><div className="mt-6 grid gap-3 md:grid-cols-3">{categories.map((c) => <Link key={c.id} to="/store"><Card className="p-4"><p className="font-medium">{c.name}</p><p className="text-sm text-[#75847C]">{c.description}</p></Card></Link>)}</div></div></PublicLayout>
}

export function ProductDetailsPage() {
  const { id } = useParams()
  const medicines = useAppStore((s) => s.medicines)
  const medicine = medicines.find((m) => m.id === id)
  if (!medicine) return <PublicLayout><div className="p-12">Product not found.</div></PublicLayout>
  return (
    <PublicLayout>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2">
        <img src={medicine.image} alt={medicine.name} className="h-80 w-full rounded-3xl object-cover" />
        <div>
          <h1 className="font-display text-5xl">{medicine.name}</h1>
          <p className="mt-2 text-[#75847C]">{medicine.genericName} · {medicine.strength}</p>
          <p className="mt-4 text-2xl text-[#087F5B]">{formatCurrency(medicine.sellingPrice)}</p>
          <p className="mt-4 text-sm">{medicine.prescriptionRequired ? 'Prescription required.' : 'Available without prescription in this demo.'}</p>
          <p className="mt-2 text-sm text-[#75847C]">{medicine.quantity} in demo stock. Purchases are completed by staff in POS.</p>
        </div>
      </div>
    </PublicLayout>
  )
}

export function ServicesPage() {
  const treatments = useAppStore((s) => s.treatments)
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="font-display text-5xl">Aesthetic services</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {treatments.map((t) => (
            <Card key={t.id} className="overflow-hidden">
              <img src={t.image} alt={t.name} className="h-48 w-full object-cover" />
              <div className="p-5"><h2 className="font-display text-3xl">{t.name}</h2><p className="mt-2 text-sm text-[#75847C]">{t.description}</p><p className="mt-3">{t.duration} min · {formatCurrency(t.price)}</p><Link to="/booking"><Button className="mt-4" size="sm">Book</Button></Link></div>
            </Card>
          ))}
        </div>
      </div>
    </PublicLayout>
  )
}

export function MicroneedlingPage() {
  const treatments = useAppStore((s) => s.treatments)
  const treatment = treatments.find((t) => t.name === 'Microneedling')
  if (!treatment) return <PublicLayout><div className="p-12">Treatment not found.</div></PublicLayout>
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12">
        <img src={treatment.image} alt="" className="h-80 w-full rounded-[2rem] object-cover" />
        <h1 className="mt-6 font-display text-5xl">Microneedling</h1>
        <p className="mt-3 text-[#75847C]">{treatment.description}</p>
        <p className="mt-3 text-sm">Preparation: {treatment.prep}</p>
        <p className="text-sm">Aftercare: {treatment.aftercare}</p>
        <Link to="/booking"><Button className="mt-6">Book this treatment</Button></Link>
      </div>
    </PublicLayout>
  )
}

export function BookingPage() {
  const treatments = useAppStore((s) => s.treatments)
  const practitioners = useAppStore((s) => s.practitioners)
  const appointments = useAppStore((s) => s.appointments)
  const blockedDates = useAppStore((s) => s.blockedDates)
  const saveAppointment = useAppStore((s) => s.saveAppointment)
  const savePatient = useAppStore((s) => s.savePatient)
  const saveConsultation = useAppStore((s) => s.saveConsultation)
  const showToast = useAppStore((s) => s.showToast)
  const [step, setStep] = useState(1)
  const [confirmed, setConfirmed] = useState(null)
  const [form, setForm] = useState({
    treatmentId: treatments[0]?.id,
    practitionerId: practitioners[0]?.id,
    date: todayISO(),
    startTime: '11:00',
    fullName: '',
    phone: '',
    email: '',
    allergies: '',
    medications: '',
    conditions: '',
    recentTreatments: '',
    consent: false,
    signature: '',
  })
  const treatment = treatments.find((t) => t.id === form.treatmentId)
  const taken = appointments.filter((a) => a.practitionerId === form.practitionerId && a.date === form.date && !['Cancelled', 'No Show'].includes(a.status)).map((a) => a.startTime)
  const available = SLOTS.filter((slot) => !taken.includes(slot))
  const flags = useMemo(() => {
    const text = `${form.allergies} ${form.conditions} ${form.recentTreatments}`.toLowerCase()
    const next = []
    if (text.includes('pregnan')) next.push('Pregnancy')
    if (text.includes('retinoid') || text.includes('isotretinoin')) next.push('Recent retinoid use')
    return next
  }, [form])

  const next = () => {
    if (step === 3 && blockedDates.includes(form.date)) {
      showToast('That date is blocked.', 'error')
      return
    }
    if (step === 4 && !available.includes(form.startTime)) {
      showToast('Select an available time slot.', 'error')
      return
    }
    if (step === 5 && (!form.fullName || !form.phone)) {
      showToast('Enter patient name and phone.', 'error')
      return
    }
    if (step === 7 && !form.consent) {
      showToast('Consent acknowledgement is required.', 'error')
      return
    }
    setStep((s) => s + 1)
  }

  if (confirmed) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-xl px-4 py-16">
          <h1 className="font-display text-4xl">Booking confirmed</h1>
          <Card className="mt-6 space-y-2 p-5 text-sm">
            <p>{confirmed.id}</p>
            <p>{treatment?.name}</p>
            <p>{form.date} {form.startTime}</p>
            <p>This website booking is a demo and does not constitute medical clearance.</p>
          </Card>
        </div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="font-display text-5xl">Appointment booking</h1>
        <p className="mt-2 text-sm text-[#75847C]">Step {step} of 8. Screening does not constitute medical clearance.</p>
        <Card className="mt-6 space-y-4 p-5">
          {step === 1 && <Select value={form.treatmentId} onChange={(e) => {
            const selected = treatments.find((t) => t.id === e.target.value)
            setForm({ ...form, treatmentId: e.target.value, practitionerId: selected?.practitionerId || form.practitionerId })
          }}>{treatments.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>}
          {step === 2 && <Select value={form.practitionerId} onChange={(e) => setForm({ ...form, practitionerId: e.target.value })}>{practitioners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>}
          {step === 3 && <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />}
          {step === 4 && (
            <div className="flex flex-wrap gap-2">
              {available.length === 0 && <p className="text-sm text-[#DC4444]">No slots left for this practitioner and date.</p>}
              {available.map((slot) => (
                <Button key={slot} size="sm" variant={form.startTime === slot ? 'default' : 'outline'} onClick={() => setForm({ ...form, startTime: slot })}>{slot}</Button>
              ))}
            </div>
          )}
          {step === 5 && (
            <>
              <Input placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </>
          )}
          {step === 6 && (
            <>
              <Textarea placeholder="Allergies" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
              <Textarea placeholder="Current medications" value={form.medications} onChange={(e) => setForm({ ...form, medications: e.target.value })} />
              <Textarea placeholder="Medical conditions" value={form.conditions} onChange={(e) => setForm({ ...form, conditions: e.target.value })} />
              <Textarea placeholder="Recent skin treatments" value={form.recentTreatments} onChange={(e) => setForm({ ...form, recentTreatments: e.target.value })} />
              {flags.length > 0 && <p className="text-sm text-[#DC4444]">Flagged for practitioner review: {flags.join(', ')}</p>}
            </>
          )}
          {step === 7 && (
            <div className="space-y-3 text-sm">
              <p>I understand this demo consent is not medical clearance and a practitioner must review suitability.</p>
              <label className="flex items-start gap-2"><input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} /> I have read the consent information.</label>
            </div>
          )}
          {step === 8 && (
            <div className="space-y-2 text-sm">
              <p>{treatment?.name}</p>
              <p>{practitioners.find((p) => p.id === form.practitionerId)?.name}</p>
              <p>{form.date} {form.startTime}</p>
              <p>{form.fullName} · {form.phone}</p>
              <Input placeholder="Type full name as signature" value={form.signature} onChange={(e) => setForm({ ...form, signature: e.target.value })} />
            </div>
          )}
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep((s) => Math.max(1, s - 1))}>Back</Button>
            {step < 8 ? <Button onClick={next}>Continue</Button> : (
              <Button onClick={() => {
                if (!form.fullName || !form.consent || !form.signature) {
                  showToast('Complete consent and signature before confirming.', 'error')
                  return
                }
                const patient = savePatient({
                  fullName: form.fullName,
                  phone: form.phone,
                  whatsapp: form.phone,
                  email: form.email || `${form.fullName.replaceAll(' ', '.').toLowerCase()}@mail.demo`,
                  dob: '1995-01-01',
                  address: 'Lahore',
                })
                const appointment = saveAppointment({
                  patientId: patient.id,
                  treatmentId: form.treatmentId,
                  practitionerId: form.practitionerId,
                  date: form.date,
                  startTime: form.startTime,
                  duration: treatment.duration,
                  price: treatment.price,
                  paymentStatus: 'Unpaid',
                  source: 'Website',
                  status: 'Confirmed',
                })
                if (!appointment) return
                saveConsultation({ patientId: patient.id, notes: form.allergies, flags, status: 'Pending review', signature: form.signature })
                setConfirmed(appointment)
              }}>Confirm booking</Button>
            )}
          </div>
        </Card>
      </div>
    </PublicLayout>
  )
}

export function ContactPage() {
  const showToast = useAppStore((s) => s.showToast)
  const settings = useAppStore((s) => s.settings)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  return (
    <PublicLayout>
      <div className="mx-auto max-w-xl px-4 py-12">
        <h1 className="font-display text-5xl">Contact</h1>
        <p className="mt-2 text-sm text-[#75847C]">{settings.address} · {settings.phone}</p>
        <Card className="mt-6 space-y-3 p-5">
          <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Textarea placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <Button onClick={() => { if (!form.name || !form.email || !form.message) { showToast('Please complete the contact form.', 'error'); return } showToast('Demo enquiry received.') }}>Send</Button>
        </Card>
      </div>
    </PublicLayout>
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
          <Link to="/patient-login" className="mt-3 inline-block text-sm text-[#087F5B]">Patient login</Link>
        </Card>
      </div>
    </PublicLayout>
  )
}

export function PatientLoginPage() {
  const loginPatient = useAppStore((s) => s.loginPatient)
  const navigate = useNavigate()
  const [email, setEmail] = useState('ayesha.rahman@mail.demo')
  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-4xl">Patient login</h1>
        <p className="mt-2 text-sm text-[#75847C]">Demo login only. Use a seeded patient email.</p>
        <Card className="mt-6 space-y-3 p-5">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button className="w-full" onClick={() => { if (loginPatient(email)) navigate('/patient') }}>Login</Button>
          <Link to="/register" className="text-sm text-[#087F5B]">Create account</Link>
        </Card>
      </div>
    </PublicLayout>
  )
}

export function RegisterPage() {
  const savePatient = useAppStore((s) => s.savePatient)
  const loginPatient = useAppStore((s) => s.loginPatient)
  const navigate = useNavigate()
  const showToast = useAppStore((s) => s.showToast)
  const [form, setForm] = useState({ fullName: '', phone: '', email: '' })
  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-4xl">Patient registration</h1>
        <Card className="mt-6 space-y-3 p-5">
          <Input placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Button className="w-full" onClick={() => {
            if (!form.fullName || !form.phone || !form.email) { showToast('Complete all registration fields.', 'error'); return }
            savePatient({ ...form, whatsapp: form.phone, dob: '1998-01-01', address: 'Lahore' })
            loginPatient(form.email)
            navigate('/patient')
          }}>Register</Button>
        </Card>
      </div>
    </PublicLayout>
  )
}

export function PatientDashboardPage() {
  const session = useAppStore((s) => s.patientSession)
  const appointments = useAppStore((s) => s.appointments)
  const sales = useAppStore((s) => s.sales)
  const prescriptions = useAppStore((s) => s.prescriptions)
  const logoutPatient = useAppStore((s) => s.logoutPatient)
  const navigate = useNavigate()
  if (!session) return <PublicLayout><div className="p-12">Please <Link to="/patient-login" className="text-[#087F5B]">login</Link>.</div></PublicLayout>
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="font-display text-4xl">Hello, {session.fullName}</h1>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card className="p-5">
            <h2 className="font-semibold">Appointments</h2>
            {appointments.filter((a) => a.patientId === session.id).map((a) => <p key={a.id} className="py-1 text-sm">{a.date} {a.startTime} · {a.status}</p>)}
          </Card>
          <Card className="p-5">
            <h2 className="font-semibold">Pharmacy orders</h2>
            {sales.filter((s) => s.patientId === session.id).map((s) => <p key={s.id} className="py-1 text-sm">{s.invoiceNo} · {formatCurrency(s.total)}</p>)}
          </Card>
          <Card className="p-5">
            <h2 className="font-semibold">Prescriptions</h2>
            {prescriptions.filter((p) => p.patientId === session.id).map((p) => <p key={p.id} className="py-1 text-sm">{p.id} · {p.status}</p>)}
          </Card>
        </div>
        <Button className="mt-4" variant="outline" onClick={() => { logoutPatient(); navigate('/') }}>Logout</Button>
      </div>
    </PublicLayout>
  )
}
