import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { spaTreatments } from '../data/mockData'
import { supabase } from '../lib/supabase'
import { generateSpaChore } from '../lib/staffService'

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }
const stagger = { visible: { transition: { staggerChildren: 0.1 } } }

const categories = ['all', 'massage', 'facial', 'bath', 'body', 'couples', 'reflexology']

const spaImages = [
  { src: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80', label: 'Massage Therapy Room' },
  { src: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=800&q=80', label: 'Deep Tissue Massage' },
  { src: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80', label: 'Facial Treatment' },
  { src: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80', label: 'Sauna & Steam Room' },
]

function SpaBookingModal({ treatment, onClose, onConfirm }) {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', date: '', time: '10:00', guests: 1, notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  const times = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00']

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onConfirm({
        ...formData,
        treatment: treatment.name,
        treatmentType: treatment.category,
        duration: treatment.duration,
        price: treatment.price
      })
      setConfirmed(true)
    } catch (err) {
      console.error('Spa booking error:', err)
    }
    setLoading(false)
  }

  if (confirmed) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} style={{ background: '#fff', padding: 40, textAlign: 'center', maxWidth: 400 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✨</div>
          <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, marginBottom: 12, color: '#1A1714' }}>Booking Confirmed</h3>
          <p style={{ color: '#7A7268', marginBottom: 24, lineHeight: 1.6 }}>
            Your {treatment.name} appointment has been scheduled. We look forward to welcoming you!
          </p>
          <button onClick={onClose} style={{ padding: '12px 24px', background: '#B8965A', border: 'none', color: '#1A1714', cursor: 'pointer', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Close
          </button>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} onClick={e => e.stopPropagation()}
        style={{ background: '#fff', width: 480, maxHeight: '90vh', overflow: 'auto', padding: 32 }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: '#7A7268', fontSize: 24 }}>×</button>
        
        <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, marginBottom: 4, color: '#1A1714' }}>Book {treatment.name}</h3>
        <p style={{ fontSize: 13, color: '#B8965A', marginBottom: 24 }}>{treatment.duration} · ETB {treatment.price.toLocaleString()}</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input type="text" placeholder="Your Name" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
            style={{ padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13 }} />
          <input type="email" placeholder="Email Address" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
            style={{ padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13 }} />
          <input type="tel" placeholder="Phone Number" required value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
            style={{ padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13 }} />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <input type="date" required value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })}
              min={new Date().toISOString().split('T')[0]} style={{ padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13 }} />
            <select value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })} style={{ padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13 }}>
              {times.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <select value={formData.guests} onChange={e => setFormData({ ...formData, guests: parseInt(e.target.value) })} style={{ padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13 }}>
            <option value={1}>1 Guest</option>
            <option value={2}>2 Guests</option>
            <option value={3}>3 Guests</option>
            <option value={4}>4 Guests</option>
          </select>

          <textarea placeholder="Special requests or notes..." value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })}
            rows={3} style={{ padding: '12px 14px', border: '0.5px solid #E8E2D9', fontSize: 13, resize: 'none' }} />

          <button type="submit" disabled={loading} style={{ padding: 14, background: loading ? '#E8E2D9' : '#B8965A', border: 'none', color: '#1A1714', cursor: loading ? 'wait' : 'pointer', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 8 }}>
            {loading ? 'Processing...' : 'Confirm Booking'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default function SpaPage() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedTreatment, setSelectedTreatment] = useState(null)

  const filtered = activeCategory === 'all' ? spaTreatments : spaTreatments.filter(t => t.category === activeCategory)

  const handleSpaBooking = async (bookingData) => {
    try {
      if (supabase) {
        await supabase.from('spa_bookings').insert({
          guest_name: bookingData.name,
          guest_email: bookingData.email,
          guest_phone: bookingData.phone,
          treatment: bookingData.treatment,
          treatment_type: bookingData.treatmentType,
          date: bookingData.date,
          time: bookingData.time,
          duration: 60,
          guests: bookingData.guests,
          status: 'confirmed',
          notes: bookingData.notes,
        })
      }

      await generateSpaChore({
        guestName: bookingData.name,
        treatment: bookingData.treatment,
        time: bookingData.time,
        notes: bookingData.notes,
      })

      console.log('✅ Spa booking confirmed for', bookingData.name)
    } catch (err) {
      console.error('Spa booking error:', err)
      throw err
    }
  }

  return (
    <div style={{ background: '#FAF7F2', minHeight: '100vh' }}>
      <nav className="lp-nav">
        <Link className="nav-logo" to="/">
          <div className="nav-logo-mark">K</div>
          <div className="nav-logo-text"><div className="brand">Kuriftu</div><div className="sub">Resort & Spa</div></div>
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link><Link to="/rooms">Rooms</Link><Link to="/dining">Dining</Link>
          <Link to="/activities">Activities</Link><Link to="/gallery">Gallery</Link><Link to="/contact">Contact</Link>
          <Link className="nav-cta" to="/booking">Book Now</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ height: 480, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 70 }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1920&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(26,23,20,0.5), rgba(26,23,20,0.7))' }} />
        <motion.div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 40px' }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <span className="section-tag">Spa & Wellness</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 300, color: '#fff', lineHeight: 1.1, marginTop: 16 }}>
            Your <em style={{ color: '#D4AF6E', fontStyle: 'italic' }}>Wellness Sanctuary</em>
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', maxWidth: 600, margin: '20px auto 0', fontWeight: 300, lineHeight: 1.8 }}>
            From Ethiopian honey massages to Moroccan hammam rituals — discover treatments that restore body, mind, and spirit.
          </p>
        </motion.div>
      </section>

      {/* Spa Gallery */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px 0' }}>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, marginBottom: 60 }}>
          {spaImages.map((img, i) => (
            <motion.div key={i} variants={fadeUp} style={{ overflow: 'hidden', position: 'relative' }}>
              <motion.img src={img.src} alt={img.label} loading="lazy"
                style={{ width: '100%', height: 220, objectFit: 'cover' }}
                whileHover={{ scale: 1.08 }} transition={{ duration: 0.6 }}
              />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px 16px 12px', background: 'linear-gradient(transparent, rgba(0,0,0,0.6))' }}>
                <span style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)' }}>{img.label}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Treatment Menu */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="section-tag">Treatment Menu</span>
          <h2 className="section-title" style={{ marginTop: 12 }}>Curated <em>Wellness Experiences</em></h2>
        </div>

        {/* Category Filter */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 48 }}>
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              style={{
                padding: '8px 20px', border: activeCategory === cat ? '1px solid #B8965A' : '1px solid #e5e0d6',
                background: activeCategory === cat ? '#B8965A' : '#fff', color: activeCategory === cat ? '#1A1714' : '#7A7268',
                fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.2s',
              }}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {/* Treatment List */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 2 }}>
          {filtered.map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              style={{ background: '#fff', padding: '28px 28px', borderLeft: '3px solid transparent', transition: 'all 0.25s', borderBottom: '0.5px solid #e5e0d6' }}
              onMouseEnter={e => e.currentTarget.style.borderLeftColor = '#B8965A'}
              onMouseLeave={e => e.currentTarget.style.borderLeftColor = 'transparent'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 400, color: '#1A1714', marginBottom: 4 }}>{t.name}</h3>
                  <span style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#B8965A' }}>{t.category} · {t.duration}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 20, color: '#B8965A', whiteSpace: 'nowrap' }}>
                  ETB {t.price.toLocaleString()}
                </div>
              </div>
              <p style={{ fontSize: 13, color: '#7A7268', lineHeight: 1.7, fontWeight: 300 }}>{t.description}</p>
              <button onClick={() => setSelectedTreatment(t)}
                style={{ marginTop: 16, padding: '10px 20px', background: '#B8965A', border: 'none', color: '#1A1714', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer' }}>
                Book Appointment
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Wellness Info */}
      <section style={{ background: '#1A1714', padding: '100px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40, textAlign: 'center' }}>
          {[
            { title: 'Steam & Sauna', desc: 'Complimentary for all guests. Open daily 8 AM – 9 PM with eucalyptus-infused steam and dry sauna.' },
            { title: 'Booking', desc: 'Advance booking recommended. Contact front desk or call +251 116 672 727 for reservations.' },
            { title: 'Couples & Groups', desc: 'Private suites available for couples treatments. Group spa packages for events and retreats.' },
          ].map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 400, color: '#D4AF6E', marginBottom: 12 }}>{item.title}</h3>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', lineHeight: 1.8, fontWeight: 300 }}>{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="lp-footer">
        <div className="footer-bottom" style={{ paddingTop: 0, borderTop: 'none' }}>
          <div className="footer-copy">© 2026 Kuriftu Resort & Spa. All rights reserved.</div>
          <div className="footer-powered">Powered by Kuriftu AI</div>
        </div>
      </footer>

      <AnimatePresence>
        {selectedTreatment && (
          <SpaBookingModal treatment={selectedTreatment} onClose={() => setSelectedTreatment(null)} onConfirm={handleSpaBooking} />
        )}
      </AnimatePresence>
    </div>
  )
}
