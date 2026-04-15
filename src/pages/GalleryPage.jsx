import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { galleryImages } from '../data/mockData'
import { useState } from 'react'

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }
const stagger = { visible: { transition: { staggerChildren: 0.08 } } }

const categories = ['all', 'rooms', 'spa', 'pools', 'dining', 'scenic', 'events', 'resort', 'waterpark', 'nature', 'amenities', 'culture']
const locations = ['all', 'bishoftu', 'bahirdar', 'entoto', 'waterpark']

export default function GalleryPage() {
  const [catFilter, setCatFilter] = useState('all')
  const [locFilter, setLocFilter] = useState('all')
  const [lightboxImg, setLightboxImg] = useState(null)

  const filtered = galleryImages.filter(img => {
    if (catFilter !== 'all' && img.category !== catFilter) return false
    if (locFilter !== 'all' && img.location !== locFilter && img.location !== 'all') return false
    return true
  })

  return (
    <div style={{ background: '#FAF7F2', minHeight: '100vh' }}>
      <nav className="lp-nav">
        <Link className="nav-logo" to="/">
          <div className="nav-logo-mark">K</div>
          <div className="nav-logo-text"><div className="brand">Kuriftu</div><div className="sub">Resort & Spa</div></div>
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link><Link to="/rooms">Rooms</Link><Link to="/spa">Spa</Link>
          <Link to="/dining">Dining</Link><Link to="/activities">Activities</Link><Link to="/contact">Contact</Link>
          <Link className="nav-cta" to="/booking">Book Now</Link>
        </div>
      </nav>

      <section style={{ height: 400, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 70 }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(26,23,20,0.5), rgba(26,23,20,0.7))' }} />
        <motion.div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <span className="section-tag">Photo Gallery</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 300, color: '#fff', lineHeight: 1.1, marginTop: 16 }}>
            Visual <em style={{ color: '#D4AF6E', fontStyle: 'italic' }}>Journey</em>
          </h1>
        </motion.div>
      </section>

      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 0' }}>
        {/* Location Filter */}
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 8, display: 'block' }}>Location</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {locations.map(loc => (
              <button key={loc} onClick={() => setLocFilter(loc)}
                style={{
                  padding: '6px 16px', border: locFilter === loc ? '1px solid #B8965A' : '1px solid #e5e0d6',
                  background: locFilter === loc ? '#B8965A' : '#fff', color: locFilter === loc ? '#1A1714' : '#7A7268',
                  fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.2s',
                }}>
                {loc === 'all' ? 'All' : loc.charAt(0).toUpperCase() + loc.slice(1)}
              </button>
            ))}
          </div>
        </div>
        {/* Category Filter */}
        <div style={{ marginBottom: 40 }}>
          <span style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 8, display: 'block' }}>Category</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => setCatFilter(cat)}
                style={{
                  padding: '6px 16px', border: catFilter === cat ? '1px solid #B8965A' : '1px solid #e5e0d6',
                  background: catFilter === cat ? '#B8965A' : '#fff', color: catFilter === cat ? '#1A1714' : '#7A7268',
                  fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.2s',
                }}>
                {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 80px' }}>
        <p style={{ fontSize: 12, color: '#7A7268', marginBottom: 24 }}>{filtered.length} images</p>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 4 }}>
          {filtered.map((img, i) => (
            <motion.div key={i} variants={fadeUp} style={{ position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
              onClick={() => setLightboxImg(img)}>
              <motion.img src={img.src} alt={img.label} loading="lazy"
                style={{ width: '100%', height: 240, objectFit: 'cover', display: 'block' }}
                whileHover={{ scale: 1.08 }} transition={{ duration: 0.6 }}
              />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '24px 16px 12px', background: 'linear-gradient(transparent, rgba(0,0,0,0.6))' }}>
                <span style={{ fontSize: 11, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.9)' }}>{img.label}</span>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <span style={{ fontSize: 8, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)' }}>{img.category}</span>
                  {img.location !== 'all' && <span style={{ fontSize: 8, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(184,150,90,0.6)' }}>{img.location}</span>}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Lightbox */}
      {lightboxImg && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={() => setLightboxImg(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 40,
          }}>
          <motion.img initial={{ scale: 0.9 }} animate={{ scale: 1 }}
            src={lightboxImg.src} alt={lightboxImg.label}
            style={{ maxWidth: '90%', maxHeight: '80vh', objectFit: 'contain' }} />
          <div style={{ position: 'absolute', bottom: 40, left: 0, right: 0, textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: 20, color: '#fff', marginBottom: 4 }}>{lightboxImg.label}</p>
            <p style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(184,150,90,0.6)' }}>{lightboxImg.category} · {lightboxImg.location}</p>
          </div>
        </motion.div>
      )}

      <footer className="lp-footer">
        <div className="footer-bottom" style={{ paddingTop: 0, borderTop: 'none' }}>
          <div className="footer-copy">© 2026 Kuriftu Resort & Spa. All rights reserved.</div>
          <div className="footer-powered">Powered by Kuriftu AI</div>
        </div>
      </footer>
    </div>
  )
}
