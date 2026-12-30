import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import PublicLayout, { GoldLink } from '@/components/layout/PublicLayout'
import BookingCalendar from '@/components/booking/BookingCalendar'
import { useAppStore } from '@/store/useAppStore'
import { formatCurrency, todayISO } from '@/lib/utils'
import { CLINIC, SIGNATURE_TREATMENTS, createBookingReference, saveDemoBooking, whatsappLink } from '@/lib/clinic'

export { default as HomePage } from '@/pages/public/HomePage'
export { default as PublicLayout } from '@/components/layout/PublicLayout'

const SLOTS = ['10:00', '11:00', '12:00', '15:00', '16:00']

function PageIntro({ title, copy }) {
  return (
    <div className="bg-[#151519] px-5 py-12">
      <div className="page-wrap">
        <h1 className="font-display text-[42px] leading-none text-white">{title}</h1>
        {copy && <p className="mt-3 text-[15px] leading-6 text-[#d8d0c2]">{copy}</p>}
      </div>
    </div>
  )
}

export function AboutPage() {
  return (
    <PublicLayout>
      <PageIntro title="About Auréa" copy="Luxury aesthetic care with a calm consultation, considered treatment planning and careful aftercare." />
      <div className="bg-[#D0C8BB] px-5 py-10">
        <div className="page-wrap">
        <div className="mb-6 grid max-w-[640px] grid-cols-2 gap-3">
          <img src="/images/about-room.jpg" alt="Auréa Clinic treatment room" className="h-56 w-full object-cover" />
          <img src="/images/about-portrait.jpg" alt="Auréa Clinic practitioner" className="h-56 w-full object-cover object-top" />
        </div>
        <p className="text-[13px] leading-6 text-[#5c564e]">
          Welcome to Auréa Clinic, where luxury meets advanced aesthetics. Our bespoke treatments are designed to smooth, sculpt, and revitalise, helping you look and feel your best. The public website and staff tools share the same frontend demo data for appointments, pharmacy stock and patient records.
        </p>
        <div className="mt-5">
          <GoldLink to="/booking">Book Now</GoldLink>
        </div>
        </div>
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
      <PageIntro title="Pharmacy" copy="Browse demo medicines. Purchases are completed by staff in the admin POS." />
      <div className="bg-[#D0C8BB] px-5 py-8"><div className="page-wrap space-y-3">
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search medicines" />
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All</option>
          {categories.map((c) => <option key={c.id}>{c.name}</option>)}
        </Select>
        <div className="grid gap-3">
          {rows.map((m) => (
            <Link key={m.id} to={`/store/${m.id}`}>
              <Card className="p-4">
                <p className="font-medium">{m.name}</p>
                <p className="text-[12px] text-[#7a7268]">{m.category}</p>
                <p className="mt-2 text-[#92734D]">{formatCurrency(m.sellingPrice)}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div></div>
    </PublicLayout>
  )
}

export function CategoriesPublicPage() {
  const categories = useAppStore((s) => s.categories)
  return (
    <PublicLayout>
      <PageIntro title="Categories" copy="Open a category to browse the pharmacy catalogue." />
      <div className="bg-[#D0C8BB] px-5 py-8"><div className="page-wrap grid gap-3">
        {categories.map((c) => (
          <Link key={c.id} to="/store">
            <Card className="p-4">
              <p className="font-medium">{c.name}</p>
              <p className="text-[12px] text-[#7a7268]">{c.description}</p>
            </Card>
          </Link>
        ))}
      </div></div>
    </PublicLayout>
  )
}

export function ProductDetailsPage() {
  const { id } = useParams()
  const medicines = useAppStore((s) => s.medicines)
  const medicine = medicines.find((m) => m.id === id)
  if (!medicine) return <PublicLayout><div className="p-12">Product not found.</div></PublicLayout>
  return (
    <PublicLayout>
      <PageIntro title={medicine.name} copy={`${medicine.genericName} · ${medicine.strength}`} />
      <div className="bg-[#D0C8BB] px-5 py-8"><div className="page-wrap">
        <img src={medicine.image} alt={medicine.name} className="h-72 w-full object-cover" />
        <p className="mt-4 text-xl text-[#92734D]">{formatCurrency(medicine.sellingPrice)}</p>
        <p className="mt-3 text-[13px]">{medicine.prescriptionRequired ? 'Prescription required.' : 'Available without prescription in this demo.'}</p>
        <p className="mt-2 text-[12px] text-[#7a7268]">{medicine.quantity} in demo stock. Purchases are completed by staff in POS.</p>
        <Link to="/store" className="mt-4 inline-block text-[12px] text-[#92734D]">Back to pharmacy</Link>
      </div></div>
    </PublicLayout>
  )
}

export function ServicesPage() {
  const treatments = useAppStore((s) => s.treatments)
  return (
    <PublicLayout>
      <PageIntro title="Treatments" copy="Signature aesthetic treatments and clinic consultations." />
      <div className="bg-[#D0C8BB] px-5 py-8"><div className="page-wrap space-y-4">
        {SIGNATURE_TREATMENTS.map((item) => (
          <Card key={item.slug} className="overflow-hidden">
            <img src={item.image} alt={item.name} className="h-40 w-full object-cover" />
            <div className="p-4">
              <h2 className="font-display text-[24px]">{item.name}</h2>
              <p className="mt-2 text-[12px] leading-5 text-[#5c564e]">{item.description}</p>
              <div className="mt-3 flex gap-2">
                <GoldLink to={`/treatments/${item.slug}`}>Learn More</GoldLink>
                <GoldLink to="/booking">Book Now</GoldLink>
              </div>
            </div>
          </Card>
        ))}
        {treatments.map((t) => (
          <Card key={t.id} className="overflow-hidden">
            <img src={t.image} alt={t.name} className="h-40 w-full object-cover" />
            <div className="p-4">
              <h2 className="font-display text-[24px]">{t.name}</h2>
              <p className="mt-2 text-[12px] leading-5 text-[#5c564e]">{t.description}</p>
              <p className="mt-2 text-[12px]">{t.duration} min · {formatCurrency(t.price)}</p>
              <div className="mt-3">
                <GoldLink to="/booking">Book Now</GoldLink>
              </div>
            </div>
          </Card>
        ))}
      </div></div>
    </PublicLayout>
  )
}

export function SignatureTreatmentPage() {
  const { slug } = useParams()
  const treatment = SIGNATURE_TREATMENTS.find((item) => item.slug === slug)
  if (!treatment) return <PublicLayout><div className="p-12">Treatment not found.</div></PublicLayout>
  return (
    <PublicLayout>
      <img src={treatment.image} alt={treatment.name} className="h-[420px] w-full object-cover" />
      <div className="bg-[#D0C8BB] px-5 py-10"><div className="page-wrap">
        <h1 className="font-display text-[30px] text-[#2d2824]">{treatment.name}</h1>
        <p className="mt-3 text-[13px] leading-6 text-[#5c564e]">{treatment.description}</p>
        <p className="mt-3 text-[12px] text-[#7a7268]">A consultation is required before treatment. This website booking is a demo and does not constitute medical clearance.</p>
        <div className="mt-5 flex gap-2">
          <GoldLink to="/booking">Book Now</GoldLink>
          <a href={whatsappLink(`Hello Auréa Clinic, I would like to ask about ${treatment.name}.`)} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center rounded-[3px] border border-[#7c6344] px-4 text-[13px] text-[#7c6344]">WhatsApp</a>
        </div>
      </div></div>
    </PublicLayout>
  )
}

export function MicroneedlingPage() {
  const treatments = useAppStore((s) => s.treatments)
  const treatment = treatments.find((t) => t.name === 'Microneedling')
  if (!treatment) return <PublicLayout><div className="p-12">Treatment not found.</div></PublicLayout>
  return (
    <PublicLayout>
      <img src="/images/hero.jpg" alt="" className="h-[420px] w-full object-cover" />
      <div className="bg-[#D0C8BB] px-5 py-10"><div className="page-wrap">
        <h1 className="font-display text-[30px]">Microneedling</h1>
        <p className="mt-3 text-[13px] leading-6 text-[#5c564e]">{treatment.description}</p>
        <p className="mt-3 text-[12px]">Preparation: {treatment.prep}</p>
        <p className="text-[12px]">Aftercare: {treatment.aftercare}</p>
        <div className="mt-5">
          <GoldLink to="/booking">Book this treatment</GoldLink>
        </div>
      </div></div>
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
    if (step === 3 && form.date < todayISO()) {
      showToast('Choose today or a future date.', 'error')
      return
    }
    if (step === 4 && !available.includes(form.startTime)) {
      showToast('Select an available time slot.', 'error')
      return
    }
    if (step === 5 && (!form.fullName.trim() || !form.phone.trim())) {
      showToast('Enter patient name and phone.', 'error')
      return
    }
    if (step === 5 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      showToast('Enter a valid email address.', 'error')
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
        <PageIntro title="Booking confirmed" copy="Your demo appointment is saved on this device." />
        <div className="bg-[#D0C8BB] px-5 py-10"><div className="page-wrap">
          <Card className="space-y-2 p-5 text-[13px]">
            <p>Reference: {confirmed.reference}</p>
            <p>{treatment?.name}</p>
            <p>{form.date} {form.startTime}</p>
            <p>{form.fullName} · {form.phone}</p>
            <p>This website booking is a demo and does not constitute medical clearance.</p>
          </Card>
          <div className="mt-4 flex flex-wrap gap-2">
            <GoldLink to="/">Back home</GoldLink>
            <a
              href={whatsappLink(`Hello Auréa Clinic, I booked ${treatment?.name} on ${form.date} at ${form.startTime}. Reference ${confirmed.reference}.`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-[28px] items-center rounded-[3px] border border-[#92734D] px-3 text-[10px] text-[#92734D]"
            >
              Open WhatsApp chat
            </a>
          </div>
          <p className="mt-3 text-[11px] text-[#7a7268]">WhatsApp opens a click-to-chat window. This demo does not send or confirm delivery of automatic messages.</p>
        </div></div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <PageIntro title="Book an appointment" copy={`Step ${step} of 8. Screening does not constitute medical clearance.`} />
      <div className="bg-[#D0C8BB] px-5 py-8"><div className="page-wrap max-w-[720px]">
        <Card className="space-y-4 p-4">
          {step === 1 && (
            <Select value={form.treatmentId} onChange={(e) => {
              const selected = treatments.find((t) => t.id === e.target.value)
              setForm({ ...form, treatmentId: e.target.value, practitionerId: selected?.practitionerId || form.practitionerId })
            }}>
              {treatments.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
          {step === 2 && (
            <Select value={form.practitionerId} onChange={(e) => setForm({ ...form, practitionerId: e.target.value })}>
              {practitioners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          )}
          {step === 3 && (
            <BookingCalendar
              value={form.date}
              blockedDates={blockedDates}
              onChange={(date) => setForm({ ...form, date })}
            />
          )}
          {step === 4 && (
            <div className="flex flex-wrap gap-2">
              {available.length === 0 && <p className="text-[12px] text-[#8a3d32]">No slots left for this practitioner and date.</p>}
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
              {flags.length > 0 && <p className="text-[12px] text-[#8a3d32]">Flagged for practitioner review: {flags.join(', ')}</p>}
            </>
          )}
          {step === 7 && (
            <div className="space-y-3 text-[13px]">
              <p>I understand this demo consent is not medical clearance and a practitioner must review suitability.</p>
              <label className="flex items-start gap-2">
                <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
                I have read the consent information.
              </label>
            </div>
          )}
          {step === 8 && (
            <div className="space-y-2 text-[13px]">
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
                if (!form.fullName || !form.consent || !form.signature.trim()) {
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
                const reference = createBookingReference()
                saveConsultation({ patientId: patient.id, notes: form.allergies, flags, status: 'Pending review', signature: form.signature })
                saveDemoBooking({
                  reference,
                  appointmentId: appointment.id,
                  treatment: treatment?.name,
                  date: form.date,
                  startTime: form.startTime,
                  fullName: form.fullName,
                  phone: form.phone,
                  createdAt: new Date().toISOString(),
                })
                setConfirmed({ ...appointment, reference })
              }}>Confirm booking</Button>
            )}
          </div>
        </Card>
      </div></div>
    </PublicLayout>
  )
}

export function ContactPage() {
  const showToast = useAppStore((s) => s.showToast)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  return (
    <PublicLayout>
      <PageIntro title="Contact" copy={`${CLINIC.address} · ${CLINIC.phone}`} />
      <div className="bg-[#D0C8BB] px-5 py-8"><div className="page-wrap max-w-[720px]">
        <Card className="space-y-3 p-4">
          <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Textarea placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <Button onClick={() => {
            if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
              showToast('Please complete the contact form.', 'error')
              return
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
              showToast('Enter a valid email address.', 'error')
              return
            }
            setSent(true)
            showToast('Demo enquiry saved on this page. No email was sent.')
          }}>Send</Button>
          {sent && <p className="text-[12px] text-[#5c564e]">Thank you. This demo form does not send a real email.</p>}
        </Card>
        <a
          href={whatsappLink('Hello Auréa Clinic, I would like to make an enquiry.')}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex h-[28px] items-center rounded-[3px] bg-[#92734D] px-3 text-[10px] text-white"
        >
          WhatsApp click-to-chat
        </a>
        <p className="mt-2 text-[11px] text-[#7a7268]">This opens WhatsApp. The website does not send automatic messages.</p>
      </div></div>
    </PublicLayout>
  )
}

export function PatientLoginPage() {
  const loginPatient = useAppStore((s) => s.loginPatient)
  const navigate = useNavigate()
  const [email, setEmail] = useState('ayesha.rahman@mail.demo')
  return (
    <PublicLayout>
      <PageIntro title="Patient login" copy="Demo login only. Use a seeded patient email." />
      <div className="bg-[#D0C8BB] px-5 py-8"><div className="page-wrap max-w-[520px]">
        <Card className="space-y-3 p-4">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button className="w-full" onClick={() => { if (loginPatient(email)) navigate('/patient') }}>Login</Button>
          <Link to="/register" className="text-[12px] text-[#92734D]">Create account</Link>
        </Card>
      </div></div>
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
      <PageIntro title="Patient registration" />
      <div className="bg-[#D0C8BB] px-5 py-8"><div className="page-wrap max-w-[520px]">
        <Card className="space-y-3 p-4">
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
      </div></div>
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
  if (!session) return <PublicLayout><div className="p-12">Please <Link to="/patient-login" className="text-[#92734D]">login</Link>.</div></PublicLayout>
  return (
    <PublicLayout>
      <PageIntro title={`Hello, ${session.fullName}`} />
      <div className="bg-[#D0C8BB] px-5 py-8"><div className="page-wrap space-y-3">
        <Card className="p-4">
          <h2 className="font-medium">Appointments</h2>
          {appointments.filter((a) => a.patientId === session.id).map((a) => <p key={a.id} className="py-1 text-[12px]">{a.date} {a.startTime} · {a.status}</p>)}
        </Card>
        <Card className="p-4">
          <h2 className="font-medium">Pharmacy orders</h2>
          {sales.filter((s) => s.patientId === session.id).map((s) => <p key={s.id} className="py-1 text-[12px]">{s.invoiceNo} · {formatCurrency(s.total)}</p>)}
        </Card>
        <Card className="p-4">
          <h2 className="font-medium">Prescriptions</h2>
          {prescriptions.filter((p) => p.patientId === session.id).map((p) => <p key={p.id} className="py-1 text-[12px]">{p.id} · {p.status}</p>)}
        </Card>
        <Button variant="outline" onClick={() => { logoutPatient(); navigate('/') }}>Logout</Button>
      </div></div>
    </PublicLayout>
  )
}
