import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }
const stagger = { visible: { transition: { staggerChildren: 0.1 } } }

const activities = [
  { name: 'Traditional Coffee Ceremony', description: 'Experience Ethiopia\'s most beloved ritual. Watch as green beans are roasted, ground, and brewed before your eyes in a traditional clay pot (jebena). Daily at 9 AM and 4 PM.', price: 'Complimentary', image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&q=80', category: 'Cultural' },
  { name: 'Ethiopian Cooking Class', description: 'Learn to prepare authentic dishes like injera, doro wot, and tibs with our head chef. Take home recipes and spice blends. Saturdays, includes lunch.', price: 'ETB 1,500/person', image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&q=80', category: 'Cultural' },
  { name: 'African Art Workshop', description: 'Create your own masterpiece with guidance from local artisans. Painting, beadwork, and pottery workshops available throughout the week.', price: 'ETB 800/person', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80', category: 'Cultural' },
  { name: 'Cultural Dance Performance', description: 'Traditional Ethiopian dances from various regions performed by our cultural troupe. Friday and Saturday evenings at the outdoor amphitheater.', price: 'Complimentary', image: 'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=800&q=80', category: 'Cultural' },
  { name: 'Lake Bishoftu Boat Ride', description: 'Cruise across the stunning crater lake on a traditional pasha boat. Enjoy panoramic views of the surrounding hills and wildlife.', price: 'Complimentary', image: 'https://images.unsplash.com/photo-1500463959177-e0869687df26?w=800&q=80', category: 'Nature', location: 'Bishoftu' },
  { name: 'Lake Tana Monastery Tour', description: 'Visit ancient 14th-16th century island churches on Lake Tana, home to remarkable religious art and manuscripts. Full-day excursion with guide.', price: 'ETB 2,500/person', image: 'https://images.unsplash.com/photo-1432405972618-c6b0cfba8673?w=800&q=80', category: 'Nature', location: 'Bahir Dar' },
  { name: 'Blue Nile Falls Excursion', description: 'Visit the magnificent Tis Issat ("Smoking Water") falls on the Blue Nile. Includes transportation, guide, and packed lunch. Half-day trip.', price: 'ETB 3,000/person', image: 'https://images.unsplash.com/photo-1432405972618-c6b0cfba8673?w=800&q=80', category: 'Nature', location: 'Bahir Dar' },
  { name: 'Entoto Forest Hiking', description: 'Guided hikes through eucalyptus forests at 3,000m elevation. Visit historic churches, enjoy panoramic views of Addis Ababa. Various difficulty levels.', price: 'ETB 1,000/person', image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80', category: 'Nature', location: 'Entoto' },
  { name: 'Birdwatching Tour', description: 'Ethiopia has 860+ bird species. Our expert guides lead early morning tours to spot endemic and migratory birds. Binoculars provided.', price: 'ETB 1,200/person', image: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=800&q=80', category: 'Nature' },
  { name: 'Kayaking on the Lake', description: 'Paddle across the serene crater lake on a guided kayaking excursion. All equipment provided. Suitable for beginners and experienced kayakers.', price: 'ETB 500/person', image: 'https://images.unsplash.com/photo-1500463959177-e0869687df26?w=800&q=80', category: 'Adventure', location: 'Bishoftu' },
  { name: 'Sunset Garden Walk', description: 'A guided evening stroll through our lush garden pathways as the sun sets over the Ethiopian landscape. Includes a stop at the cultural pavilion.', price: 'Complimentary', image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&q=80', category: 'Wellness' },
  { name: 'Sunrise Yoga', description: 'Start your day with a rejuvenating yoga session on the garden terrace overlooking the landscape. Daily at 7:00 AM. All levels welcome.', price: 'Complimentary', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80', category: 'Wellness' },
  { name: 'Storytelling by the Fire', description: 'Gather around the fire pit for traditional Ethiopian storytelling, music, and stargazing. Evening entertainment for all ages.', price: 'Complimentary', image: 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=800&q=80', category: 'Cultural' },
]

import { useState } from 'react'

export default function ActivitiesPage() {
  const [categoryFilter, setCategoryFilter] = useState('all')
  const categories = ['all', 'Cultural', 'Nature', 'Adventure', 'Wellness']

  const filtered = categoryFilter === 'all' ? activities : activities.filter(a => a.category === categoryFilter)

  return (
    <div style={{ background: '#FAF7F2', minHeight: '100vh' }}>
      <nav className="lp-nav">
        <Link className="nav-logo" to="/">
          <div className="nav-logo-mark">K</div>
          <div className="nav-logo-text"><div className="brand">Kuriftu</div><div className="sub">Resort & Spa</div></div>
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link><Link to="/rooms">Rooms</Link><Link to="/spa">Spa</Link>
          <Link to="/dining">Dining</Link><Link to="/gallery">Gallery</Link><Link to="/contact">Contact</Link>
          <Link className="nav-cta" to="/booking">Book Now</Link>
        </div>
      </nav>

      <section style={{ height: 480, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 70 }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1920&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(26,23,20,0.5), rgba(26,23,20,0.7))' }} />
        <motion.div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 40px' }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <span className="section-tag">Activities & Experiences</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 300, color: '#fff', lineHeight: 1.1, marginTop: 16 }}>
            Beyond <em style={{ color: '#D4AF6E', fontStyle: 'italic' }}>Ordinary Stays</em>
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', maxWidth: 600, margin: '20px auto 0', fontWeight: 300, lineHeight: 1.8 }}>
            Curated experiences that connect you with Ethiopian culture, nature, and wellness.
          </p>
        </motion.div>
      </section>

      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px 0' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 48 }}>
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategoryFilter(cat)}
              style={{
                padding: '8px 20px', border: categoryFilter === cat ? '1px solid #B8965A' : '1px solid #e5e0d6',
                background: categoryFilter === cat ? '#B8965A' : '#fff', color: categoryFilter === cat ? '#1A1714' : '#7A7268',
                fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.2s',
              }}>
              {cat === 'all' ? 'All Activities' : cat}
            </button>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 80px' }}>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 24 }}>
          {filtered.map((a, i) => (
            <motion.div key={i} variants={fadeUp} whileHover={{ y: -4 }}
              style={{ background: '#fff', border: '0.5px solid #e5e0d6', overflow: 'hidden', transition: 'transform 0.3s' }}>
              <div style={{ position: 'relative', overflow: 'hidden' }}>
                <motion.img src={a.image} alt={a.name} loading="lazy"
                  style={{ width: '100%', height: 220, objectFit: 'cover' }}
                  whileHover={{ scale: 1.06 }} transition={{ duration: 0.6 }}
                />
                <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: 8 }}>
                  <span style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)', background: 'rgba(0,0,0,0.4)', padding: '5px 12px', borderLeft: '2px solid #B8965A' }}>
                    {a.category}
                  </span>
                  {a.location && (
                    <span style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)', background: 'rgba(0,0,0,0.4)', padding: '5px 12px' }}>
                      {a.location}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ padding: '24px 28px 28px' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 400, color: '#1A1714', marginBottom: 10 }}>{a.name}</h3>
                <p style={{ fontSize: 13, color: '#7A7268', lineHeight: 1.8, marginBottom: 16, fontWeight: 300 }}>{a.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: 18, color: '#B8965A' }}>{a.price}</span>
                  <Link to="/booking" className="villa-book" style={{ textDecoration: 'none', fontSize: 10 }}>Reserve →</Link>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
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
