export const CLINIC = {
  name: 'Auréa Clinic',
  tagline: 'Luxury Beauty Solutions',
  phone: '042-111-238-437',
  whatsapp: '923001112384',
  email: 'hello@aetherclinic.demo',
  address: '18-C MM Alam Road, Gulberg III, Lahore',
}

export const SIGNATURE_TREATMENTS = [
  {
    slug: 'anti-wrinkle',
    name: 'Anti-Wrinkle',
    image: '/images/anti-wrinkle.jpg',
    description: 'Softening injections planned around natural expression, with a calm consultation and careful aftercare.',
  },
  {
    slug: 'dermal-filler',
    name: 'Dermal Filler',
    image: '/images/dermal-filler.jpg',
    description: 'Refined volume and contour work for lips, cheeks and facial balance, reviewed before any treatment.',
  },
  {
    slug: 'skin-boosters',
    name: 'Skin Boosters',
    image: '/images/skin-boosters.jpg',
    description: 'Hydration-focused skin treatments designed to restore glow, texture and a rested complexion.',
  },
]

export const TESTIMONIALS = [
  {
    quote: "I couldn't be happier with the results of my treatment at Auréa Clinic. The team made me feel at ease throughout, and my skin looks amazing.",
    name: 'Emily W.',
  },
  {
    quote: 'The consultation was unhurried and the treatment felt precise. I left with clear aftercare and a result that still looks natural.',
    name: 'Ayesha R.',
  },
  {
    quote: 'Booking was simple, the clinic felt calm, and every step was explained before anything started.',
    name: 'Fatima N.',
  },
]

export const FAQS = [
  {
    q: 'Is a consultation required before treatment?',
    a: 'Yes. A practitioner reviews suitability, medical history and expected results before any aesthetic treatment is booked.',
  },
  {
    q: 'How do I book an appointment?',
    a: 'Use Book Now, choose a treatment, date and time, then confirm your details. A booking reference is saved on this device.',
  },
  {
    q: 'Can I contact the clinic on WhatsApp?',
    a: 'Yes. The WhatsApp button opens a click-to-chat window. This demo does not send automatic messages or confirm delivery.',
  },
  {
    q: 'Does online booking replace medical clearance?',
    a: 'No. Website bookings are a demo request and do not constitute medical clearance.',
  },
]

export function whatsappLink(message) {
  return `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(message)}`
}

const BOOKING_KEY = 'aurea-demo-bookings'

export function createBookingReference() {
  const stamp = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `AUR-${stamp.slice(-4)}${rand}`
}

export function saveDemoBooking(booking) {
  const existing = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]')
  const next = [booking, ...existing].slice(0, 20)
  localStorage.setItem(BOOKING_KEY, JSON.stringify(next))
  return next
}

export function readDemoBookings() {
  try {
    return JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]')
  } catch {
    return []
  }
}
