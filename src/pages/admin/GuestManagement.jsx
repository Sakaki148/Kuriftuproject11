import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, Calendar, Clock, X } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import useStore from '../../store/useStore'
import { updateBookingStatus } from '../../lib/supabaseService'
import { generateCheckoutChore } from '../../lib/staffService'

const GOLD = '#B8965A'

function getInitials(name) {
  return (name || 'G').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

function getBadge(status) {
  const map = {
    'checked-in': { label: 'Checked In', cls: 'badge-checked' },
    'checked-out': { label: 'Checked Out', cls: 'badge-checked' },
    'confirmed': { label: 'Confirmed', cls: 'badge-confirmed' },
    'pending': { label: 'Pending', cls: 'badge-pending' },
    'cancelled': { label: 'Cancelled', cls: 'badge-pending' },
  }
  return map[status] || { label: status || 'Pending', cls: 'badge-pending' }
}

function formatDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function nightCount(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0
  return Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000))
}

// ─── DETAIL MODAL ───
function DetailModal({ booking, onClose, onStatusChange }) {
  if (!booking) return null
  const badge = getBadge(booking.status)
  const nights = nightCount(booking.checkIn, booking.checkOut)
  const statuses = ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled']

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        style={{ background: '#fff', width: 520, maxHeight: '85vh', overflow: 'auto', padding: 0, boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}>
        {/* Header */}
        <div style={{ background: '#1A1714', padding: '24px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: '0.2em', color: 'rgba(184,150,90,0.5)', textTransform: 'uppercase', marginBottom: 4 }}>Booking Details</div>
            <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 300, color: '#fff', margin: 0 }}>{booking.guestName}</h3>
            <span className={`booking-badge ${badge.cls}`} style={{ marginTop: 8, display: 'inline-block' }}>{badge.label}</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}><X size={18} /></button>
        </div>

        {/* Details */}
        <div style={{ padding: '24px 28px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            {[
              { label: 'Room', value: booking.room || booking.roomName },
              { label: 'Guests', value: booking.guests },
              { label: 'Check-in', value: formatDate(booking.checkIn) },
              { label: 'Check-out', value: formatDate(booking.checkOut) },
              { label: 'Nights', value: nights },
              { label: 'Occasion', value: booking.occasion || '—' },
              { label: 'Email', value: booking.guestEmail || '—' },
              { label: 'Phone', value: booking.guestPhone || '—' },
            ].map((item, i) => (
              <div key={i}>
                <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontSize: 14, fontFamily: "'Jost', sans-serif", color: '#1A1714' }}>{item.value}</div>
              </div>
            ))}
          </div>

          {/* Total */}
          <div style={{ padding: 16, background: '#F5F1EA', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <span style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268' }}>Total Amount</span>
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: GOLD }}>{booking.totalAmount ? `ETB ${booking.totalAmount.toLocaleString()}` : '—'}</span>
          </div>

          {booking.preferences && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 6 }}>Preferences</div>
              <div style={{ fontSize: 13, color: '#1A1714', lineHeight: 1.6, padding: 12, border: '0.5px solid #E8E2D9', fontStyle: 'italic' }}>{booking.preferences}</div>
            </div>
          )}

          {/* Status Change */}
          <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 8 }}>Update Status</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {statuses.map(s => (
              <button key={s} onClick={() => onStatusChange(booking.id, s)}
                style={{
                  padding: '8px 14px', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase',
                  border: booking.status === s ? `1.5px solid ${GOLD}` : '0.5px solid #E8E2D9',
                  background: booking.status === s ? 'rgba(184,150,90,0.08)' : '#fff',
                  color: booking.status === s ? GOLD : '#7A7268',
                  cursor: 'pointer', fontFamily: "'Jost', sans-serif", transition: 'all 0.2s',
                }}>
                {s.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function GuestManagement() {
  const bookings = useStore(s => s.bookings)
  const refreshData = useStore(s => s.refreshData)
  const updateBooking = useStore(s => s.updateBooking)
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => { refreshData() }, [refreshData])

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter)

  const active = bookings.filter(b => b.status === 'checked-in').length
  const upcoming = bookings.filter(b => b.status === 'confirmed').length
  const pending = bookings.filter(b => b.status === 'pending').length

  const handleStatusChange = async (id, newStatus) => {
    const booking = bookings.find(b => b.id === id)
    await updateBooking(id, { status: newStatus })
    await updateBookingStatus(id, newStatus)

    // AI: Auto-generate housekeeping chore on checkout
    if (newStatus === 'checked-out' && booking) {
      console.log('🔄 Generating checkout chore for room:', booking.room || booking.roomName)
      try {
        const result = await generateCheckoutChore(booking.room || booking.roomName, booking.guestName)
        console.log('✅ Chore created:', result)
      } catch (e) { 
        console.error('❌ Chore creation failed:', e)
      }
    }

    setSelected(prev => prev?.id === id ? { ...prev, status: newStatus } : prev)
    refreshData()
  }

  return (
    <AdminLayout>
      <div style={{ marginBottom: 24 }}>
        <div className="page-tag">Bookings</div>
        <h1 className="page-title">Guest <em>Management</em></h1>
        <div className="page-subtitle">Live Data · {bookings.length} total bookings</div>
      </div>

      <div className="metrics-row" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Users size={28} style={{ color: GOLD }} />
          <div className="metric-val">{active}</div>
          <div className="metric-lbl">Active Guests</div>
        </motion.div>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Calendar size={28} style={{ color: GOLD }} />
          <div className="metric-val">{upcoming}</div>
          <div className="metric-lbl">Upcoming</div>
        </motion.div>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Clock size={28} style={{ color: GOLD }} />
          <div className="metric-val">{pending}</div>
          <div className="metric-lbl">Pending</div>
        </motion.div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <select className="select-styled" style={{ width: 220 }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Bookings ({bookings.length})</option>
          <option value="checked-in">Checked In ({active})</option>
          <option value="confirmed">Confirmed ({upcoming})</option>
          <option value="pending">Pending ({pending})</option>
          <option value="checked-out">Checked Out</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="guest-grid">
        {filtered.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: '#7A7268' }}>No bookings found</div>
        ) : filtered.map((g, i) => {
          const badge = getBadge(g.status)
          const nights = nightCount(g.checkIn, g.checkOut)
          return (
            <motion.div key={g.id || i} className="guest-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="guest-av">{getInitials(g.guestName)}</div>
                  <div>
                    <div className="guest-name-db">{g.guestName}</div>
                    <div className="guest-occasion">{g.occasion || 'Stay'}</div>
                  </div>
                </div>
                <span className={`booking-badge ${badge.cls}`}>{badge.label}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
                <div><div className="gd-label">Room</div><div className="gd-val">{g.room || g.roomName}</div></div>
                <div><div className="gd-label">Guests</div><div className="gd-val">{g.guests}</div></div>
                <div><div className="gd-label">Dates</div><div className="gd-val">{formatDate(g.checkIn)} – {formatDate(g.checkOut)}</div></div>
                <div><div className="gd-label">Total</div><div className="gd-val" style={{ color: GOLD, fontFamily: "'Cormorant Garamond', serif", fontSize: 14 }}>{g.totalAmount ? `ETB ${g.totalAmount.toLocaleString()}` : '—'}</div></div>
              </div>
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '0.5px solid #E8E2D9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: '#7A7268' }}>{nights} nights</span>
                <button onClick={() => setSelected(g)} className="view-link" style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'Jost', sans-serif" }}>View Details →</button>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selected && <DetailModal booking={selected} onClose={() => setSelected(null)} onStatusChange={handleStatusChange} />}
      </AnimatePresence>
    </AdminLayout>
  )
}
