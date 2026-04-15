import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Star, ChevronRight } from 'lucide-react'
import { locations } from '../data/mockData'

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }
const stagger = { visible: { transition: { staggerChildren: 0.1 } } }

const locationDetails = {
  bishoftu: {
    name: 'Kuriftu Resort & Spa Bishoftu',
    tagline: 'Lakeside Luxury on the Crater',
    heroImage: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1920&q=80',
    description: 'Nestled along the shores of Lake Bishoftu, one of five stunning crater lakes in the Rift Valley, Kuriftu Resort & Spa Bishoftu offers an unparalleled lakeside luxury experience. With 68 beautifully appointed rooms and suites, world-class dining, a full-service spa, and breathtaking crater lake views, this is where Ethiopian natural beauty meets five-star hospitality.',
    address: 'Bishoftu (Debre Zeit), ~47 km southeast of Addis Ababa, Ethiopia',
    phone: '+251 221 110 555',
    email: 'bishoftu@kurifturesorts.com',
    rooms: 68,
    rating: 4.8,
    galleries: [
      { src: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80', label: 'Infinity Pool & Lake View' },
      { src: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80', label: 'Deluxe Suite Interior' },
      { src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80', label: 'The Crater Restaurant' },
      { src: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80', label: 'Lakeside Serenity Spa' },
      { src: 'https://images.unsplash.com/photo-1500463959177-e0869687df26?w=800&q=80', label: 'Lake Bishoftu at Dawn' },
      { src: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&q=80', label: 'Ethiopian Coffee Ceremony' },
    ],
    amenities: ['Infinity Pool', 'Indoor Pool', 'Spa & Wellness', '3 Restaurants', 'Bar & Lounge', 'Fitness Center', 'Boat Rides', 'Conference Hall', 'Gift Shop', 'Free WiFi', 'Airport Shuttle', 'Free Parking'],
    nearbyAttractions: ['Lake Bishoftu (crater lake)', 'Lake Hora Arsedi', 'Debre Zeit town center', 'Ethiopian Air Force Museum', 'Local markets and shops'],
  },
  bahirdar: {
    name: 'Kuriftu Resort & Spa Bahir Dar',
    tagline: 'Where the Blue Nile Begins',
    heroImage: 'https://images.unsplash.com/photo-1432405972618-c6b0cfba8673?w=1920&q=80',
    description: 'Located on the shores of Lake Tana, the largest lake in Ethiopia and the source of the Blue Nile, Kuriftu Resort & Spa Bahir Dar offers a unique blend of lakeside luxury and historical wonder. Explore ancient island monasteries, witness the magnificent Blue Nile Falls, and enjoy world-class hospitality in one of Ethiopia\'s most beautiful settings.',
    address: 'Bahir Dar, on the shores of Lake Tana, Ethiopia',
    phone: '+251 582 200 777',
    email: 'bahirdar@kurifturesorts.com',
    rooms: 56,
    rating: 4.7,
    galleries: [
      { src: 'https://images.unsplash.com/photo-1500463959177-e0869687df26?w=800&q=80', label: 'Lake Tana Panorama' },
      { src: 'https://images.unsplash.com/photo-1432405972618-c6b0cfba8673?w=800&q=80', label: 'Blue Nile Falls' },
      { src: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80', label: 'Lake View Suite' },
      { src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80', label: 'Blue Nile Restaurant' },
      { src: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=800&q=80', label: 'Birdwatching on Lake Tana' },
      { src: 'https://images.unsplash.com/photo-1572331165267-854da2b021b1?w=800&q=80', label: 'Resort Pool' },
    ],
    amenities: ['Lake View Rooms', 'Spa & Wellness', '2 Restaurants', 'Bar & Lounge', 'Boat Excursions', 'Fitness Center', 'Conference Facilities', 'Gift Shop', 'Free WiFi', 'Airport Shuttle', 'Free Parking'],
    nearbyAttractions: ['Lake Tana Monasteries (14th-16th century)', 'Blue Nile Falls (Tis Issat)', 'Bahir Dar Palace', 'Lake Tana papyrus boat rides', 'Local fish market'],
  },
  entoto: {
    name: 'Kuriftu Resort & Spa Entoto',
    tagline: 'Mountain Sanctuary of Peace',
    heroImage: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&q=80',
    description: 'Perched at 3,000 meters in the Entoto Mountains north of Addis Ababa, this mountain retreat is surrounded by fragrant eucalyptus forests and ancient Ethiopian churches. Cool mountain air, panoramic views of the capital below, and a forest spa create the perfect sanctuary for those seeking peace, history, and natural beauty.',
    address: 'Entoto Mountains, north of Addis Ababa, Ethiopia',
    phone: '+251 116 673 333',
    email: 'entoto@kurifturesorts.com',
    rooms: 42,
    rating: 4.9,
    galleries: [
      { src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80', label: 'Mountain Panorama' },
      { src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80', label: 'Eucalyptus Forest' },
      { src: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=800&q=80', label: 'Mountain View Suite' },
      { src: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80', label: 'The Summit Restaurant' },
      { src: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80', label: 'Forest Spa' },
      { src: 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=800&q=80', label: 'Sunset from Entoto' },
    ],
    amenities: ['Mountain View Rooms', 'Forest Spa & Wellness', 'Restaurant & Terrace', 'Fireside Lounge', 'Hiking Trails', 'Fitness Center', 'Yoga Sessions', 'Gift Shop', 'Free WiFi', 'Airport Shuttle', 'Free Parking'],
    nearbyAttractions: ['Entoto Maryam Church (1880s)', 'Entoto Kidane Mehret Church', 'Emperor Menelik II Palace ruins', 'Eucalyptus forest hiking trails', 'Panoramic viewpoint of Addis Ababa'],
  },
  waterpark: {
    name: 'Kuriftu Water Park',
    tagline: 'African Adventure Awaits',
    heroImage: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1920&q=80',
    description: 'An African-themed water adventure park near Kuriftu Resort Bishoftu, featuring thrilling water slides, a wave pool, lazy river, and dedicated children\'s splash zone. Perfect for families and thrill-seekers alike, with convenient dining options and private cabanas for a full day of fun.',
    address: 'Near Kuriftu Resort Bishoftu, Ethiopia',
    phone: '+251 221 110 666',
    email: 'waterpark@kurifturesorts.com',
    rooms: 0,
    rating: 4.6,
    galleries: [
      { src: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80', label: 'Water Slides' },
      { src: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&q=80', label: 'Wave Pool' },
      { src: 'https://images.unsplash.com/photo-1566140967404-b8b3932483f5?w=800&q=80', label: 'Kids Splash Zone' },
      { src: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=800&q=80', label: 'Poolside Loungers' },
    ],
    amenities: ['6 Water Slides', 'Wave Pool', 'Lazy River', 'Kids Splash Zone', 'Olympic Pool', 'Private Cabanas', 'Splash Café', 'Pool Bar', 'Snack Stands', 'Changing Rooms', 'Lockers', 'Free Parking'],
    nearbyAttractions: ['Kuriftu Resort Bishoftu (connected)', 'Lake Bishoftu', 'Debre Zeit town'],
  },
}

export default function LocationPage() {
  const { id } = useParams()
  const location = locationDetails[id]

  if (!location) {
    return (
      <div style={{ background: '#FAF7F2', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20 }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 48, fontWeight: 300, color: '#1A1714' }}>Location Not Found</h1>
        <Link to="/" className="btn-gold-filled">RETURN HOME</Link>
      </div>
    )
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
          <Link to="/dining">Dining</Link><Link to="/activities">Activities</Link>
          <Link to="/contact">Contact</Link>
          <Link className="nav-cta" to="/booking">Book Now</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ height: 560, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 70 }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${location.heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(26,23,20,0.4), rgba(26,23,20,0.7))' }} />
        <motion.div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 40px' }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <span className="section-tag">Kuriftu Property</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 300, color: '#fff', lineHeight: 1.1, marginTop: 16 }}>
            {location.name.split(' — ').length > 1 ? (
              <>Kuriftu Resort &amp; Spa — <em style={{ color: '#D4AF6E', fontStyle: 'italic' }}>{location.name.split(' — ')[1]}</em></>
            ) : (
              <>{location.name}</>
            )}
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', maxWidth: 600, margin: '20px auto 0', fontWeight: 300, lineHeight: 1.8 }}>
            {location.tagline}
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 32 }}>
            <Link className="btn-primary" to="/booking">Book Now</Link>
            <a className="btn-outline" href={`tel:${location.phone}`}>Call Us</a>
          </div>
        </motion.div>
      </section>

      {/* Overview */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 60, alignItems: 'start' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="section-tag">Overview</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, fontWeight: 300, color: '#1A1714', lineHeight: 1.2, margin: '12px 0 24px' }}>
              {location.tagline}
            </h2>
            <p style={{ fontSize: 15, color: '#7A7268', lineHeight: 1.9, fontWeight: 300 }}>{location.description}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
            style={{ background: '#fff', border: '0.5px solid #e5e0d6', padding: '28px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Star size={16} color="#B8965A" fill="#B8965A" />
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: 24, color: '#B8965A' }}>{location.rating}</span>
            </div>
            {location.rooms > 0 && (
              <div style={{ marginBottom: 12 }}>
                <span style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268' }}>Rooms & Suites</span>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 28, color: '#1A1714', fontWeight: 300 }}>{location.rooms}</div>
              </div>
            )}
            <div style={{ borderTop: '0.5px solid #e5e0d6', paddingTop: 16, marginTop: 16 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                <MapPin size={14} color="#B8965A" style={{ marginTop: 2, flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: '#7A7268', fontWeight: 300 }}>{location.address}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <Phone size={14} color="#B8965A" />
                <span style={{ fontSize: 12, color: '#7A7268', fontWeight: 300 }}>{location.phone}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Mail size={14} color="#B8965A" />
                <span style={{ fontSize: 12, color: '#7A7268', fontWeight: 300 }}>{location.email}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Gallery */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="section-tag">Gallery</span>
          <h2 className="section-title" style={{ marginTop: 12 }}>Explore <em>{location.name.split(' — ')[1] || location.name}</em></h2>
        </div>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
          {location.galleries.map((img, i) => (
            <motion.div key={i} variants={fadeUp} style={{ position: 'relative', overflow: 'hidden' }}>
              <motion.img src={img.src} alt={img.label} loading="lazy"
                style={{ width: '100%', height: 220, objectFit: 'cover' }}
                whileHover={{ scale: 1.08 }} transition={{ duration: 0.6 }}
              />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px 16px 12px', background: 'linear-gradient(transparent, rgba(0,0,0,0.6))' }}>
                <span style={{ fontSize: 10, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.85)' }}>{img.label}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Amenities */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span className="section-tag">Amenities</span>
          <h2 className="section-title" style={{ marginTop: 12 }}>What We <em>Offer</em></h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 2 }}>
          {location.amenities.map((a, i) => (
            <div key={i} style={{ background: '#fff', padding: '20px 16px', textAlign: 'center', border: '0.5px solid #e5e0d6', fontSize: 13, color: '#1A1714', fontWeight: 300 }}>
              {a}
            </div>
          ))}
        </div>
      </section>

      {/* Nearby Attractions */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          <div>
            <span className="section-tag">Explore</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, fontWeight: 300, color: '#1A1714', lineHeight: 1.2, margin: '12px 0 24px' }}>
              Nearby <em style={{ color: '#B8965A', fontStyle: 'italic' }}>Attractions</em>
            </h2>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {location.nearbyAttractions.map((attr, i) => (
                <li key={i} style={{ padding: '10px 0', borderBottom: '0.5px solid #e5e0d6', fontSize: 14, color: '#555', fontWeight: 300, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ChevronRight size={14} color="#B8965A" /> {attr}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <img src={location.galleries[0]?.src} alt={location.name} style={{ width: '100%', height: 320, objectFit: 'cover', border: '0.5px solid #e5e0d6' }} />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="lp-cta" style={{ padding: '100px 24px' }}>
        <div className="cta-inner">
          <span className="cta-tag">Ready to Visit?</span>
          <h2 className="cta-title">Book Your Stay at <em>{location.name.split(' — ')[1] || location.name}</em></h2>
          <p className="cta-desc">{location.tagline}. Experience world-class hospitality in one of Ethiopia's most beautiful settings.</p>
          <div className="cta-btns">
            <Link className="btn-primary" to="/booking">Reserve Now</Link>
            <a className="btn-outline" href={`mailto:${location.email}`}>Email Us</a>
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
