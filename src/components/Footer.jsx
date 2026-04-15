import { Link } from 'react-router-dom'
import { openKuriftuChat } from '../lib/openChat'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Globe, MessageCircle, Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-bg-secondary border-t border-border">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 border border-gold/40 rounded flex items-center justify-center">
                <span className="font-serif text-xl text-gold font-semibold">K</span>
              </div>
              <div>
                <p className="font-serif text-lg text-text-primary tracking-wide">Kuriftu</p>
                <p className="font-mono text-[0.6rem] tracking-[0.2em] text-text-muted uppercase">African Village</p>
              </div>
            </div>
            <p className="text-text-secondary text-sm leading-relaxed mb-6">
              An immersive cultural sanctuary where traditional African heritage meets modern luxury, 
              nestled in the serene Gefersa hills near Addis Ababa.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-text-muted hover:text-gold transition-colors"><Globe size={18} /></a>
              <a href="#" className="text-text-muted hover:text-gold transition-colors"><MessageCircle size={18} /></a>
              <a href="#" className="text-text-muted hover:text-gold transition-colors"><Heart size={18} /></a>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <p className="section-label mb-6">Quick Links</p>
            <ul className="space-y-3">
              {['About Us', 'Suites & Villas', 'Spa & Wellness', 'Dining', 'Events'].map((link) => (
                <li key={link}>
                  <a href="#" className="text-text-secondary text-sm hover:text-gold transition-colors duration-300">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Services */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <p className="section-label mb-6">AI Services</p>
            <ul className="space-y-3">
              <li><button type="button" onClick={openKuriftuChat} className="text-text-secondary text-sm hover:text-gold transition-colors duration-300 bg-transparent border-none cursor-pointer p-0 font-sans text-left">AI Concierge</button></li>
              <li><Link to="/booking" className="text-text-secondary text-sm hover:text-gold transition-colors duration-300">Smart Booking</Link></li>
              <li><Link to="/signin" className="text-text-secondary text-sm hover:text-gold transition-colors duration-300">Sign In</Link></li>
              <li><a href="#" className="text-text-secondary text-sm hover:text-gold transition-colors duration-300">Virtual Tour</a></li>
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <p className="section-label mb-6">Contact</p>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={16} className="text-gold mt-0.5 shrink-0" />
                <span className="text-text-secondary text-sm">Gefersa / Burayu, Near Addis Ababa, Ethiopia</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} className="text-gold shrink-0" />
                <span className="text-text-secondary text-sm">+251 116 672 727</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} className="text-gold shrink-0" />
                <span className="text-text-secondary text-sm">info@kurifturesorts.com</span>
              </li>
            </ul>
          </motion.div>
        </div>

        <div className="divider mt-16 mb-8" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-mono text-[0.65rem] tracking-[0.1em] text-text-muted">
            © 2026 KURIFTU RESORT & SPA. ALL RIGHTS RESERVED.
          </p>
          <p className="font-mono text-[0.65rem] tracking-[0.1em] text-text-muted">
            POWERED BY <span className="text-gold">KURIFTU AI</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
