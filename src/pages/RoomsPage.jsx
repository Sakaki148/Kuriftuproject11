import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Users, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { rooms, locations } from '../data/mockData'
import { openKuriftuChat } from '../lib/openChat'

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }
const stagger = { visible: { transition: { staggerChildren: 0.1 } } }

const allRoomTypes = [
  { type: 'Standard Room', location: 'Bishoftu', price: '5,500', maxGuests: 2, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80', description: 'Comfortable lake-view room with king bed, en-suite bathroom, WiFi, AC, minibar, and private balcony.', amenities: ['WiFi', 'AC', 'Minibar', 'Lake View', 'Balcony'] },
  { type: 'Deluxe Room', location: 'Bishoftu', price: '7,500', maxGuests: 2, image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80', description: 'Premium lake-view room with separate seating area, rain shower, soaking tub, and premium toiletries.', amenities: ['WiFi', 'AC', 'Soaking Tub', 'Rain Shower', 'Lake View', 'Seating Area'] },
  { type: 'Executive Suite', location: 'Bishoftu', price: '11,000', maxGuests: 3, image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80', description: 'Panoramic lake views, living room, private terrace, jacuzzi, fireplace, and personal butler service.', amenities: ['WiFi', 'Jacuzzi', 'Fireplace', 'Butler', 'Panoramic View', 'Terrace'] },
  { type: 'Presidential Suite', location: 'Bishoftu', price: '18,000', maxGuests: 4, image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80', description: 'Two bedrooms, private infinity plunge pool, full kitchen, dining room, private garden, and 24/7 butler.', amenities: ['Private Pool', 'Kitchen', 'Butler', 'Garden', '2 Bedrooms', 'Dining Room'] },
  { type: 'Deluxe Suite', location: 'African Village', price: '8,500', maxGuests: 2, image: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=800&q=80', description: 'Handcrafted tukul-inspired villa with private garden patio, fireplace, rain shower, and soaking tub.', amenities: ['WiFi', 'Fireplace', 'Garden', 'Rain Shower', 'Soaking Tub', 'African Art'] },
  { type: 'Family Suite', location: 'African Village', price: '12,000', maxGuests: 4, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80', description: 'Spacious family villa with separate children\'s area, additional bathroom, larger garden patio, and kids welcome pack.', amenities: ['WiFi', 'Fireplace', 'Garden', 'Twin Beds', 'Living Area', 'Kids Pack'] },
  { type: 'Mountain View Room', location: 'Entoto', price: '6,000', maxGuests: 2, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80', description: 'King bed with mountain views, private fireplace, en-suite bathroom, WiFi, and cool mountain air.', amenities: ['WiFi', 'Fireplace', 'Mountain View', 'AC', 'Minibar'] },
  { type: 'Deluxe Forest Room', location: 'Entoto', price: '8,000', maxGuests: 2, image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80', description: 'Forest views, king bed, private balcony overlooking eucalyptus canopy, rain shower, and soaking tub.', amenities: ['WiFi', 'Forest View', 'Balcony', 'Rain Shower', 'Soaking Tub'] },
  { type: 'Executive Mountain Suite', location: 'Entoto', price: '12,000', maxGuests: 3, image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80', description: 'Panoramic mountain views, living room, private terrace, jacuzzi, and fireplace at 3,000m elevation.', amenities: ['WiFi', 'Jacuzzi', 'Panoramic View', 'Terrace', 'Fireplace'] },
  { type: 'Lake View Room', location: 'Bahir Dar', price: '5,000', maxGuests: 2, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80', description: 'Garden or lake view, king bed, en-suite bathroom, WiFi, AC, minibar, and balcony overlooking Lake Tana.', amenities: ['WiFi', 'AC', 'Minibar', 'Lake View', 'Balcony'] },
  { type: 'Deluxe Lake Room', location: 'Bahir Dar', price: '7,000', maxGuests: 2, image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80', description: 'Premium Lake Tana views, king bed, seating area, rain shower, soaking tub, and private balcony.', amenities: ['WiFi', 'AC', 'Soaking Tub', 'Rain Shower', 'Lake View', 'Balcony'] },
]

export default function RoomsPage() {
  const [locationFilter, setLocationFilter] = useState('all')
  const [priceSort, setPriceSort] = useState('default')

  const filtered = allRoomTypes.filter(r => {
    if (locationFilter === 'all') return true
    return r.location.toLowerCase().replace(' ', '') === locationFilter
  })

  const sorted = [...filtered].sort((a, b) => {
    if (priceSort === 'low') return parseInt(a.price.replace(',', '')) - parseInt(b.price.replace(',', ''))
    if (priceSort === 'high') return parseInt(b.price.replace(',', '')) - parseInt(a.price.replace(',', ''))
    return 0
  })

  return (
    <div style={{ background: '#FAF7F2', minHeight: '100vh' }}>
      {/* Nav */}
      <nav className="lp-nav">
        <Link className="nav-logo" to="/">
          <div className="nav-logo-mark">K</div>
          <div className="nav-logo-text">
            <div className="brand">Kuriftu</div>
            <div className="sub">Resort & Spa</div>
          </div>
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/spa">Spa</Link>
          <Link to="/dining">Dining</Link>
          <Link to="/activities">Activities</Link>
          <Link to="/gallery">Gallery</Link>
          <Link to="/contact">Contact</Link>
          <Link className="nav-cta" to="/booking">Book Now</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ height: 480, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 70 }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1920&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(26,23,20,0.5), rgba(26,23,20,0.7))' }} />
        <motion.div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 40px' }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <span className="section-tag">Rooms & Suites</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 300, color: '#fff', lineHeight: 1.1, marginTop: 16 }}>
            Find Your <em style={{ color: '#D4AF6E', fontStyle: 'italic' }}>Perfect Retreat</em>
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', maxWidth: 600, margin: '20px auto 0', fontWeight: 300, lineHeight: 1.8 }}>
            From lakeside suites to mountain sanctuaries — discover accommodations across all Kuriftu properties.
          </p>
        </motion.div>
      </section>

      {/* Filters */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 0' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 40 }}>
          {['all', 'bishoftu', 'africanvillage', 'bahirdar', 'entoto'].map(loc => (
            <button
              key={loc}
              onClick={() => setLocationFilter(loc)}
              style={{
                padding: '8px 20px', border: locationFilter === loc ? '1px solid #B8965A' : '1px solid #e5e0d6',
                background: locationFilter === loc ? '#B8965A' : '#fff', color: locationFilter === loc ? '#1A1714' : '#7A7268',
                fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'var(--font-sans)',
                transition: 'all 0.2s',
              }}
            >
              {loc === 'all' ? 'All Locations' : loc === 'africanvillage' ? 'African Village' : loc.charAt(0).toUpperCase() + loc.slice(1)}
            </button>
          ))}
          <select
            value={priceSort}
            onChange={(e) => setPriceSort(e.target.value)}
            className="select-styled"
            style={{ marginLeft: 'auto' }}
          >
            <option value="default">Sort by Default</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>
      </section>

      {/* Room Grid */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 80px' }}>
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 24 }}
        >
          {sorted.map((room, i) => (
            <motion.div key={i} variants={fadeUp} transition={{ duration: 0.5 }}
              whileHover={{ y: -4 }} style={{ background: '#fff', border: '0.5px solid #e5e0d6', overflow: 'hidden', transition: 'transform 0.3s, box-shadow 0.3s', cursor: 'default' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.08)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
            >
              <div style={{ position: 'relative', overflow: 'hidden' }}>
                <motion.img src={room.image} alt={room.type} loading="lazy"
                  style={{ width: '100%', height: 260, objectFit: 'cover' }}
                  whileHover={{ scale: 1.05 }} transition={{ duration: 0.6 }}
                />
                <div style={{ position: 'absolute', top: 16, left: 16, fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)', background: 'rgba(0,0,0,0.4)', padding: '5px 12px', borderLeft: '2px solid #B8965A' }}>
                  {room.location}
                </div>
              </div>
              <div style={{ padding: '24px 28px 28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 400, color: '#1A1714' }}>{room.type}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Users size={14} color="#7A7268" />
                    <span style={{ fontSize: 12, color: '#7A7268' }}>Up to {room.maxGuests}</span>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: '#7A7268', lineHeight: 1.8, marginBottom: 16, fontWeight: 300 }}>{room.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                  {room.amenities.slice(0, 4).map((a, j) => (
                    <span key={j} style={{ fontSize: 9, padding: '3px 8px', background: '#F5F0E8', color: '#7A7268', letterSpacing: '0.08em' }}>{a}</span>
                  ))}
                  {room.amenities.length > 4 && (
                    <span style={{ fontSize: 9, padding: '3px 8px', color: '#B8965A' }}>+{room.amenities.length - 4} more</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, color: '#B8965A' }}>
                    ETB {room.price} <span style={{ fontSize: 12, color: '#7A7268', fontFamily: 'var(--font-sans)', fontWeight: 300 }}>/ night</span>
                  </div>
                  <Link to="/booking" className="villa-book" style={{ textDecoration: 'none' }}>Book →</Link>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="lp-cta" style={{ padding: '100px 24px' }}>
        <div className="cta-inner">
          <span className="cta-tag">Need Help Choosing?</span>
          <h2 className="cta-title">Chat with Our <em>AI Concierge</em></h2>
          <p className="cta-desc">Let our intelligent concierge match you with the perfect room based on your preferences and occasion.</p>
          <div className="cta-btns">
            <Link className="btn-primary" to="/booking">Book Now</Link>
            <button type="button" className="btn-outline" onClick={openKuriftuChat}>AI Concierge</button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="lp-footer">
        <div className="footer-bottom" style={{ paddingTop: 0, borderTop: 'none' }}>
          <div className="footer-copy">© 2026 Kuriftu Resort & Spa. All rights reserved.</div>
          <div className="footer-powered">Powered by Kuriftu AI</div>
        </div>
      </footer>
    </div>
  )
}
