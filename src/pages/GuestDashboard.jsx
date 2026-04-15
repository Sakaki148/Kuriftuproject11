import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, CalendarDays, Sparkles, LogOut, User, Trophy, Droplets, UtensilsCrossed, Star, Gift, Percent, Clock, ArrowRight } from 'lucide-react'
import useStore from '../store/useStore'
import { signOut } from '../lib/authService'
import { supabase } from '../lib/supabase'
import { getUserLoyalty, initUserLoyalty, hydrateLoyaltyFromSupabase, applyDemoLoyaltyIfEligible } from '../lib/loyaltyService'
import { openKuriftuChat } from '../lib/openChat'
import { fetchGroqPersonalizedOffers } from '../lib/groqOffers'

const GOLD = '#B8965A'
const CHARCOAL = '#1A1714'
const WARM_WHITE = '#FAF8F4'

const TIER_COLORS = {
  bronze: '#CD7F32',
  silver: '#A8A8A8',
  gold: GOLD,
  platinum: '#C0C0C0',
}

export default function GuestDashboard() {
  const navigate = useNavigate()
  const user = useStore(s => s.user)
  const setUser = useStore(s => s.setUser)
  const setUserRole = useStore(s => s.setUserRole)
  const bookings = useStore(s => s.bookings)
  const [loyaltySnap, setLoyaltySnap] = useState(null)
  const [personalizedOffers, setPersonalizedOffers] = useState([])
  const [offersLoading, setOffersLoading] = useState(false)

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Guest'
  const firstName = displayName.split(' ')[0]

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (!user?.id) return
      if (!supabase) {
        let d = getUserLoyalty(user.id)
        if (!d) d = initUserLoyalty(user.id, displayName)
        const demo = applyDemoLoyaltyIfEligible(user.id, user.email, displayName)
        if (!cancelled) setLoyaltySnap(demo || d)
        return
      }
      const { data: profile } = await supabase.from('profiles').select('full_name, email').eq('id', user.id).single()
      if (cancelled) return
      await hydrateLoyaltyFromSupabase(user.id, profile?.full_name || profile?.email || displayName, profile?.email || user?.email)
      let d = getUserLoyalty(user.id)
      if (!d) d = initUserLoyalty(user.id, profile?.full_name || displayName)
      setLoyaltySnap(d)
    })()
    const onUp = () => {
      if (user?.id) {
        const d = getUserLoyalty(user.id)
        if (d) setLoyaltySnap(d)
      }
    }
    window.addEventListener('loyalty-updated', onUp)
    return () => {
      cancelled = true
      window.removeEventListener('loyalty-updated', onUp)
    }
  }, [user?.id, displayName])

  useEffect(() => {
    if (!user?.id || !loyaltySnap) return
    
    const fetchOffers = async () => {
      setOffersLoading(true)
      try {
        const userBookings = bookings.filter(b => 
          b.guestEmail?.toLowerCase() === user?.email?.toLowerCase() ||
          b.guestName?.toLowerCase() === displayName.toLowerCase()
        )
        
        const offers = await fetchGroqPersonalizedOffers({
          displayName,
          tier: loyaltySnap.tier,
          tierPoints: loyaltySnap.tierPoints,
          balancePoints: loyaltySnap.balancePoints,
          transactions: loyaltySnap.transactions || [],
          bookings: userBookings,
        })
        
        if (offers && offers.length > 0) {
          setPersonalizedOffers(offers)
        }
      } catch (e) {
        console.warn('Failed to fetch personalized offers:', e.message)
      } finally {
        setOffersLoading(false)
      }
    }
    
    fetchOffers()
  }, [user?.id, loyaltySnap, user?.email, displayName, bookings])

  const userBookings = bookings.filter(b =>
    b.guestEmail?.toLowerCase() === user?.email?.toLowerCase()
  )

  const handleSignOut = async () => {
    try { await signOut() } catch (e) { /* ignore */ }
    setUser(null)
    setUserRole('guest')
    navigate('/signin')
  }

  return (
    <div style={{ minHeight: '100vh', background: WARM_WHITE, fontFamily: "'Jost', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@300;400;500&display=swap');*{box-sizing:border-box;margin:0;padding:0}@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>

      {/* NAV */}
      <nav style={{
        background: CHARCOAL, padding: '0 40px', height: 60,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '0.5px solid rgba(184,150,90,0.2)',
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
          <div style={{
            width: 34, height: 34, border: '1.5px solid rgba(184,150,90,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 18, color: GOLD,
          }}>K</div>
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 16, color: '#fff' }}>Kuriftu</div>
            <div style={{ fontSize: 7, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(184,150,90,0.5)' }}>African Village</div>
          </div>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Link to="/rooms" style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Suites</Link>
          <Link to="/booking" style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Book</Link>
          <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.1)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%', background: '#2D2824',
              border: '1px solid rgba(184,150,90,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <User size={14} color={GOLD} />
            </div>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{firstName}</span>
          </div>
          <button onClick={handleSignOut} style={{
            fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.45)', background: 'none', border: 'none',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{
        background: CHARCOAL, padding: '80px 40px 60px',
        position: 'relative', overflow: 'hidden',
      }}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.03, pointerEvents: 'none' }} xmlns="http://www.w3.org/2000/svg">
          <defs><pattern id="gp" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke={GOLD} strokeWidth="0.5" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#gp)" />
        </svg>
        <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div style={{ fontSize: 10, letterSpacing: '0.28em', textTransform: 'uppercase', color: GOLD, marginBottom: 12 }}>Welcome Back</div>
            <h1 style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 48,
              fontWeight: 300, color: '#fff', lineHeight: 1.1, margin: 0,
            }}>
              Hello, <span style={{ fontStyle: 'italic', color: GOLD }}>{firstName}</span>
            </h1>
            <div style={{ width: 32, height: 1, background: GOLD, marginTop: 16, marginBottom: 16 }} />
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', fontWeight: 300, lineHeight: 1.8, maxWidth: 500 }}>
              Your personal dashboard at Kuriftu Resort & Spa. Book a villa, open the AI chat (bottom-left), or explore our African Village experiences.
            </p>
            {loyaltySnap && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.5, type: "spring", stiffness: 100 }}
                whileHover={{ scale: 1.01, y: -2 }}
                style={{
                  marginTop: 28,
                  padding: '24px 28px',
                  background: 'linear-gradient(135deg, rgba(184,150,90,0.15) 0%, rgba(0,0,0,0.4) 100%)',
                  border: `1px solid ${TIER_COLORS[loyaltySnap.tier] || GOLD}40`,
                  maxWidth: 480,
                  borderRadius: 12,
                  backdropFilter: 'blur(10px)',
                  boxShadow: `0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)`
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <motion.div 
                      animate={{ rotate: [0, 10, -5, 0] }}
                      transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    >
                      <Gift size={20} style={{ color: GOLD }} />
                    </motion.div>
                    <div style={{ fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', color: GOLD, fontWeight: 500 }}>Your Rewards</div>
                  </div>
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 14px',
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: '#fff',
                      border: `1px solid ${TIER_COLORS[loyaltySnap.tier] || GOLD}`,
                      background: `${TIER_COLORS[loyaltySnap.tier] || GOLD}30`,
                      borderRadius: 20,
                    }}
                  >
                    <Star size={12} fill={TIER_COLORS[loyaltySnap.tier] || GOLD} />
                    {loyaltySnap.tier}
                  </motion.span>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    style={{ textAlign: 'center', padding: '12px 8px', background: 'rgba(0,0,0,0.2)', borderRadius: 8 }}
                  >
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.6, type: "spring" }}
                    >
                      <Trophy size={24} style={{ color: TIER_COLORS[loyaltySnap.tier] || GOLD, marginBottom: 6 }} />
                    </motion.div>
                    <div style={{ fontSize: 22, fontWeight: 600, color: '#fff', fontFamily: "'Cormorant Garamond', serif" }}>
                      {(loyaltySnap.tierPoints ?? 0).toLocaleString()}
                    </div>
                    <div style={{ fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)' }}>Tier Points</div>
                  </motion.div>
                  
                  <motion.div 
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    style={{ textAlign: 'center', padding: '12px 8px', background: 'rgba(0,0,0,0.2)', borderRadius: 8 }}
                  >
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.7, type: "spring" }}
                    >
                      <Droplets size={24} style={{ color: GOLD, marginBottom: 6 }} />
                    </motion.div>
                    <div style={{ fontSize: 22, fontWeight: 600, color: '#fff', fontFamily: "'Cormorant Garamond', serif" }}>
                      {(loyaltySnap.balancePoints ?? 0).toLocaleString()}
                    </div>
                    <div style={{ fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)' }}>Balance</div>
                  </motion.div>
                </div>
                
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                >
                  <Link
                    to="/loyalty"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      padding: '12px 20px',
                      fontSize: 11,
                      letterSpacing: '0.2em',
                      textTransform: 'uppercase',
                      color: CHARCOAL,
                      background: `linear-gradient(135deg, ${GOLD} 0%, #9E7A45 100%)`,
                      textDecoration: 'none',
                      borderRadius: 6,
                      fontWeight: 600,
                      boxShadow: '0 4px 12px rgba(184,150,90,0.4)',
                    }}
                  >
                    View Rewards & Redeem
                    <motion.span 
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      →
                    </motion.span>
                  </Link>
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ACTIONS GRID */}
      <section style={{ maxWidth: 900, margin: '-30px auto 0', padding: '0 40px', position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { icon: MessageCircle, title: 'Concierge', desc: 'Engage our intelligent concierge to reserve accommodations, spa therapies, and curated experiences.', openChat: true, cta: 'Begin' },
            { icon: CalendarDays, title: 'Reserve Your Villa', desc: 'Select an exceptional suite or villa and secure your preferred dates at the African Village.', link: '/booking', cta: 'Reserve' },
            { icon: Droplets, title: 'Experience Our Spa', desc: 'Reserve bespoke wellness treatments, therapeutic rituals, and spa memberships during your stay.', link: '/spa', cta: 'View spa' },
            { icon: UtensilsCrossed, title: 'Dine With Us', desc: 'Reserve a table for refined Ethiopian and international cuisine, private dining, and chef-led evenings.', link: '/dining', cta: 'Reserve dining' },
            { icon: Sparkles, title: 'Discover the Resort', desc: 'Explore suites, amenities, and experiences across our Kuriftu properties throughout Ethiopia.', link: '/rooms', cta: 'Discover' },
          ].map((card, i) => (
            <motion.div key={card.title}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.06, duration: 0.5 }}
              style={{
                background: '#fff', border: '0.5px solid #e5e0d6', padding: '28px 24px',
                transition: 'box-shadow 0.3s, transform 0.3s', cursor: 'pointer',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.06)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)' }}
            >
              <card.icon size={24} color={GOLD} style={{ marginBottom: 16 }} />
              <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, fontWeight: 400, color: CHARCOAL, marginBottom: 8 }}>{card.title}</div>
              <p style={{ fontSize: 12, color: '#7A7268', lineHeight: 1.7, fontWeight: 300, marginBottom: 20 }}>{card.desc}</p>
              {card.openChat ? (
                <button type="button" onClick={() => openKuriftuChat()} style={{
                  display: 'inline-block', fontSize: 10, letterSpacing: '0.2em',
                  textTransform: 'uppercase', color: GOLD, textDecoration: 'none',
                  border: 'none', borderBottom: '1px solid rgba(184,150,90,0.3)', paddingBottom: 2, background: 'none', cursor: 'pointer', fontFamily: "'Jost', sans-serif",
                  transition: 'border-color 0.2s',
                }}>{card.cta} →</button>
              ) : (
                <Link to={card.link} style={{
                  display: 'inline-block', fontSize: 10, letterSpacing: '0.2em',
                  textTransform: 'uppercase', color: GOLD, textDecoration: 'none',
                  borderBottom: '1px solid rgba(184,150,90,0.3)', paddingBottom: 2,
                  transition: 'border-color 0.2s',
                }}>{card.cta} →</Link>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* USER BOOKINGS */}
      <section style={{ maxWidth: 900, margin: '48px auto', padding: '0 40px' }}>
        <div style={{ fontSize: 10, letterSpacing: '0.28em', textTransform: 'uppercase', color: GOLD, marginBottom: 12 }}>Your Reservations</div>
        <h2 style={{
          fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32,
          fontWeight: 300, color: CHARCOAL, margin: '0 0 24px',
        }}>Upcoming <span style={{ fontStyle: 'italic', color: GOLD }}>Stays</span></h2>

        {userBookings.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {userBookings.map(b => (
              <div key={b.id} style={{
                background: '#fff', border: '0.5px solid #e5e0d6', padding: '20px 24px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 18, color: CHARCOAL, marginBottom: 4 }}>{b.roomName || b.room}</div>
                  <div style={{ fontSize: 12, color: '#7A7268', fontWeight: 300 }}>
                    {b.checkIn} — {b.checkOut} · {b.guests} guest{b.guests > 1 ? 's' : ''}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{
                    fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase',
                    padding: '4px 10px',
                    background: b.status === 'confirmed' ? '#E8F5E9' : b.status === 'pending' ? '#FFF8E1' : '#F5F5F5',
                    color: b.status === 'confirmed' ? '#2E7D32' : b.status === 'pending' ? '#F57F17' : '#757575',
                  }}>{b.status}</span>
                  <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 16, color: GOLD, marginTop: 6 }}>ETB {b.totalAmount?.toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            background: '#fff', border: '0.5px solid #e5e0d6', borderLeft: '3px solid rgba(184,150,90,0.3)',
            padding: '24px', textAlign: 'center',
          }}>
            <p style={{ fontSize: 13, color: '#7A7268', fontWeight: 300, lineHeight: 1.8, marginBottom: 16 }}>
              No reservations yet. Book your first stay at Kuriftu African Village.
            </p>
            <Link to="/booking" style={{
              display: 'inline-block', padding: '10px 24px',
              background: GOLD, color: CHARCOAL, fontSize: 11,
              letterSpacing: '0.2em', textTransform: 'uppercase',
              textDecoration: 'none', fontWeight: 500,
            }}>Book a Villa</Link>
          </div>
        )}
      </section>

      {/* PERSONALIZED OFFERS */}
      <section style={{ maxWidth: 900, margin: '48px auto', padding: '0 40px' }}>
        <div style={{ fontSize: 10, letterSpacing: '0.28em', textTransform: 'uppercase', color: GOLD, marginBottom: 12 }}>Just For You</div>
        <h2 style={{
          fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32,
          fontWeight: 300, color: CHARCOAL, margin: '0 0 24px',
        }}>Personalized <span style={{ fontStyle: 'italic', color: GOLD }}>Offers</span></h2>

        {offersLoading && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{
                  background: '#fff', border: '0.5px solid #e5e0d6', borderRadius: 12,
                  overflow: 'hidden', minHeight: 280,
                }}>
                  <div style={{ height: 140, background: 'linear-gradient(135deg, #f0ebe3 0%, #e5dfd6 100%)', animation: 'pulse 2s infinite' }} />
                  <div style={{ padding: 20 }}>
                    <div style={{ height: 16, width: '70%', background: '#e5e0d6', borderRadius: 4, marginBottom: 12 }} />
                    <div style={{ height: 12, width: '90%', background: '#e5e0d6', borderRadius: 4, marginBottom: 8 }} />
                    <div style={{ height: 12, width: '60%', background: '#e5e0d6', borderRadius: 4 }} />
                  </div>
                </div>
              ))}
            </div>
        )}

        {personalizedOffers.length > 0 && !offersLoading && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {personalizedOffers.map((offer, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  style={{
                    background: '#fff', border: '0.5px solid #e5e0d6', borderRadius: 12,
                    overflow: 'hidden', transition: 'box-shadow 0.3s, transform 0.3s',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-4px)' }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)' }}
                >
                  <div style={{ position: 'relative', height: 140, overflow: 'hidden' }}>
                    <img 
                      src={offer.image} 
                      alt={offer.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute', top: 12, right: 12,
                      background: 'linear-gradient(135deg, #C8553D 0%, #A83A2A 100%)',
                      color: '#fff', padding: '6px 12px', borderRadius: 20,
                      fontSize: 11, fontWeight: 600, letterSpacing: '0.05em',
                      display: 'flex', alignItems: 'center', gap: 4,
                    }}>
                      <Percent size={12} />
                      {offer.discount}% OFF
                    </div>
                  </div>
                  <div style={{ padding: 20 }}>
                    <div style={{
                      fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase',
                      color: GOLD, marginBottom: 6, fontWeight: 500,
                    }}>
                      {offer.category}
                    </div>
                    <div style={{
                      fontFamily: "'Cormorant Garamond', Georgia, serif",
                      fontSize: 20, fontWeight: 400, color: CHARCOAL,
                      marginBottom: 8, lineHeight: 1.3,
                    }}>
                      {offer.title}
                    </div>
                    <p style={{
                      fontSize: 12, color: '#7A7268', lineHeight: 1.6,
                      fontWeight: 300, marginBottom: 12,
                    }}>
                      {offer.desc}
                    </p>
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      paddingTop: 12, borderTop: '0.5px solid #e5e0d6',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} color="#7A7268" />
                        <span style={{ fontSize: 10, color: '#7A7268' }}>
                          Expires {offer.expires}
                        </span>
                      </div>
                      <Link
                        to="/booking"
                        style={{
                          display: 'flex', alignItems: 'center', gap: 4,
                          fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase',
                          color: GOLD, textDecoration: 'none', fontWeight: 500,
                        }}
                      >
                        Book Now <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
        )}

        {personalizedOffers.length === 0 && !offersLoading && userBookings.length === 0 && (
            <div style={{
              background: '#fff', border: '0.5px solid #e5e0d6', borderLeft: '3px solid rgba(184,150,90,0.3)',
              padding: '32px 24px', textAlign: 'center',
            }}>
              <Gift size={32} color={GOLD} style={{ marginBottom: 16, opacity: 0.7 }} />
              <p style={{ fontSize: 14, color: '#7A7268', fontWeight: 300, lineHeight: 1.8, marginBottom: 8 }}>
                Make your first booking to unlock personalized offers!
              </p>
              <p style={{ fontSize: 12, color: '#9A9288', fontWeight: 300, lineHeight: 1.6, marginBottom: 20 }}>
                We'll analyze your preferences and create exclusive deals just for you.
              </p>
              <Link to="/booking" style={{
                display: 'inline-block', padding: '12px 28px',
                background: GOLD, color: CHARCOAL, fontSize: 11,
                letterSpacing: '0.2em', textTransform: 'uppercase',
                textDecoration: 'none', fontWeight: 500, borderRadius: 6,
              }}>Book Your First Stay</Link>
            </div>
        )}
        </section>
      )

      {/* FOOTER */}
      <footer style={{
        background: CHARCOAL, padding: '40px', marginTop: 60,
        borderTop: '0.5px solid rgba(184,150,90,0.2)',
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>© 2026 Kuriftu Resort & Spa</div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.1em' }}>Powered by Kuriftu AI</div>
        </div>
      </footer>
    </div>
  )
}
