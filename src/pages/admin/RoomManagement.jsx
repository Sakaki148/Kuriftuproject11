import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, UserCheck, Wrench } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import useStore from '../../store/useStore'

const statusLabel = { available: 'Available', occupied: 'Occupied', reserved: 'Reserved', maintenance: 'Maintenance' }
const statusClass = { available: 'status-available', occupied: 'status-occupied', reserved: 'status-occupied', maintenance: 'status-maintenance' }

export default function RoomManagement() {
  const rooms = useStore(s => s.rooms)
  const bookings = useStore(s => s.bookings)
  const refreshData = useStore(s => s.refreshData)

  // Always refresh from Supabase on mount
  useEffect(() => { refreshData() }, [refreshData])

  // Match each room to its active booking (checked-in, confirmed, or pending)
  const enrichedRooms = rooms.map(room => {
    const activeBooking = bookings.find(b =>
      (b.room === room.number || b.room === room.id) &&
      (b.status === 'checked-in' || b.status === 'confirmed' || b.status === 'pending')
    )
    return { ...room, activeBooking }
  })

  // Compute effective status (if a room has a booking, mark it)
  const getEffectiveStatus = (room) => {
    if (room.status === 'maintenance') return 'maintenance'
    if (room.activeBooking) {
      if (room.activeBooking.status === 'checked-in') return 'occupied'
      return 'reserved'
    }
    return room.status || 'available'
  }

  const counts = {
    available: enrichedRooms.filter(r => getEffectiveStatus(r) === 'available').length,
    occupied: enrichedRooms.filter(r => getEffectiveStatus(r) === 'occupied' || getEffectiveStatus(r) === 'reserved').length,
    maintenance: enrichedRooms.filter(r => getEffectiveStatus(r) === 'maintenance').length,
  }

  return (
    <AdminLayout>
      <div style={{ marginBottom: 24 }}>
        <div className="page-tag">Operations</div>
        <h1 className="page-title">Room <em>Management</em></h1>
        <div className="page-subtitle">Live Data · {rooms.length} rooms · {bookings.length} bookings</div>
      </div>

      <div className="metrics-row" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <CheckCircle size={28} style={{ color: '#B8965A' }} />
          <div className="metric-val" style={{ color: '#2E7D52' }}>{counts.available}</div>
          <div className="metric-lbl">Available</div>
        </motion.div>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <UserCheck size={28} style={{ color: '#B8965A' }} />
          <div className="metric-val" style={{ color: '#3B5BBD' }}>{counts.occupied}</div>
          <div className="metric-lbl">Occupied / Reserved</div>
        </motion.div>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Wrench size={28} style={{ color: '#B8965A' }} />
          <div className="metric-val" style={{ color: '#D4822A' }}>{counts.maintenance}</div>
          <div className="metric-lbl">Maintenance</div>
        </motion.div>
      </div>

      <div className="room-grid">
        {enrichedRooms.map((room, i) => {
          const effStatus = getEffectiveStatus(room)
          const booking = room.activeBooking
          return (
            <motion.div key={room.id} className="room-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05 }}>
              <div className="room-header">
                <span className="room-id">{room.number || room.id}</span>
                <span className={`room-status-badge ${statusClass[effStatus] || 'status-available'}`}>{statusLabel[effStatus] || effStatus}</span>
              </div>
              <div className="room-body">
                <div className="room-name">{room.name}</div>
                <div className="room-detail"><span className="room-detail-label">Max Guests</span><span className="room-detail-val">{room.maxGuests || 2}</span></div>
                <div className="room-detail"><span className="room-detail-label">Rating</span><span className="room-detail-val">★ {room.rating}</span></div>
                <div className="room-detail"><span className="room-detail-label">Price/night</span><span className="room-price">ETB {(room.price || 0).toLocaleString()}</span></div>
                {booking && (
                  <div className="room-guest-section">
                    <div className="room-guest-label">
                      {booking.status === 'checked-in' ? 'Current Guest' : booking.status === 'confirmed' ? 'Upcoming Guest' : 'Pending Booking'}
                    </div>
                    <div className="room-guest-name">{booking.guestName}</div>
                    <div className="room-guest-dates">{booking.checkIn} → {booking.checkOut}</div>
                    {booking.totalAmount && (
                      <div style={{ fontSize: 11, color: '#B8965A', marginTop: 4 }}>ETB {booking.totalAmount.toLocaleString()} · {booking.occasion || 'Stay'}</div>
                    )}
                  </div>
                )}
                <div className="room-amenities">
                  {(room.amenities || []).slice(0, 3).map((a, j) => <span key={j} className="amen-tag">{a}</span>)}
                  {(room.amenities || []).length > 3 && <span className="amen-tag">+{room.amenities.length - 3}</span>}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </AdminLayout>
  )
}
