import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { openKuriftuChat } from '../lib/openChat'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, MessageCircle, LogIn, User, LogOut } from 'lucide-react'
import useStore from '../store/useStore'
import { signOut } from '../lib/authService'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const user = useStore(s => s.user)
  const userRole = useStore(s => s.userRole)
  const setUser = useStore(s => s.setUser)
  const setUserRole = useStore(s => s.setUserRole)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'ABOUT', href: '#about' },
    { label: 'SUITES', href: '#suites' },
    { label: 'AMENITIES', href: '#amenities' },
    { label: 'EXPERIENCE', href: '#experience' },
    { label: 'REVIEWS', href: '#reviews' },
  ]

  const isHome = location.pathname === '/'

  const handleSignOut = async () => {
    try { await signOut() } catch (e) { /* ignore */ }
    setUser(null)
    setUserRole('guest')
    setMobileOpen(false)
    navigate('/signin')
  }

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'glass py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" id="nav-logo">
            <div className="w-10 h-10 border border-gold/40 rounded flex items-center justify-center group-hover:border-gold transition-colors duration-300">
              <span className="font-serif text-xl text-gold font-semibold">K</span>
            </div>
            <div className="hidden sm:block">
              <p className="font-serif text-lg text-text-primary tracking-wide">Kuriftu</p>
              <p className="font-mono text-[0.6rem] tracking-[0.2em] text-text-muted uppercase">African Village</p>
            </div>
          </Link>

          {/* Desktop Links */}
          {isHome && (
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-mono text-[0.7rem] tracking-[0.15em] text-text-secondary hover:text-gold transition-colors duration-300"
                  id={`nav-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => openKuriftuChat()}
              className="hidden sm:flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.15em] text-text-secondary hover:text-gold transition-colors duration-300 bg-transparent border-none cursor-pointer"
              id="nav-concierge"
            >
              <MessageCircle size={14} />
              AI CONCIERGE
            </button>

            <Link
              to="/booking"
              className="btn-gold text-[0.65rem] py-2 px-4 hidden sm:block"
              id="nav-booking"
            >
              <span>BOOK YOUR STAY</span>
            </Link>

            {/* Auth - Sign In / User Menu */}
            {user ? (
              <div className="hidden md:flex items-center gap-3">
                {userRole === 'admin' && (
                  <Link
                    to="/admin"
                    className="font-mono text-[0.65rem] tracking-[0.15em] text-gold hover:text-gold/80 transition-colors duration-300"
                  >
                    ADMIN
                  </Link>
                )}
                <Link
                  to="/loyalty"
                  className="font-mono text-[0.65rem] tracking-[0.15em] text-gold hover:text-gold/80 transition-colors duration-300"
                >
                  REWARDS
                </Link>
                <div className="flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.15em] text-text-muted">
                  <User size={13} />
                  <span className="max-w-[80px] truncate">{user.user_metadata?.full_name || user.email?.split('@')[0]}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="font-mono text-[0.65rem] tracking-[0.15em] text-text-muted hover:text-gold transition-colors duration-300 flex items-center gap-1"
                >
                  <LogOut size={12} />
                </button>
              </div>
            ) : (
              <Link
                to="/signin"
                className="hidden md:flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.15em] text-text-muted hover:text-gold transition-colors duration-300"
                id="nav-signin"
              >
                <LogIn size={13} />
                SIGN IN
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden text-text-secondary hover:text-gold transition-colors"
              id="nav-mobile-toggle"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-bg-primary/95 backdrop-blur-lg pt-24 px-6"
          >
            <div className="flex flex-col gap-6">
              {isHome && navLinks.map((link, i) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="font-mono text-sm tracking-[0.15em] text-text-secondary hover:text-gold transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </motion.a>
              ))}
              <div className="divider my-4" />
              <button
                type="button"
                className="font-mono text-sm tracking-[0.15em] text-text-secondary hover:text-gold transition-colors flex items-center gap-2 bg-transparent border-none cursor-pointer w-full text-left"
                onClick={() => { openKuriftuChat(); setMobileOpen(false) }}
              >
                <MessageCircle size={16} />
                AI CONCIERGE
              </button>
              <Link
                to="/booking"
                className="btn-gold inline-block text-center"
                onClick={() => setMobileOpen(false)}
              >
                <span>BOOK YOUR STAY</span>
              </Link>

              {user ? (
                <>
                  {userRole === 'admin' && (
                    <Link to="/admin" className="font-mono text-sm tracking-[0.15em] text-gold" onClick={() => setMobileOpen(false)}>
                      ADMIN DASHBOARD
                    </Link>
                  )}
                  <button onClick={handleSignOut} className="font-mono text-sm tracking-[0.15em] text-text-muted hover:text-gold transition-colors flex items-center gap-2 text-left">
                    <LogOut size={16} /> SIGN OUT
                  </button>
                </>
              ) : (
                <Link to="/signin" className="font-mono text-sm tracking-[0.15em] text-text-muted hover:text-gold transition-colors flex items-center gap-2" onClick={() => setMobileOpen(false)}>
                  <LogIn size={16} /> SIGN IN
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
