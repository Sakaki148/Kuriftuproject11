import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Phone, Mail, BrainCircuit, Users, BarChart3, SmilePlus, LayoutGrid, Settings, Menu, X } from 'lucide-react'
import { locations } from '../data/mockData'
import useStore from '../store/useStore'
import { signOut } from '../lib/authService'
import { openKuriftuChat } from '../lib/openChat'
import { useState, useEffect } from 'react'

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }
const stagger = { visible: { transition: { staggerChildren: 0.12 } } }

const AI_CARDS = [
  { tag: 'Guest Experience', icon: Users, title: 'Kuriftu Concierge', body: 'Your personal in-app guide. Ask about stays, spa, dining, loyalty, and local culture — or open the chat from any page.' },
  { tag: 'Operations', icon: BarChart3, title: 'Operational Insights', body: 'Dashboard visibility across reservations, inventory, and guest feedback so leadership can spot trends and respond quickly.' },
  { tag: 'Revenue', icon: BarChart3, title: 'Dynamic Pricing', body: 'Real-time pricing optimization that considers demand, seasons, local events, and market conditions to maximize revenue.' },
  { tag: 'Guest Experience', icon: SmilePlus, title: 'Sentiment Analysis', body: 'AI-powered review analysis that identifies guest satisfaction trends and generates actionable improvement suggestions.' },
  { tag: 'Operations', icon: LayoutGrid, title: 'Smart Room Allocation', body: 'Intelligent room matching based on guest preferences, occasion, party size, and historical data for the perfect stay.' },
  { tag: 'Operations', icon: Settings, title: 'Predictive Inventory', body: 'Proactive supply management with AI-driven forecasting to prevent stockouts and reduce waste across the resort.' },
]

const VILLAS = [
  { id: 'V-101', name: 'Kuriftu Deluxe Suite', desc: 'An intimate earth-toned villa with garden paths, city views, and a private fireplace. Perfect for couples seeking serenity.', price: '8,500', rating: '4.8', img: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80' },
  { id: 'V-102', name: 'Kuriftu Heritage Suite', desc: 'A beautifully appointed villa blending traditional African heritage with modern luxury. Enjoy garden views from your private terrace.', price: '8,500', rating: '4.7', img: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80' },
  { id: 'V-103', name: 'Kuriftu Panorama Suite', desc: 'A sanctuary of calm with panoramic views. Decorated with authentic African art and equipped with every modern luxury.', price: '9,000', rating: '4.9', img: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=800&q=80' },
]

const AMENITIES = [
  { icon: '✦', name: 'Luxury Spa', desc: 'Full-service wellness center with traditional and modern treatments' },
  { icon: '◈', name: 'Infinity Pool', desc: 'Stunning pools with lake, garden, and mountain views' },
  { icon: '⊹', name: 'Fine Dining', desc: 'African, Ethiopian & international cuisine by expert chefs' },
  { icon: '◇', name: 'Fitness Center', desc: 'State-of-the-art gym with personal training options' },
  { icon: '∿', name: 'High-Speed WiFi', desc: '25+ Mbps complimentary WiFi throughout all resorts' },
  { icon: '→', name: 'Airport Shuttle', desc: 'Complimentary transfer service from Bole International Airport' },
  { icon: '✧', name: 'Private Fireplace', desc: 'Cozy fireplace in every villa for cool Ethiopian evenings' },
  { icon: '⌖', name: 'Garden Trails', desc: 'Lush garden paths connecting villas in the African Village' },
]

const REVIEWS = [
  { quote: '"An extraordinary blend of African heritage and modern luxury. The spa experience alone is worth the visit. Truly a hidden gem near Addis Ababa."', name: 'James Wilson', loc: 'London, UK' },
  { quote: '"The perfect weekend escape from the city. The villas are beautifully decorated and the staff treats you like family. The Ethiopian coffee ceremony was unforgettable."', name: 'Miriam Tadesse', loc: 'Addis Ababa, Ethiopia' },
  { quote: '"We came for one night and stayed for three. The Moroccan bath, the garden walks, the incredible food — every moment was curated for perfection."', name: 'Robert Andersen', loc: 'Copenhagen, Denmark' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const user = useStore(s => s.user)
  const userRole = useStore(s => s.userRole)
  const setUser = useStore(s => s.setUser)
  const setUserRole = useStore(s => s.setUserRole)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 900) setMobileMenuOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleSignOut = async () => {
    try { await signOut() } catch (e) { /* ignore */ }
    setUser(null)
    setUserRole('guest')
    navigate('/signin')
  }

  return (
    <div>
      {/* ===== NAV ===== */}
      <nav className="lp-nav">
        <Link className="nav-logo" to="/">
          <div className="nav-logo-mark">K</div>
          <div className="nav-logo-text">
            <div className="brand">Kuriftu</div>
            <div className="sub">Resort & Spa</div>
          </div>
        </Link>
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#villas">Suites</a>
          <a href="#amenities">Amenities</a>
          <a href="#properties">Properties</a>
          <a href="#experience">Experience</a>
          <a href="#reviews">Reviews</a>
          <button type="button" className="nav-link-btn" onClick={openKuriftuChat}>AI Concierge</button>
          <Link className="nav-cta" to="/booking">Book Your Stay</Link>
          {user ? (
            <>
              {userRole === 'admin' && (
                <Link to="/admin" style={{ fontSize: '11px', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#B8965A', textDecoration: 'none' }}>Admin</Link>
              )}
              <button onClick={handleSignOut} style={{ fontSize: '11px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', textDecoration: 'none', background: 'none', border: 'none', cursor: 'pointer' }}>Sign Out</button>
            </>
          ) : (
            <Link to="/signin" style={{ fontSize: '11px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.72)', textDecoration: 'none' }}>Sign In</Link>
          )}
        </div>
        <button type="button" className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* ===== MOBILE MENU ===== */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mobile-menu-overlay"
          >
            <div className="mobile-menu-content">
              <Link to="/" className="mobile-logo" onClick={() => setMobileMenuOpen(false)}>
                <div className="nav-logo-mark">K</div>
              </Link>
              <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
              <a href="#villas" onClick={() => setMobileMenuOpen(false)}>Suites</a>
              <a href="#amenities" onClick={() => setMobileMenuOpen(false)}>Amenities</a>
              <a href="#properties" onClick={() => setMobileMenuOpen(false)}>Properties</a>
              <a href="#experience" onClick={() => setMobileMenuOpen(false)}>Experience</a>
              <a href="#reviews" onClick={() => setMobileMenuOpen(false)}>Reviews</a>
              <div className="mobile-divider" />
              <button type="button" onClick={() => { openKuriftuChat(); setMobileMenuOpen(false) }}>AI Concierge</button>
              <Link to="/booking" className="mobile-cta" onClick={() => setMobileMenuOpen(false)}>Book Your Stay</Link>
              {user ? (
                <>
                  {userRole === 'admin' && <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Admin</Link>}
                  <button onClick={handleSignOut}>Sign Out</button>
                </>
              ) : (
                <Link to="/signin" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== HERO ===== */}
      <section className="hero" id="home">
        <div className="hero-bg" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="hero-overlay" />
        <div className="hero-content">
          <motion.span className="hero-eyebrow" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}>
            01 <span>/</span> Ethiopian Luxury — Four Properties
          </motion.span>
          <motion.h1 className="hero-title-main" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.5 }}>
            Where Africa
          </motion.h1>
          <motion.span className="hero-title-accent" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.7 }}>
            Meets Luxury
          </motion.span>
          <motion.p className="hero-desc" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.9 }}>
            AI-enhanced immersive sanctuaries across Ethiopia — from crater lakes to mountain retreats. Four extraordinary properties. Infinite experiences.
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.1 }}>
            <Link className="btn-primary" to="/booking">Book Your Stay</Link>
            <button type="button" className="btn-outline" onClick={openKuriftuChat}>Ask AI Concierge</button>
          </motion.div>
        </div>
        <motion.div className="hero-stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.4 }}>
          <div className="hero-stat"><div className="num">4</div><div className="label">Properties</div></div>
          <div className="hero-stat"><div className="num">24/7</div><div className="label">AI Concierge</div></div>
          <div className="hero-stat"><div className="num">4.8</div><div className="label">Guest Rating</div></div>
        </motion.div>
        <div className="hero-scroll">
          <div className="scroll-line" />
          <span>Scroll</span>
        </div>
      </section>

      {/* ===== ABOUT ===== */}
      <section className="lp-about" id="about">
        <div className="about-inner">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
            <motion.span className="section-tag" data-num="2" variants={fadeUp} transition={{ duration: 0.6 }}>02 / About</motion.span>
            <motion.h2 className="section-title" variants={fadeUp} transition={{ duration: 0.6 }}>
              Four Properties,<br /><em>One Vision of Excellence</em>
            </motion.h2>
            <motion.div className="sec-divider" variants={fadeUp} transition={{ duration: 0.6 }} />
            <motion.p className="about-body" variants={fadeUp} transition={{ duration: 0.6 }}>
              Kuriftu Resort &amp; Spa operates four distinctive properties across Ethiopia — each offering a unique experience rooted in Ethiopian culture and elevated by modern luxury. From the African Village near Addis Ababa to the crater lake shores of Bishoftu, the ancient wonders of Bahir Dar, and the mountain sanctuary of Entoto.
            </motion.p>
            <motion.p className="about-body" variants={fadeUp} transition={{ duration: 0.6 }}>
              Our AI-powered systems ensure every moment is perfectly orchestrated — from intelligent room allocation to a concierge that learns your preferences across all our properties, creating stays that feel both deeply personal and effortlessly luxurious.
            </motion.p>
            <motion.div className="about-stats" variants={fadeUp} transition={{ duration: 0.6 }}>
              <div className="astat"><div className="num">4</div><div className="lbl">Properties</div></div>
              <div className="astat"><div className="num">24/7</div><div className="lbl">AI Concierge</div></div>
              <div className="astat"><div className="num">4.8★</div><div className="lbl">Guest Rating</div></div>
            </motion.div>
          </motion.div>
          <motion.div className="about-img-wrap" initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.8 }}>
            <div className="about-img-box">
              <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80" alt="Kuriftu African Village" />
            </div>
            <div className="about-img-accent" />
            <div className="about-img-label">
              <div className="t1">Gefersa Hills</div>
              <div className="t2">Near Addis Ababa, Ethiopia</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== PROPERTIES ===== */}
      <section id="properties" style={{ background: '#F5F0E8', padding: '120px 60px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <motion.div style={{ textAlign: 'center', marginBottom: 72 }} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.span className="section-tag" variants={fadeUp}>Our Properties</motion.span>
            <motion.h2 className="section-title" variants={fadeUp}>Explore <em>Ethiopia</em></motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {locations.map((loc, i) => (
              <motion.div key={i} variants={fadeUp} whileHover={{ y: -6 }}>
                <Link to={`/location/${loc.id}`} style={{ textDecoration: 'none', display: 'block' }}>
                  <div style={{ background: '#fff', border: '0.5px solid #e5e0d6', overflow: 'hidden', transition: 'all 0.3s' }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.08)' }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none' }}>
                    <div style={{ position: 'relative', overflow: 'hidden' }}>
                      <motion.img src={loc.image} alt={loc.name} loading="lazy"
                        style={{ width: '100%', height: 200, objectFit: 'cover' }}
                        whileHover={{ scale: 1.06 }} transition={{ duration: 0.6 }} />
                    </div>
                    <div style={{ padding: '20px 20px 24px' }}>
                      <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#B8965A', marginBottom: 6 }}>{loc.tagline}</div>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 400, color: '#1A1714', marginBottom: 8 }}>{loc.shortName}</h3>
                      <p style={{ fontSize: 12, color: '#7A7268', lineHeight: 1.7, fontWeight: 300, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{loc.description}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span style={{ fontSize: 14, color: '#B8965A' }}>★</span>
                          <span style={{ fontSize: 12, color: '#7A7268' }}>{loc.rating}</span>
                        </div>
                        <span style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#B8965A' }}>Explore →</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== AI INTELLIGENCE ===== */}
      <section className="ai-section" id="intelligence">
        <div className="ai-inner">
          <motion.div className="ai-head" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
            <motion.span className="section-tag" variants={fadeUp} transition={{ duration: 0.6 }}>03 / Intelligence</motion.span>
            <motion.h2 className="section-title" variants={fadeUp} transition={{ duration: 0.6 }}>
              Powered by <em>Artificial Intelligence</em>
            </motion.h2>
            <motion.p className="ai-desc" variants={fadeUp} transition={{ duration: 0.6 }}>
              Every aspect of your stay is enhanced by our AI systems — from the moment you book to the second you check out.
            </motion.p>
          </motion.div>
          <motion.div className="ai-grid" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-40px' }} variants={stagger}>
            {AI_CARDS.map((card, i) => (
              <motion.div key={i} className="ai-card" variants={fadeUp} transition={{ duration: 0.5 }}>
                <div className="ai-card-tag">{card.tag}</div>
                <card.icon size={32} className="ai-card-icon" />
                <div className="ai-card-title">{card.title}</div>
                <div className="ai-card-body">{card.body}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== VILLAS ===== */}
      <section className="lp-villas" id="villas">
        <div className="villas-inner">
          <motion.div className="villas-head" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger}>
            <div>
              <motion.span className="section-tag" variants={fadeUp} transition={{ duration: 0.6 }}>04 / Suites</motion.span>
              <motion.h2 className="section-title" variants={fadeUp} transition={{ duration: 0.6 }}>Handcrafted <em>Villas</em></motion.h2>
            </div>
            <motion.div variants={fadeUp} transition={{ duration: 0.6 }}>
              <Link className="view-all" to="/rooms">View All Suites →</Link>
            </motion.div>
          </motion.div>
          <motion.div className="villa-grid" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-40px' }} variants={stagger}>
            {VILLAS.map((villa, i) => (
              <motion.div key={i} className="villa-card" variants={fadeUp} transition={{ duration: 0.5 }}>
                <div className="villa-img">
                  <img src={villa.img} alt={villa.name} loading="lazy" />
                  <div className="villa-img-label">{villa.id}</div>
                </div>
                <div className="villa-info">
                  <div className="villa-meta">
                    <span className="villa-id">{villa.id}</span>
                    <span className="villa-rating">★ {villa.rating}</span>
                  </div>
                  <div className="villa-name">{villa.name}</div>
                  <div className="villa-desc">{villa.desc}</div>
                  <div className="villa-foot">
                    <div className="villa-price">ETB {villa.price} <span>/ night</span></div>
                    <Link className="villa-book" to="/booking">Book →</Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== AMENITIES ===== */}
      <section className="lp-amenities" id="amenities">
        <div className="amenities-inner">
          <motion.div className="amenities-head" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.span className="section-tag" variants={fadeUp} transition={{ duration: 0.6 }}>05 / Amenities</motion.span>
            <motion.h2 className="section-title" variants={fadeUp} transition={{ duration: 0.6 }}>World-Class <em>Facilities</em></motion.h2>
          </motion.div>
          <motion.div className="amenities-grid" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            {AMENITIES.map((a, i) => (
              <motion.div key={i} className="amen-item" variants={fadeUp} transition={{ duration: 0.4 }}>
                <span className="amen-icon">{a.icon}</span>
                <div className="amen-name">{a.name}</div>
                <div className="amen-desc">{a.desc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== EXPERIENCE ===== */}
      <section className="exp-banner" id="experience">
        <div className="exp-inner">
          <motion.div className="exp-content" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger}>
            <motion.span className="section-tag" variants={fadeUp} transition={{ duration: 0.6 }}>06 / Experience</motion.span>
            <motion.h2 className="section-title" variants={fadeUp} transition={{ duration: 0.6 }}>Beyond <em>Ordinary Stays</em></motion.h2>
            <motion.p className="exp-body" variants={fadeUp} transition={{ duration: 0.6 }}>
              Immerse yourself in authentic Ethiopian culture with our curated experiences — from traditional coffee ceremonies and African art workshops to crater lake boat rides and mountain forest hiking.
            </motion.p>
            <motion.ul className="exp-list" variants={stagger}>
              {['Traditional Ethiopian Coffee Ceremony', 'African Art Workshops', 'Crater Lake Boat Rides', 'Mountain Forest Hiking', 'Cultural Dance Performances'].map((item, i) => (
                <motion.li key={i} variants={fadeUp} transition={{ duration: 0.4 }}>{item}</motion.li>
              ))}
            </motion.ul>
            <motion.div variants={fadeUp} transition={{ duration: 0.6 }} style={{ marginTop: 36 }}>
              <Link className="btn-primary" to="/activities">Explore Experiences</Link>
            </motion.div>
          </motion.div>
          <motion.div className="exp-visual" initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <img src="https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80" alt="Resort Experience" loading="lazy" />
            <div className="exp-visual-overlay">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 72, fontWeight: 300, fontStyle: 'italic', color: 'rgba(184,150,90,0.35)', lineHeight: 1 }}>Culture<br />&amp;<br />Luxury</div>
                <div style={{ width: 80, height: 1, background: 'rgba(184,150,90,0.3)', margin: '20px auto' }} />
                <div style={{ fontSize: 11, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(184,150,90,0.5)' }}>Curated by AI</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== REVIEWS ===== */}
      <section className="lp-reviews" id="reviews">
        <div className="reviews-inner">
          <motion.div className="reviews-head" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.span className="section-tag" variants={fadeUp} transition={{ duration: 0.6 }}>07 / Reviews</motion.span>
            <motion.h2 className="section-title" variants={fadeUp} transition={{ duration: 0.6 }}>Guest <em>Stories</em></motion.h2>
          </motion.div>
          <motion.div className="reviews-grid" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            {REVIEWS.map((r, i) => (
              <motion.div key={i} className="review-card" variants={fadeUp} transition={{ duration: 0.5 }}>
                <div className="review-stars">★★★★★</div>
                <p className="review-quote">{r.quote}</p>
                <div className="review-name">{r.name}</div>
                <div className="review-loc">{r.loc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="lp-cta">
        <motion.div className="cta-inner" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.span className="cta-tag" variants={fadeUp} transition={{ duration: 0.6 }}>Your Journey Awaits</motion.span>
          <motion.h2 className="cta-title" variants={fadeUp} transition={{ duration: 0.6 }}>
            Ready to Experience<br /><em>Intelligent Luxury?</em>
          </motion.h2>
          <motion.p className="cta-desc" variants={fadeUp} transition={{ duration: 0.6 }}>
            Let our AI craft your perfect stay across all Kuriftu properties. From room selection to personalized itineraries.
          </motion.p>
          <motion.div className="cta-btns" variants={fadeUp} transition={{ duration: 0.6 }}>
            <Link className="btn-primary" to="/booking">Reserve Now</Link>
            <button type="button" className="btn-outline" onClick={openKuriftuChat}>Chat with AI</button>
          </motion.div>
        </motion.div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="lp-footer">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 34, height: 34, border: '1.5px solid var(--color-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-serif)', fontSize: 16, color: 'var(--color-gold)' }}>K</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, letterSpacing: '0.1em', color: '#fff', textTransform: 'uppercase' }}>Kuriftu</div>
                <div style={{ fontSize: 10, letterSpacing: '0.18em', color: 'var(--color-gold)', textTransform: 'uppercase' }}>Resort & Spa</div>
              </div>
            </div>
            <p className="footer-brand-desc">Four extraordinary properties across Ethiopia — where African heritage meets modern luxury, enhanced by AI-powered hospitality.</p>
          </div>
          <div>
            <div className="footer-col-title">Properties</div>
            <ul className="footer-links">
              <li><Link to="/location/bishoftu">Bishoftu</Link></li>
              <li><Link to="/location/bahirdar">Bahir Dar</Link></li>
              <li><Link to="/location/entoto">Entoto</Link></li>
              <li><Link to="/location/waterpark">Water Park</Link></li>
              <li><Link to="/rooms">All Rooms</Link></li>
            </ul>
          </div>
          <div>
            <div className="footer-col-title">Explore</div>
            <ul className="footer-links">
              <li><Link to="/spa">Spa & Wellness</Link></li>
              <li><Link to="/dining">Dining</Link></li>
              <li><Link to="/activities">Activities</Link></li>
              <li><Link to="/gallery">Photo Gallery</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>
          <div>
            <div className="footer-col-title">Contact</div>
            <div className="footer-contact-item">
              <MapPin size={14} className="icon" />
              <span>Multiple locations across Ethiopia</span>
            </div>
            <div className="footer-contact-item">
              <Phone size={14} className="icon" />
              <span>+251 116 672 727 (HQ)</span>
            </div>
            <div className="footer-contact-item">
              <Mail size={14} className="icon" />
              <span>info@kurifturesorts.com</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="footer-copy">© 2026 Kuriftu Resort & Spa. All rights reserved.</div>
          <div className="footer-powered">Kuriftu Resort &amp; Spa</div>
        </div>
      </footer>
    </div>
  )
}
