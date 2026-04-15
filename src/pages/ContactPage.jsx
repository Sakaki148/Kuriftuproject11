import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react'
import { useState } from 'react'

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '', property: 'general' })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div style={{ background: '#FAF7F2', minHeight: '100vh' }}>
      <nav className="lp-nav">
        <Link className="nav-logo" to="/">
          <div className="nav-logo-mark">K</div>
          <div className="nav-logo-text"><div className="brand">Kuriftu</div><div className="sub">Resort & Spa</div></div>
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link><Link to="/rooms">Rooms</Link><Link to="/spa">Spa</Link>
          <Link to="/dining">Dining</Link><Link to="/activities">Activities</Link><Link to="/gallery">Gallery</Link>
          <Link className="nav-cta" to="/booking">Book Now</Link>
        </div>
      </nav>

      <section style={{ height: 400, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 70 }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=1920&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(26,23,20,0.5), rgba(26,23,20,0.7))' }} />
        <motion.div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <span className="section-tag">Contact & Reservations</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 300, color: '#fff', lineHeight: 1.1, marginTop: 16 }}>
            Get in <em style={{ color: '#D4AF6E', fontStyle: 'italic' }}>Touch</em>
          </h1>
        </motion.div>
      </section>

      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 }}>
          {/* Contact Info */}
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <span className="section-tag">Contact Information</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, fontWeight: 300, color: '#1A1714', lineHeight: 1.1, margin: '12px 0 32px' }}>
              We'd Love to <em style={{ color: '#B8965A', fontStyle: 'italic' }}>Hear From You</em>
            </h2>

            {/* Property contacts */}
            {[
              { name: 'Kuriftu Resort & Spa — Bishoftu', phone: '+251 221 110 555', email: 'bishoftu@kurifturesorts.com', address: 'Bishoftu (Debre Zeit), ~47 km SE of Addis Ababa' },
              { name: 'Kuriftu Resort & Spa — Bahir Dar', phone: '+251 582 200 777', email: 'bahirdar@kurifturesorts.com', address: 'Bahir Dar, on the shores of Lake Tana' },
              { name: 'Kuriftu Resort & Spa — Entoto', phone: '+251 116 673 333', email: 'entoto@kurifturesorts.com', address: 'Entoto Mountains, north of Addis Ababa' },
              { name: 'Kuriftu Water Park', phone: '+251 221 110 666', email: 'waterpark@kurifturesorts.com', address: 'Near Kuriftu Resort Bishoftu' },
              { name: 'African Village — Burayu (HQ)', phone: '+251 116 672 727', email: 'info@kurifturesorts.com', address: 'Gefersa Hills, Burayu, ~20 km W of Addis Ababa' },
            ].map((prop, i) => (
              <div key={i} style={{ marginBottom: 24, padding: '20px 0', borderBottom: i < 4 ? '0.5px solid #e5e0d6' : 'none' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 400, color: '#1A1714', marginBottom: 10 }}>{prop.name}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <MapPin size={14} color="#B8965A" />
                    <span style={{ fontSize: 13, color: '#7A7268', fontWeight: 300 }}>{prop.address}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Phone size={14} color="#B8965A" />
                    <span style={{ fontSize: 13, color: '#7A7268', fontWeight: 300 }}>{prop.phone}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Mail size={14} color="#B8965A" />
                    <span style={{ fontSize: 13, color: '#7A7268', fontWeight: 300 }}>{prop.email}</span>
                  </div>
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16 }}>
              <Clock size={14} color="#B8965A" />
              <span style={{ fontSize: 13, color: '#7A7268', fontWeight: 300 }}>Front Desk: 24/7 | Spa: 8 AM – 9 PM | Restaurants: 6:30 AM – 10:30 PM</span>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            {!submitted ? (
              <form onSubmit={handleSubmit} style={{ background: '#fff', border: '0.5px solid #e5e0d6', padding: '36px 32px' }}>
                <span className="section-tag">Send a Message</span>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, fontWeight: 300, color: '#1A1714', margin: '8px 0 28px' }}>
                  Make an <em style={{ color: '#B8965A', fontStyle: 'italic' }}>Inquiry</em>
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                  <div>
                    <label style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 6 }}>Full Name</label>
                    <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Your name" required />
                  </div>
                  <div>
                    <label style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 6 }}>Email</label>
                    <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="your@email.com" required />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                  <div>
                    <label style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 6 }}>Phone</label>
                    <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+251..." />
                  </div>
                  <div>
                    <label style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 6 }}>Property</label>
                    <select value={formData.property} onChange={e => setFormData({...formData, property: e.target.value})}>
                      <option value="general">General Inquiry</option>
                      <option value="bishoftu">Bishoftu</option>
                      <option value="bahirdar">Bahir Dar</option>
                      <option value="entoto">Entoto</option>
                      <option value="waterpark">Water Park</option>
                      <option value="africanvillage">African Village</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 6 }}>Subject</label>
                  <input type="text" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} placeholder="Reservation, event inquiry, feedback..." required />
                </div>

                <div style={{ marginBottom: 24 }}>
                  <label style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 6 }}>Message</label>
                  <textarea value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} placeholder="Tell us how we can help..." rows={5} required />
                </div>

                <button type="submit" className="btn-gold-filled" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Send size={14} /> SEND MESSAGE
                </button>
              </form>
            ) : (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                style={{ background: '#fff', border: '0.5px solid #e5e0d6', padding: '60px 32px', textAlign: 'center' }}>
                <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(184,150,90,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                  <Send size={24} color="#B8965A" />
                </div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, fontWeight: 300, color: '#1A1714', marginBottom: 12 }}>Message Sent!</h3>
                <p style={{ fontSize: 14, color: '#7A7268', fontWeight: 300, lineHeight: 1.7, marginBottom: 24 }}>
                  Thank you for reaching out. Our team will respond within 24 hours. For urgent inquiries, please call +251 116 672 727.
                </p>
                <button onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', phone: '', subject: '', message: '', property: 'general' }) }}
                  className="btn-gold">SEND ANOTHER</button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Map placeholder */}
      <section style={{ background: '#1A1714', padding: '80px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <span className="section-tag">Find Us</span>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 36, fontWeight: 300, color: '#fff', margin: '12px 0 20px' }}>
            Our <em style={{ color: '#D4AF6E', fontStyle: 'italic' }}>Locations</em>
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16, marginTop: 40 }}>
            {[
              { name: 'African Village', location: 'Gefersa Hills, Burayu', mapUrl: 'https://maps.google.com/?q=Gefersa+Hills+Burayu+Ethiopia' },
              { name: 'Bishoftu', location: 'Lake Bishoftu, Debre Zeit', mapUrl: 'https://maps.google.com/?q=Kuriftu+Resort+Bishoftu' },
              { name: 'Bahir Dar', location: 'Lake Tana, Bahir Dar', mapUrl: 'https://maps.google.com/?q=Bahir+Dar+Lake+Tana' },
              { name: 'Entoto', location: 'Entoto Mountains, Addis Ababa', mapUrl: 'https://maps.google.com/?q=Entoto+Mountains+Addis+Ababa' },
            ].map((loc, i) => (
              <a key={i} href={loc.mapUrl} target="_blank" rel="noopener noreferrer"
                style={{
                  background: '#2D2824', border: '0.5px solid rgba(184,150,90,0.15)', padding: '24px 20px',
                  textDecoration: 'none', transition: 'border-color 0.2s', display: 'block',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(184,150,90,0.4)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(184,150,90,0.15)'}
              >
                <MapPin size={20} color="#B8965A" style={{ marginBottom: 12 }} />
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, color: '#fff', marginBottom: 4 }}>{loc.name}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 300 }}>{loc.location}</div>
                <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#B8965A', marginTop: 12 }}>View on Map →</div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="footer-bottom" style={{ paddingTop: 0, borderTop: 'none' }}>
          <div className="footer-copy">© 2026 Kuriftu Resort & Spa. All rights reserved.</div>
          <div className="footer-powered">Powered by Kuriftu AI</div>
        </div>
      </footer>
    </div>
  )
}
