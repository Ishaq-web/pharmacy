import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import PublicLayout, { GoldButton, GoldLink } from '@/components/layout/PublicLayout'
import { Input, Textarea } from '@/components/ui/input'
import { useAppStore } from '@/store/useAppStore'
import { CLINIC, FAQS, SIGNATURE_TREATMENTS, TESTIMONIALS, whatsappLink } from '@/lib/clinic'

const TREATMENT_PHOTOS = {
  'anti-wrinkle': '/images/card-anti-wrinkle.jpg',
  'dermal-filler': '/images/card-dermal-filler.jpg',
  'skin-boosters': '/images/card-skin-boosters.jpg',
}

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) node.classList.add('is-visible')
      },
      { threshold: 0.16 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal-3d ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

function TiltCard({ children }) {
  const ref = useRef(null)

  function onMove(event) {
    const node = ref.current
    if (!node || window.matchMedia('(max-width: 767px)').matches) return
    const box = node.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    const rotateY = (x - 0.5) * 18
    const rotateX = (0.5 - y) * 16
    node.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(28px)`
  }

  function onLeave() {
    const node = ref.current
    if (node) node.style.transform = ''
  }

  return (
    <div className="tilt-card">
      <div ref={ref} className="tilt-card-inner" onMouseMove={onMove} onMouseLeave={onLeave}>
        {children}
      </div>
    </div>
  )
}

export default function HomePage() {
  const [index, setIndex] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const showToast = useAppStore((s) => s.showToast)
  const review = TESTIMONIALS[index]

  function sendContact() {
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
  }

  return (
    <PublicLayout>
      <section id="home" className="grid grid-cols-1 overflow-hidden bg-[#151519] lg:min-h-[calc(100vh-76px)] lg:grid-cols-2">
        <div className="relative flex min-w-0 flex-col justify-center px-5 py-12 md:px-12 lg:px-16 lg:py-0">
          <span className="hero-orb left-8 top-10 h-24 w-24 bg-[#7c6344]/20" />
          <span className="hero-orb bottom-16 right-10 h-16 w-16 bg-white/10" />
          <p className="relative text-[12px] uppercase tracking-[0.22em] text-[#d5cdc2]">Enhance. Rejuvenate. Restore.</p>
          <h1 className="relative mt-4 max-w-full font-display text-[34px] leading-[1.08] text-white sm:text-[42px] md:text-[52px]">
            <span className="block">Auréa Clinic:</span>
            <span className="block italic">Enhancing natural</span>
            <span className="block italic">beauty with expert care.</span>
          </h1>
          <div className="relative mt-8">
            <GoldLink to="/booking">Book Now</GoldLink>
          </div>
        </div>
        <div className="scene-3d relative overflow-hidden">
          <img
            src="/images/hero.jpg"
            alt="Microneedling treatment at Auréa Clinic"
            className="hero-photo-3d block h-[280px] w-full object-cover object-[68%_center] md:h-[420px] lg:h-full lg:min-h-[calc(100vh-76px)]"
          />
        </div>
      </section>

      <section id="about" className="bg-[#D0C8BB] px-6 py-16 md:px-12">
        <Reveal className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div className="about-stage relative mx-auto w-full max-w-[540px]">
            <img
              src="/images/about-room.jpg"
              alt="Auréa Clinic treatment room"
              className="about-room-3d h-[280px] w-[78%] rounded-[2px] object-cover shadow-[0_18px_40px_rgba(40,32,24,0.18)] md:h-[360px]"
            />
            <img
              src="/images/about-portrait.jpg"
              alt="Auréa Clinic practitioner"
              className="about-portrait-3d absolute bottom-0 right-0 h-[220px] w-[52%] rounded-[2px] object-cover object-top shadow-[0_22px_46px_rgba(40,32,24,0.24)] md:h-[280px]"
            />
          </div>
          <div>
            <h2 className="font-display text-[42px] leading-none text-[#2c2824] md:text-[52px]">About Auréa</h2>
            <p className="mt-5 max-w-[520px] text-[16px] leading-7 text-[#5a544c]">
              Welcome to Auréa Clinic, where luxury meets advanced aesthetics. Our bespoke treatments are designed to smooth, sculpt, and revitalise, helping you look and feel your best. Whether you are seeking to reduce fine lines, restore volume, or rejuvenate your skin, our clinic team is here to guide you on your journey to confidence and radiance.
            </p>
          </div>
        </Reveal>
      </section>

      <section id="treatments" className="bg-[#151519] px-6 py-16 md:px-12">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 className="font-display text-[40px] leading-none text-white md:text-[48px]">Our Signature Treatments</h2>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SIGNATURE_TREATMENTS.map((item, i) => (
              <Reveal key={item.slug} delay={i * 90}>
                <TiltCard>
                  <Link to={`/treatments/${item.slug}`} aria-label={`${item.name} Learn More`} className="block overflow-hidden bg-[#1d1d22]">
                    <img
                      src={TREATMENT_PHOTOS[item.slug]}
                      alt={`${item.name} treatment`}
                      className="aspect-[3/4] w-full object-cover"
                    />
                    <div className="px-4 py-4">
                      <h3 className="font-display text-[28px] text-white">{item.name}</h3>
                      <p className="mt-2 text-[13px] leading-5 text-[#cfc6ba]">{item.description}</p>
                      <span className="mt-4 inline-flex h-10 items-center bg-[#7c6344] px-4 text-[12px] tracking-[0.04em] text-white">Learn More</span>
                    </div>
                  </Link>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#D0C8BB] px-6 py-16 md:px-12">
        <Reveal className="mx-auto grid max-w-[1100px] grid-cols-1 items-center gap-8 md:grid-cols-[200px_1fr_200px]">
          <div className="scene-3d mx-auto hidden w-full md:block">
            <img src="/images/cta-left.jpg" alt="Treatment preparation" className="cta-photo-left h-[260px] w-full object-cover shadow-[0_18px_36px_rgba(40,32,24,0.18)]" />
          </div>
          <div className="px-2 text-center">
            <h2 className="font-display text-[32px] leading-[1.15] text-[#2c2824] md:text-[40px]">
              <span className="block">Discover the art of refinement at</span>
              <span className="block">Auréa Clinic. Let us help you</span>
              <span className="block">achieve the beauty you deserve.</span>
            </h2>
            <div className="mt-7">
              <GoldLink to="/booking">Book Now</GoldLink>
            </div>
          </div>
          <div className="scene-3d mx-auto hidden w-full md:block">
            <img src="/images/cta-right.jpg" alt="Clinic reception" className="cta-photo-right h-[260px] w-full object-cover shadow-[0_18px_36px_rgba(40,32,24,0.18)]" />
          </div>
        </Reveal>
      </section>

      <section className="relative bg-[#151519] px-16 py-16 text-center">
        <Reveal>
          <button
            type="button"
            aria-label="Previous testimonial"
            className="absolute left-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#7c6344] text-[#d8d0c2] md:left-10"
            onClick={() => setIndex((i) => (i === 0 ? TESTIMONIALS.length - 1 : i - 1))}
          >
            <ChevronLeft size={18} />
          </button>
          <p className="mx-auto max-w-[640px] font-display text-[22px] leading-[1.4] text-white md:text-[26px]">“{review.quote}”</p>
          <p className="mt-4 text-[14px] text-[#e7e0d6]">{review.name}</p>
          <button
            type="button"
            aria-label="Next testimonial"
            className="absolute right-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#7c6344] text-[#d8d0c2] md:right-10"
            onClick={() => setIndex((i) => (i + 1) % TESTIMONIALS.length)}
          >
            <ChevronRight size={18} />
          </button>
        </Reveal>
      </section>

      <section className="bg-[#D0C8BB] px-6 py-16">
        <Reveal className="mx-auto max-w-[860px]">
          <h2 className="font-display text-[36px] text-[#2d2824]">Questions</h2>
          <div className="mt-5 space-y-3">
            {FAQS.map((item, i) => (
              <div key={item.q} className="border border-[#c3b8a8] bg-[#e4dcce]">
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[15px] text-[#2d2824]"
                  onClick={() => setOpenFaq((current) => (current === i ? -1 : i))}
                >
                  {item.q}
                  <span>{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && <p className="px-4 pb-4 text-[14px] leading-6 text-[#5c564e]">{item.a}</p>}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section id="contact" className="bg-[#151519] px-6 py-16 md:px-12">
        <Reveal className="mx-auto grid max-w-[1100px] grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[42px] leading-none text-white md:text-[52px]">Contact</h2>
            <p className="mt-4 max-w-[460px] text-[15px] leading-7 text-[#d8d0c2]">
              Visit the clinic, send a demo enquiry, or open WhatsApp click-to-chat. No automatic messages are sent from this website.
            </p>
            <p className="mt-6 text-[14px] text-[#e7e0d6]">{CLINIC.address}</p>
            <p className="mt-1 text-[14px] text-[#e7e0d6]">{CLINIC.phone}</p>
            <p className="mt-1 text-[14px] text-[#e7e0d6]">{CLINIC.email}</p>
            <a
              href={whatsappLink('Hello Auréa Clinic, I would like to make an enquiry.')}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex h-11 items-center rounded-[2px] border border-[#7c6344] px-4 text-[13px] text-[#e7e0d6]"
            >
              WhatsApp click-to-chat
            </a>
          </div>
          <div className="space-y-3 bg-[#1d1d22] p-5">
            <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Textarea placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <GoldButton onClick={sendContact}>Send</GoldButton>
            {sent && <p className="text-[12px] text-[#d8d0c2]">Thank you. This demo form does not send a real email.</p>}
          </div>
        </Reveal>
      </section>
    </PublicLayout>
  )
}
