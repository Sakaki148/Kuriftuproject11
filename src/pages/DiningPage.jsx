import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { restaurants } from '../data/mockData'

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }
const stagger = { visible: { transition: { staggerChildren: 0.1 } } }

const menuHighlights = [
  { category: 'Ethiopian Traditional', items: ['Doro Wot (Chicken Stew) — ETB 650', 'Kitfo (Minced Raw Beef) — ETB 750', 'Tibs (Sautéed Meat) — ETB 600', 'Injera Platter (Mixed) — ETB 550', 'Shiro (Chickpea Stew) — ETB 350'] },
  { category: 'International & Fusion', items: ['Grilled Lake Fish — ETB 850', 'African BBQ Platter — ETB 950', 'Mushroom Risotto — ETB 700', 'Pan-Seared Salmon — ETB 900', 'Mediterranean Salad — ETB 450'] },
  { category: 'Beverages', items: ['Ethiopian Coffee Ceremony — Complimentary', 'Fresh Juice Selection — ETB 150', 'Kuriftu Sunset Cocktail — ETB 350', 'Ethiopian Honey Wine — ETB 280', 'St. George Beer — ETB 120'] },
  { category: 'Desserts', items: ['Ethiopian Honey Cake — ETB 300', 'Tropical Fruit Platter — ETB 250', 'Chocolate Fondant — ETB 400', 'Traditional Ambasha Bread — ETB 150', 'Ice Cream Selection — ETB 200'] },
]

export default function DiningPage() {
  return (
    <div style={{ background: '#FAF7F2', minHeight: '100vh' }}>
      <nav className="lp-nav">
        <Link className="nav-logo" to="/">
          <div className="nav-logo-mark">K</div>
          <div className="nav-logo-text"><div className="brand">Kuriftu</div><div className="sub">Resort & Spa</div></div>
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link><Link to="/rooms">Rooms</Link><Link to="/spa">Spa</Link>
          <Link to="/activities">Activities</Link><Link to="/gallery">Gallery</Link><Link to="/contact">Contact</Link>
          <Link className="nav-cta" to="/booking">Book Now</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ height: 480, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 70 }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(26,23,20,0.5), rgba(26,23,20,0.7))' }} />
        <motion.div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 40px' }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <span className="section-tag">Dining & Restaurants</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 300, color: '#fff', lineHeight: 1.1, marginTop: 16 }}>
            A <em style={{ color: '#D4AF6E', fontStyle: 'italic' }}>Culinary Journey</em>
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', maxWidth: 600, margin: '20px auto 0', fontWeight: 300, lineHeight: 1.8 }}>
            From authentic Ethiopian flavors to international fusion cuisine — every meal is a celebration.
          </p>
        </motion.div>
      </section>

      {/* Restaurants */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <span className="section-tag">Our Restaurants</span>
          <h2 className="section-title" style={{ marginTop: 12 }}>Where <em>Flavor Meets Culture</em></h2>
        </div>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
          {restaurants.map((r, i) => (
            <motion.div key={i} variants={fadeUp} whileHover={{ y: -4 }}
              style={{ background: '#fff', border: '0.5px solid #e5e0d6', overflow: 'hidden', transition: 'transform 0.3s' }}>
              <div style={{ position: 'relative', overflow: 'hidden' }}>
                <motion.img src={r.image} alt={r.name} loading="lazy"
                  style={{ width: '100%', height: 220, objectFit: 'cover' }}
                  whileHover={{ scale: 1.06 }} transition={{ duration: 0.6 }}
                />
                <div style={{ position: 'absolute', top: 16, left: 16, fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)', background: 'rgba(0,0,0,0.4)', padding: '5px 12px', borderLeft: '2px solid #B8965A' }}>
                  {r.location}
                </div>
              </div>
              <div style={{ padding: '24px 24px 28px' }}>
                <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#B8965A', marginBottom: 8 }}>{r.type}</div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 400, color: '#1A1714', marginBottom: 8 }}>{r.name}</h3>
                <p style={{ fontSize: 13, color: '#7A7268', lineHeight: 1.7, marginBottom: 12, fontWeight: 300 }}>{r.cuisine}</p>
                <p style={{ fontSize: 11, color: '#B8965A', letterSpacing: '0.03em', marginBottom: 8 }}>{r.hours}</p>
                <p style={{ fontSize: 12, color: '#7A7268', fontStyle: 'italic' }}>Signature: {r.signature}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Menu Highlights */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <span className="section-tag">Menu Highlights</span>
          <h2 className="section-title" style={{ marginTop: 12 }}>Taste of <em>Ethiopia & Beyond</em></h2>
        </div>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
          {menuHighlights.map((cat, i) => (
            <motion.div key={i} variants={fadeUp}
              style={{ background: '#fff', border: '0.5px solid #e5e0d6', padding: '28px 24px' }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 400, color: '#1A1714', marginBottom: 20, paddingBottom: 16, borderBottom: '0.5px solid #e5e0d6' }}>
                {cat.category}
              </h3>
              {cat.items.map((item, j) => (
                <div key={j} style={{ padding: '10px 0', borderBottom: j < cat.items.length - 1 ? '0.5px solid #f5f0e8' : 'none', fontSize: 13, color: '#555', fontWeight: 300, display: 'flex', justifyContent: 'space-between' }}>
                  <span>{item.split(' — ')[0]}</span>
                  <span style={{ color: '#B8965A', fontFamily: 'var(--font-serif)', fontSize: 15 }}>{item.split(' — ')[1]}</span>
                </div>
              ))}
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Coffee Ceremony */}
      <section style={{ background: '#1A1714', padding: '100px 24px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <img src="https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&q=80" alt="Coffee Ceremony"
              style={{ width: '100%', height: 320, objectFit: 'cover', border: '0.5px solid rgba(184,150,90,0.2)' }} />
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <span className="section-tag">Ethiopian Tradition</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 36, fontWeight: 300, color: '#fff', lineHeight: 1.1, margin: '12px 0 20px' }}>
              The <em style={{ color: '#D4AF6E', fontStyle: 'italic' }}>Coffee Ceremony</em>
            </h2>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.5)', lineHeight: 1.9, fontWeight: 300, marginBottom: 20 }}>
              Experience Ethiopia's most cherished tradition. Our daily coffee ceremonies at 9:00 AM and 4:00 PM feature premium single-origin beans from Yirgacheffe and Sidama, roasted before your eyes in the cultural pavilion.
            </p>
            <p style={{ fontSize: 13, color: 'rgba(184,150,90,0.7)', letterSpacing: '0.1em' }}>Complimentary for all guests · Daily at 9 AM & 4 PM</p>
          </motion.div>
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
