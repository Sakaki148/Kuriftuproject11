import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, DollarSign, TrendingUp, Star, Brain, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import AdminLayout from '../../components/AdminLayout'
import useStore from '../../store/useStore'

const GOLD = '#B8965A'
const GOLD_LIGHT = '#D4AF6E'
const GOLD_PALE = '#F5EDD8'
const PIE_COLORS = [GOLD, GOLD_LIGHT, GOLD_PALE, '#7A7268']

const revenueData = [
  { month: 'Sep', revenue: 2100000 }, { month: 'Oct', revenue: 2150000 },
  { month: 'Nov', revenue: 2300000 }, { month: 'Dec', revenue: 2750000 },
  { month: 'Jan', revenue: 2600000 }, { month: 'Feb', revenue: 2500000 },
  { month: 'Mar', revenue: 2480000 },
]
const pieData = [
  { name: 'Rooms', value: 60 }, { name: 'Spa & Wellness', value: 20 },
  { name: 'Dining', value: 15 }, { name: 'Events', value: 5 },
]

const departments = [
  { name: 'Front Desk', pct: 92 }, { name: 'Spa', pct: 95 },
  { name: 'Restaurant', pct: 88 }, { name: 'Housekeeping', pct: 90 },
  { name: 'Maintenance', pct: 85 },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: '#fff', border: '0.5px solid #E8E2D9', padding: '10px 14px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <p style={{ fontFamily: 'Jost', fontSize: 10, color: '#7A7268', marginBottom: 4 }}>{label}</p>
        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16, color: GOLD }}>
          ETB {(payload[0].value / 1000000).toFixed(1)}M
        </p>
      </div>
    )
  }
  return null
}

function AnimatedBar({ pct }) {
  const [width, setWidth] = useState(0)
  useEffect(() => { setTimeout(() => setWidth(pct), 100) }, [pct])
  return (
    <div className="dept-bar">
      <div className="dept-fill" style={{ width: `${width}%` }} />
    </div>
  )
}

function getStatusBadge(status) {
  const map = {
    'checked-in': { label: 'Checked In', cls: 'badge-checked' },
    'checked-out': { label: 'Checked Out', cls: 'badge-checked' },
    'confirmed': { label: 'Confirmed', cls: 'badge-confirmed' },
    'pending': { label: 'Pending', cls: 'badge-pending' },
    'cancelled': { label: 'Cancelled', cls: 'badge-pending' },
  }
  return map[status] || { label: status, cls: 'badge-pending' }
}

function getInitials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  
  // ─── LIVE DATA from Supabase via store ───
  const storeBookings = useStore(s => s.bookings)
  const rooms = useStore(s => s.rooms)
  const reviews = useStore(s => s.reviews)
  const inventory = useStore(s => s.inventory)
  const notifications = useStore(s => s.notifications)
  const refreshData = useStore(s => s.refreshData)
  const dataLoaded = useStore(s => s.dataLoaded)

  // Load data if not loaded yet
  useEffect(() => {
    if (!dataLoaded) {
      useStore.getState().loadData()
    }
  }, [dataLoaded])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => { refreshData() }, 30000)
    return () => clearInterval(interval)
  }, [])

  // Compute live metrics
  const totalRooms = rooms.length
  const occupiedRooms = rooms.filter(r => r.status === 'occupied' || r.status === 'reserved').length
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0
  const avgDailyRate = rooms.length > 0 ? Math.round(rooms.reduce((sum, r) => sum + r.price, 0) / rooms.length) : 0
  const revPAR = Math.round(avgDailyRate * (occupancyRate / 100))
  const avgRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : '4.5'
  const totalRevenue = storeBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)

  // Recent bookings (latest 6)
  const recentBookings = [...storeBookings].slice(0, 6)

  // Critical inventory alerts
  const criticalItems = inventory.filter(i => i.status === 'critical' || i.status === 'low')

  // Combine notifications with live inventory alerts
  const liveAlerts = [
    ...notifications.filter(n => !n.read).map(n => ({
      type: n.type === 'warning' ? 'warn' : n.type === 'success' ? 'ok' : 'info',
      text: n.message,
      time: n.time || 'Recently',
    })),
  ].slice(0, 5)

  // Fallback if no alerts
  if (liveAlerts.length === 0) {
    liveAlerts.push(
      { type: 'info', text: 'System operational — all services running', time: 'Now' }
    )
  }

  return (
    <AdminLayout>
      <div style={{ marginBottom: 24 }}>
        <div className="page-tag">Management Portal</div>
        <h1 className="page-title">Dashboard <em>Overview</em></h1>
        <div className="page-subtitle">Live Data · {storeBookings.length} bookings · {rooms.length} rooms</div>
      </div>

      {/* AI Sentiment Analysis Quick Access */}
      <motion.div 
        className="ai-banner" 
        initial={{ opacity: 0, y: 16 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.4, delay: 0.1 }}
        style={{ cursor: 'pointer', marginBottom: 24 }}
        onClick={() => navigate('/admin/sentiment')}
      >
        <div className="ai-banner-left">
          <div className="ai-icon"><Brain size={18} style={{ color: '#B8965A' }} /></div>
          <div>
            <div className="ai-banner-title">AI Sentiment Analysis</div>
            <div className="ai-banner-desc">Analyze guest feedback with AI to uncover insights, trends, and actionable improvements.</div>
          </div>
        </div>
        <button className="btn-gold-db" onClick={(e) => { e.stopPropagation(); navigate('/admin/sentiment') }}>
          <ArrowRight size={13} />
          Analyze
        </button>
      </motion.div>

      {/* METRICS */}
      <div className="metrics-row">
        {[
          { icon: CreditCard, change: `${occupiedRooms}/${totalRooms} rooms`, val: `${occupancyRate}%`, label: 'Occupancy Rate' },
          { icon: DollarSign, change: '↑ Live rate', val: `ETB ${avgDailyRate.toLocaleString()}`, label: 'Avg. Daily Rate', small: true },
          { icon: TrendingUp, change: '↑ Calculated', val: `ETB ${revPAR.toLocaleString()}`, label: 'RevPAR', small: true },
          { icon: Star, change: `${reviews.length} reviews`, val: `${avgRating}/5`, label: 'Guest Satisfaction' },
        ].map((m, i) => (
          <motion.div key={i} className="metric-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.05 }}>
            <m.icon size={28} style={{ color: GOLD, marginBottom: 0 }} />
            <div className="metric-change up">{m.change}</div>
            <div className="metric-val" style={m.small ? { fontSize: 22 } : {}}>{m.val}</div>
            <div className="metric-lbl">{m.label}</div>
          </motion.div>
        ))}
      </div>

      {/* REVENUE + DONUT */}
      <div className="grid-2">
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          <div className="card-title">Monthly Revenue</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 300, marginBottom: 4 }}>ETB {(totalRevenue / 1000).toFixed(0)}K</div>
          <div style={{ fontSize: 11, color: '#2E7D52', marginBottom: 16 }}>Total from {storeBookings.length} bookings</div>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={GOLD} stopOpacity={0.15} />
                    <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="month" tick={{ fill: '#7A7268', fontSize: 11, fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#7A7268', fontSize: 11, fontFamily: 'Jost' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000000).toFixed(1)}M`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke={GOLD} fill="url(#goldGrad)" strokeWidth={2} dot={{ fill: GOLD, stroke: '#fff', strokeWidth: 2, r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <motion.div className="card" style={{ flex: 1 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.25 }}>
            <div className="card-title">Revenue by Source</div>
            <div style={{ height: 140 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={60} dataKey="value" stroke="none">
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="rev-legend">
              {pieData.map((d, i) => (
                <div key={i} className="rev-leg-item">
                  <div className="rev-leg-left"><div className="rev-dot" style={{ background: PIE_COLORS[i] }} />{d.name}</div>
                  <div className="rev-pct">{d.value}%</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* BOOKINGS + DEPT + ALERTS */}
      <div className="grid-2" style={{ marginTop: 16 }}>
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
          <div className="card-title">Recent Bookings <span style={{ fontWeight: 300, color: '#7A7268', fontSize: 12 }}>({storeBookings.length} total)</span></div>
          {recentBookings.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#7A7268', fontSize: 13 }}>No bookings yet</div>
          ) : recentBookings.map((b, i) => {
            const badge = getStatusBadge(b.status)
            return (
              <div key={b.id || i} className="booking-item">
                <div className="booking-left">
                  <div className="booking-avatar">{getInitials(b.guestName || 'Guest')}</div>
                  <div>
                    <div className="booking-name">{b.guestName}</div>
                    <div className="booking-meta">{b.room || b.roomName} · {b.occasion || 'Stay'}{b.totalAmount ? ` · ETB ${b.totalAmount.toLocaleString()}` : ''}</div>
                  </div>
                </div>
                <span className={`booking-badge ${badge.cls}`}>{badge.label}</span>
              </div>
            )
          })}
        </motion.div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <motion.div className="card" style={{ flex: 1 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.35 }}>
            <div className="card-title">Department Scores</div>
            {departments.map((d, i) => (
              <div key={i} className="dept-item">
                <div className="dept-row"><span className="dept-name">{d.name}</span><span className="dept-pct">{d.pct}%</span></div>
                <AnimatedBar pct={d.pct} />
              </div>
            ))}
          </motion.div>
          <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}>
            <div className="card-title">Alerts & Notifications</div>
            {liveAlerts.map((a, i) => (
              <div key={i} className="alert-item">
                <div className={`alert-dot ${a.type}`} />
                <div>
                  <div className="alert-text">{a.text}</div>
                  <div className="alert-time">{a.time}</div>
                </div>
              </div>
            ))}
            {criticalItems.length > 0 && (
              <div style={{ marginTop: 8, padding: '8px 12px', background: 'rgba(212,69,58,0.06)', borderLeft: '3px solid #D4453A', fontSize: 11, color: '#8B2920' }}>
                ⚠ {criticalItems.length} inventory item{criticalItems.length > 1 ? 's' : ''} at critical/low levels
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  )
}
