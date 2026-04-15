import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LogIn, LogOut, CheckCircle, AlertTriangle, ClipboardList, ToggleLeft, ToggleRight, ChevronRight, ChevronLeft, Bell, X, Calendar, Clock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { fetchStaffAccounts, fetchChores, updateChoreStatus, updateStaffAvailability, createChore, fetchInventoryByDepartment, updateInventoryStock, getStaffNotifications, markNotificationRead } from '../lib/staffService'
import { fetchBookings, updateBookingStatus } from '../lib/supabaseService'
import { generateCheckoutChore } from '../lib/staffService'
import { getWeekDates, fetchAllSchedules } from '../lib/schedulingService'

const GOLD = '#B8965A'
const DEPT_LABELS = { 'front-desk': 'Front Desk', spa: 'Spa & Wellness', restaurant: 'Restaurant & Dining', housekeeping: 'Housekeeping', maintenance: 'Maintenance', security: 'Security', recreation: 'Recreation' }

// ─── AI: Validate unavailability reason ───
function aiValidateReason(reason) {
  const validKeywords = ['sick', 'ill', 'fever', 'hospital', 'doctor', 'emergency', 'family', 'funeral', 'wedding', 'accident', 'injury', 'medical', 'appointment', 'child', 'maternity', 'bereavement']
  const lower = reason.toLowerCase()
  return validKeywords.some(k => lower.includes(k))
}

// ═══════════════════════════════════
// STAFF LOGIN
// ═══════════════════════════════════
function StaffLogin({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({ email, password })
      if (authErr) throw authErr
      // Find matching staff account
      const accounts = await fetchStaffAccounts()
      const staff = accounts.find(s => s.email === email)
      if (!staff) { setError('No staff account found for this email.'); setLoading(false); return }
      onLogin(staff, data.user)
    } catch (err) { setError(err.message) }
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#1A1714', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: 400, background: '#fff', boxShadow: '0 24px 48px rgba(0,0,0,0.2)' }}>
        <div style={{ background: '#1A1714', padding: '32px 36px', borderBottom: `2px solid ${GOLD}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ width: 32, height: 32, border: `1.5px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Cormorant Garamond', serif", fontSize: 15, color: GOLD }}>K</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, letterSpacing: '0.1em', color: '#fff', textTransform: 'uppercase' }}>Kuriftu</div>
              <div style={{ fontSize: 9, letterSpacing: '0.2em', color: GOLD, textTransform: 'uppercase' }}>Staff Portal</div>
            </div>
          </div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 300, color: '#fff', margin: 0 }}>Staff <span style={{ color: GOLD, fontStyle: 'italic' }}>Sign In</span></h2>
        </div>
        <form onSubmit={handleLogin} style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {error && <div style={{ padding: '10px 14px', background: 'rgba(212,69,58,0.08)', borderLeft: '3px solid #D4453A', fontSize: 12, color: '#8B2920' }}>{error}</div>}
          <div>
            <label style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 4 }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="your@kuriftu.com"
              style={{ width: '100%', padding: '12px 14px', border: '0.5px solid #E8E2D9', fontFamily: "'Jost', sans-serif", fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 4 }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Enter password"
              style={{ width: '100%', padding: '12px 14px', border: '0.5px solid #E8E2D9', fontFamily: "'Jost', sans-serif", fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
            style={{ padding: '14px', background: loading ? '#E8E2D9' : GOLD, border: 'none', cursor: loading ? 'wait' : 'pointer', fontFamily: "'Jost', sans-serif", fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 500, color: '#1A1714', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {loading ? 'Signing in...' : <><LogIn size={14} /> Sign In</>}
          </motion.button>
        </form>
      </motion.div>
    </div>
  )
}

// ═══════════════════════════════════
// DEPARTMENT: FRONT DESK
// ═══════════════════════════════════
function FrontDeskDashboard({ staff, bookings, chores, inventory, onStatusChange, onComplete, onInventoryUpdate }) {
  return (
    <>
      <InventoryList inventory={inventory} onUpdate={onInventoryUpdate} />
      <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12, marginTop: 24 }}>Guest Reservations</div>
      <div className="card" style={{ marginBottom: 20 }}>
        {bookings.length === 0 ? <div style={{ padding: 20, color: '#7A7268', textAlign: 'center' }}>No active reservations</div> :
          bookings.map((b, i) => (
            <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: i < bookings.length - 1 ? '0.5px solid #E8E2D9' : 'none' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1714' }}>{b.guestName}</div>
                <div style={{ fontSize: 11, color: '#7A7268' }}>Room {b.room} · {b.checkIn} to {b.checkOut} · {b.guests} guests · {b.occasion || 'Stay'}</div>
                {b.totalAmount && <div style={{ fontSize: 11, color: GOLD, marginTop: 2 }}>ETB {b.totalAmount.toLocaleString()}</div>}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {b.status === 'confirmed' && (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => onStatusChange(b.id, 'checked-in')}
                    style={{ padding: '6px 14px', background: '#2E7D52', border: 'none', color: '#fff', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Jost', sans-serif" }}>
                    Check In
                  </motion.button>
                )}
                {b.status === 'checked-in' && (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => onStatusChange(b.id, 'checked-out')}
                    style={{ padding: '6px 14px', background: '#D4822A', border: 'none', color: '#fff', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Jost', sans-serif" }}>
                    Check Out
                  </motion.button>
                )}
                {b.status === 'pending' && (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => onStatusChange(b.id, 'confirmed')}
                    style={{ padding: '6px 14px', background: GOLD, border: 'none', color: '#1A1714', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Jost', sans-serif" }}>
                    Confirm
                  </motion.button>
                )}
                <span className={`booking-badge ${b.status === 'checked-in' ? 'badge-checked' : b.status === 'confirmed' ? 'badge-confirmed' : 'badge-pending'}`}>
                  {b.status?.replace('-', ' ')}
                </span>
              </div>
            </div>
          ))}
      </div>
      <ChoresList chores={chores.filter(c => c.department === 'front-desk' || c.department === 'housekeeping')} onComplete={onComplete} label="Front Desk & Housekeeping Chores" />
    </>
  )
}

// ═══════════════════════════════════
// DEPARTMENT: SPA
// ═══════════════════════════════════
function SpaDashboard({ staff, chores, inventory, onComplete, onInventoryUpdate }) {
  return (
    <>
      <InventoryList inventory={inventory} onUpdate={onInventoryUpdate} />
      <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12, marginTop: 24 }}>Today's Spa Sessions</div>
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ padding: 16, textAlign: 'center', color: '#7A7268', fontSize: 13 }}>
          Spa appointments are managed via the booking system. Check chores below for preparation tasks.
        </div>
      </div>
      <ChoresList chores={chores.filter(c => c.department === 'spa')} onComplete={onComplete} label="Spa Chores" />
    </>
  )
}

// ═══════════════════════════════════
// DEPARTMENT: RESTAURANT
// ═══════════════════════════════════
function RestaurantDashboard({ staff, chores, inventory, onComplete, onInventoryUpdate }) {
  return (
    <>
      <InventoryList inventory={inventory} onUpdate={onInventoryUpdate} />
      <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12, marginTop: 24 }}>Kitchen & Dining</div>
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ padding: 16, textAlign: 'center', color: '#7A7268', fontSize: 13 }}>
          Dining reservations sync from the booking system. Kitchen chores are AI-generated below.
        </div>
      </div>
      <ChoresList chores={chores.filter(c => c.department === 'restaurant')} onComplete={onComplete} label="Restaurant Chores" />
    </>
  )
}

// ═══════════════════════════════════
// DEPARTMENT: HOUSEKEEPING
// ═══════════════════════════════════
function HousekeepingDashboard({ staff, chores, inventory, onComplete, onInventoryUpdate }) {
  return (
    <>
      <InventoryList inventory={inventory} onUpdate={onInventoryUpdate} />
      <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12, marginTop: 24 }}>Housekeeping Tasks</div>
      <ChoresList chores={chores.filter(c => c.department === 'housekeeping')} onComplete={onComplete} label="Housekeeping Chores" />
    </>
  )
}

// ═══════════════════════════════════
// DEPARTMENT: MAINTENANCE
// ═══════════════════════════════════
function MaintenanceDashboard({ staff, chores, inventory, onComplete, onInventoryUpdate }) {
  return (
    <>
      <InventoryList inventory={inventory} onUpdate={onInventoryUpdate} />
      <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12, marginTop: 24 }}>Maintenance Tasks</div>
      <ChoresList chores={chores.filter(c => c.department === 'maintenance')} onComplete={onComplete} label="Maintenance Chores" />
    </>
  )
}

// ═══════════════════════════════════
// DEPARTMENT: SECURITY
// ═══════════════════════════════════
function SecurityDashboard({ staff, chores, inventory, onComplete, onInventoryUpdate }) {
  return (
    <>
      <InventoryList inventory={inventory} onUpdate={onInventoryUpdate} />
      <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12, marginTop: 24 }}>Security</div>
      <ChoresList chores={chores.filter(c => c.department === 'security')} onComplete={onComplete} label="Security Tasks" />
    </>
  )
}

// ═══════════════════════════════════
// DEPARTMENT: RECREATION
// ═══════════════════════════════════
function RecreationDashboard({ staff, chores, inventory, onComplete, onInventoryUpdate }) {
  return (
    <>
      <InventoryList inventory={inventory} onUpdate={onInventoryUpdate} />
      <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12, marginTop: 24 }}>Activities</div>
      <ChoresList chores={chores.filter(c => c.department === 'recreation')} onComplete={onComplete} label="Recreation Tasks" />
    </>
  )
}

// ═══════════════════════════════════
// SHARED: Inventory List
// ═══════════════════════════════════
function InventoryList({ inventory, onUpdate }) {
  if (!inventory || inventory.length === 0) {
    return (
      <>
        <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12, marginTop: 24 }}>Department Inventory</div>
        <div className="card" style={{ padding: 20, textAlign: 'center', color: '#7A7268' }}>
          No inventory items available for this department
        </div>
      </>
    )
  }
  return (
    <>
      <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12, marginTop: 24 }}>Department Inventory</div>
      <div className="card">
        {inventory.map((item, i) => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < inventory.length - 1 ? '0.5px solid #E8E2D9' : 'none' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1714' }}>{item.item}</div>
              <div style={{ fontSize: 11, color: '#7A7268' }}>Stock: {item.current} {item.unit}</div>
              <span style={{ 
                fontSize: 9, 
                padding: '2px 8px', 
                borderRadius: 10, 
                background: item.status === 'critical' ? 'rgba(212,69,58,0.1)' : item.status === 'low' ? 'rgba(212,130,42,0.1)' : 'rgba(46,125,82,0.1)',
                color: item.status === 'critical' ? '#D4453A' : item.status === 'low' ? '#D4822A' : '#2E7D52',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}>
                {item.status}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={() => onUpdate(item.id, Math.max(0, item.current - 1))} style={{ padding: '6px 10px', background: '#E8E2D9', border: 'none', cursor: 'pointer', fontSize: 16 }}>−</button>
              <span style={{ minWidth: 30, textAlign: 'center', fontSize: 13, fontWeight: 500 }}>{item.current}</span>
              <button onClick={() => onUpdate(item.id, item.current + 1)} style={{ padding: '6px 10px', background: GOLD, border: 'none', cursor: 'pointer', fontSize: 16, color: '#1A1714' }}>+</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

// ═══════════════════════════════════
// SHARED: Chores List
// ═══════════════════════════════════
function ChoresList({ chores, onComplete, label }) {
  if (chores.length === 0) return null
  return (
    <>
      <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 12 }}>{label}</div>
      <div className="card">
        {chores.map((c, i) => (
          <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < chores.length - 1 ? '0.5px solid #E8E2D9' : 'none' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: c.status === 'completed' ? '#7A7268' : '#1A1714', textDecoration: c.status === 'completed' ? 'line-through' : 'none' }}>{c.title}</div>
              <div style={{ fontSize: 11, color: '#7A7268' }}>{c.description?.slice(0, 100)}</div>
              {c.priority === 'high' && <span style={{ fontSize: 10, color: '#D4453A', fontWeight: 600 }}>⚡ HIGH PRIORITY</span>}
            </div>
            {c.status !== 'completed' && (
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => onComplete(c.id)}
                style={{ padding: '6px 12px', background: '#2E7D52', border: 'none', color: '#fff', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: "'Jost', sans-serif", flexShrink: 0 }}>
                <CheckCircle size={12} style={{ marginRight: 4 }} /> Done
              </motion.button>
            )}
            {c.status === 'completed' && <span style={{ fontSize: 10, color: '#2E7D52' }}>✓ Completed</span>}
          </div>
        ))}
      </div>
    </>
  )
}

// Hardcoded staff map as fallback when DB not available
const STAFF_MAP = {
  // Front Desk
  'hana.bekele@kuriftu.com': { id: 'sa-fd1', name: 'Hana Bekele', email: 'hana.bekele@kuriftu.com', department: 'front-desk', role: 'Senior Receptionist', shiftStart: '07:00', shiftEnd: '15:00', isAvailable: true },
  'dawit.tadesse@kuriftu.com': { id: 'sa-fd2', name: 'Dawit Tadesse', email: 'dawit.tadesse@kuriftu.com', department: 'front-desk', role: 'Receptionist', shiftStart: '15:00', shiftEnd: '23:00', isAvailable: true },
  // Spa
  'selam.alemu@kuriftu.com': { id: 'sa-sp1', name: 'Selam Alemu', email: 'selam.alemu@kuriftu.com', department: 'spa', role: 'Lead Therapist', shiftStart: '08:00', shiftEnd: '16:00', isAvailable: true },
  'yonas.gebre@kuriftu.com': { id: 'sa-sp2', name: 'Yonas Gebre', email: 'yonas.gebre@kuriftu.com', department: 'spa', role: 'Massage Therapist', shiftStart: '10:00', shiftEnd: '18:00', isAvailable: true },
  // Restaurant
  'tigist.haile@kuriftu.com': { id: 'sa-rs1', name: 'Tigist Haile', email: 'tigist.haile@kuriftu.com', department: 'restaurant', role: 'Head Chef', shiftStart: '06:00', shiftEnd: '14:00', isAvailable: true },
  'abel.mekonnen@kuriftu.com': { id: 'sa-rs2', name: 'Abel Mekonnen', email: 'abel.mekonnen@kuriftu.com', department: 'restaurant', role: 'Waiter', shiftStart: '11:00', shiftEnd: '19:00', isAvailable: true },
  // Housekeeping
  'meron.assefa@kuriftu.com': { id: 'sa-hk1', name: 'Meron Assefa', email: 'meron.assefa@kuriftu.com', department: 'housekeeping', role: 'Head Housekeeper', shiftStart: '07:00', shiftEnd: '15:00', isAvailable: true },
  'kidus.wondimu@kuriftu.com': { id: 'sa-hk2', name: 'Kidus Wondimu', email: 'kidus.wondimu@kuriftu.com', department: 'housekeeping', role: 'Housekeeper', shiftStart: '15:00', shiftEnd: '23:00', isAvailable: true },
  // Maintenance
  'daniel.tesfaye@kuriftu.com': { id: 'sa-mt1', name: 'Daniel Tesfaye', email: 'daniel.tesfaye@kuriftu.com', department: 'maintenance', role: 'Lead Technician', shiftStart: '08:00', shiftEnd: '16:00', isAvailable: true },
  'rahel.desta@kuriftu.com': { id: 'sa-mt2', name: 'Rahel Desta', email: 'rahel.desta@kuriftu.com', department: 'maintenance', role: 'Technician', shiftStart: '16:00', shiftEnd: '00:00', isAvailable: true },
  // Security
  'solomon.kebede@kuriftu.com': { id: 'sa-sc1', name: 'Solomon Kebede', email: 'solomon.kebede@kuriftu.com', department: 'security', role: 'Security Lead', shiftStart: '06:00', shiftEnd: '14:00', isAvailable: true },
  'bethlehem.girma@kuriftu.com': { id: 'sa-sc2', name: 'Bethlehem Girma', email: 'bethlehem.girma@kuriftu.com', department: 'security', role: 'Security Guard', shiftStart: '14:00', shiftEnd: '22:00', isAvailable: true },
  // Recreation
  'nathnael.yohannes@kuriftu.com': { id: 'sa-re1', name: 'Nathnael Yohannes', email: 'nathnael.yohannes@kuriftu.com', department: 'recreation', role: 'Activities Coordinator', shiftStart: '09:00', shiftEnd: '17:00', isAvailable: true },
  'lulit.bezuayehu@kuriftu.com': { id: 'sa-re2', name: 'Lulit Bezuayehu', email: 'lulit.bezuayehu@kuriftu.com', department: 'recreation', role: 'Tour Guide', shiftStart: '10:00', shiftEnd: '18:00', isAvailable: true },
}

// ═══════════════════════════════════
// MAIN STAFF PORTAL
// ═══════════════════════════════════
export default function StaffPortalPage() {
  const [staff, setStaff] = useState(null)
  const [authUser, setAuthUser] = useState(null)
  const [chores, setChores] = useState([])
  const [bookings, setBookings] = useState([])
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [availToggle, setAvailToggle] = useState(true)
  const [reasonInput, setReasonInput] = useState('')
  const [aiMsg, setAiMsg] = useState('')
  const [notifications, setNotifications] = useState([])
  const [showNotifs, setShowNotifs] = useState(false)
  const [staffSchedules, setStaffSchedules] = useState([])
  const [scheduleWeekStart, setScheduleWeekStart] = useState(new Date())

  const loadStaffSchedules = async () => {
    if (!staff?.id) return
    try {
      const allSchedules = await fetchAllSchedules(scheduleWeekStart)
      const mySchedules = allSchedules.filter(s => s.staffId === staff.id)
      setStaffSchedules(mySchedules)
    } catch (e) {
      console.warn('Load staff schedules error:', e)
    }
  }

  useEffect(() => {
    if (staff?.id) {
      loadStaffSchedules()
    }
  }, [staff, scheduleWeekStart])

  const loadPortalData = async (dept) => {
    const department = dept || 'front-desk'
    const [ch, bk, inv, notifs] = await Promise.all([
      fetchChores(department), 
      fetchBookings(), 
      fetchInventoryByDepartment(department),
      getStaffNotifications(department)
    ])
    setChores(ch); setBookings(bk); setInventory(inv || []); setNotifications(notifs || [])
  }

  // Auto-detect existing auth session on mount
  useEffect(() => {
    const init = async () => {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        const email = session.user.email
        // Try DB first
        let staffData = null
        try {
          const accounts = await fetchStaffAccounts()
          staffData = accounts.find(s => s.email === email)
        } catch (e) { /* DB not ready */ }
        // Fallback to hardcoded map
        if (!staffData && STAFF_MAP[email]) {
          staffData = STAFF_MAP[email]
        }
        if (staffData) {
          setStaff(staffData)
          setAuthUser(session.user)
          setAvailToggle(staffData.isAvailable !== false)
          await loadPortalData(staffData.department)
        }
      }
      setLoading(false)
    }
    init()
  }, [])

  const handleLogin = async (staffData, user) => {
    setStaff(staffData); setAuthUser(user); setAvailToggle(staffData.isAvailable !== false)
    const dept = staffData.department || 'front-desk'
    const inv = await fetchInventoryByDepartment(dept)
    setInventory(inv && inv.length > 0 ? inv : [])
    await loadPortalData(dept)
    // Load notifications for department
    const notifs = await getStaffNotifications(dept)
    setNotifications(notifs || [])
    // Load chores for department
    const deptChores = await fetchChores(dept)
    setChores(deptChores || [])
  }
  
  // Load data and subscribe to realtime updates
  useEffect(() => {
    if (!staff?.department) return
    
    const loadData = async () => {
      const [notifData, choreData] = await Promise.all([
        getStaffNotifications(staff.department),
        fetchChores(staff.department)
      ])
      setNotifications(notifData)
      setChores(choreData)
    }
    loadData()

    // Subscribe to chores table changes via Supabase Realtime
    let channel
    if (supabase) {
      channel = supabase
        .channel('chores-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'chores' }, (payload) => {
          console.log('Realtime chore update:', payload)
          fetchChores(staff.department).then(setChores)
        })
        .subscribe()
    }

    // Fallback: poll every 5 seconds
    const pollInterval = setInterval(() => {
      fetchChores(staff.department).then(setChores)
    }, 5000)
    
    return () => {
      if (channel) supabase.removeChannel(channel)
      clearInterval(pollInterval)
    }
  }, [staff?.department])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setStaff(null); setAuthUser(null)
    window.location.href = '/signin'
  }

  // Availability toggle with AI validation
  const handleAvailToggle = async () => {
    if (availToggle) {
      if (!reasonInput.trim()) { setAiMsg('Please provide a reason.'); return }
      const isValid = aiValidateReason(reasonInput)
      if (isValid) {
        await updateStaffAvailability(staff.id, false, reasonInput)
        setAvailToggle(false); setAiMsg('✅ AI approved. You are marked unavailable.'); setReasonInput('')
        setStaff(prev => ({ ...prev, isAvailable: false, unavailableReason: reasonInput }))
      } else {
        setAiMsg('⚠️ AI: This reason may not be sufficient. Please contact your admin for approval, or provide a more specific reason.')
      }
    } else {
      await updateStaffAvailability(staff.id, true, null)
      setAvailToggle(true); setAiMsg('✅ You are back online.'); setReasonInput('')
      setStaff(prev => ({ ...prev, isAvailable: true, unavailableReason: null }))
    }
  }

  // Front desk: change booking status + auto-generate chores
  const handleBookingStatusChange = async (id, newStatus) => {
    const booking = bookings.find(b => b.id === id)
    await updateBookingStatus(id, newStatus)
    if (newStatus === 'checked-out' && booking) {
      console.log('Generating checkout chore for room:', booking.room)
      try {
        const result = await generateCheckoutChore(booking.room, booking.guestName)
        console.log('Chore created:', result)
      } catch (e) { console.error('Chore gen failed:', e) }
    }
    await loadPortalData(staff?.department)
  }

  const handleChoreComplete = async (id) => {
    await updateChoreStatus(id, 'completed')
    await loadPortalData(staff?.department)
  }

  const handleInventoryUpdate = async (id, newStock) => {
    // Update locally first for instant feedback
    setInventory(prev => prev.map(item => 
      item.id === id ? { ...item, current: newStock } : item
    ))
    // Then save to DB
    await updateInventoryStock(id, newStock)
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#1A1714', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} style={{ width: 32, height: 32, border: `2px solid ${GOLD}`, borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 16px' }} />
        <div style={{ color: GOLD, fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Loading Staff Portal...</div>
      </div>
    </div>
  )

  if (!staff) return <StaffLogin onLogin={handleLogin} />

  const dept = staff.department

  return (
    <div style={{ minHeight: '100vh', background: '#F5F1EA' }}>
      {/* Top Bar */}
      <div style={{ background: '#1A1714', padding: '14px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 28, height: 28, border: `1.5px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Cormorant Garamond', serif", fontSize: 13, color: GOLD }}>K</div>
          <div>
            <span style={{ fontSize: 12, color: '#fff', fontWeight: 500, letterSpacing: '0.08em' }}>KURIFTU </span>
            <span style={{ fontSize: 10, color: GOLD, letterSpacing: '0.15em' }}>STAFF PORTAL</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Notification Bell */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setShowNotifs(!showNotifs)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff' }}>
              <Bell size={18} />
              {notifications.filter(n => !n.read).length > 0 && (
                <span style={{ position: 'absolute', top: -4, right: -4, background: '#D4453A', color: '#fff', fontSize: 9, padding: '2px 5px', borderRadius: 10 }}>
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </button>
            {showNotifs && (
              <div style={{ position: 'absolute', top: 30, right: 0, width: 280, background: '#fff', border: '0.5px solid #E8E2D9', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 100, maxHeight: 300, overflow: 'auto' }}>
                <div style={{ padding: '10px 14px', borderBottom: '0.5px solid #E8E2D9', fontWeight: 500, fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
                  Notifications
                  <button onClick={() => setShowNotifs(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={14} /></button>
                </div>
                {notifications.length === 0 ? (
                  <div style={{ padding: 20, textAlign: 'center', color: '#7A7268', fontSize: 11 }}>No notifications</div>
                ) : notifications.slice(0, 10).map(n => (
                  <div key={n.id} onClick={() => markNotificationRead(n.id)} style={{ padding: '10px 14px', borderBottom: '0.5px solid #E8E2D9', background: n.read ? '#fff' : 'rgba(184,150,90,0.05)', cursor: 'pointer' }}>
                    <div style={{ fontSize: 11, fontWeight: n.read ? 400 : 500 }}>{n.message}</div>
                    <div style={{ fontSize: 10, color: '#7A7268', marginTop: 4 }}>{new Date(n.time).toLocaleTimeString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#fff' }}>{staff.name}</div>
            <div style={{ fontSize: 10, color: GOLD }}>{DEPT_LABELS[dept] || dept}</div>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 14px', background: 'rgba(255,255,255,0.06)', border: '0.5px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: "'Jost', sans-serif" }}>
            <LogOut size={12} /> Sign Out
          </motion.button>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '28px 24px' }}>
        {/* Greeting */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7A7268', marginBottom: 4 }}>{DEPT_LABELS[dept] || dept}</div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 300, color: '#1A1714', margin: 0 }}>
            Welcome, <em style={{ color: GOLD }}>{staff.name.split(' ')[0]}</em>
          </h1>
          <div style={{ fontSize: 12, color: '#7A7268', marginTop: 4 }}>
            Shift: {staff.shiftStart?.slice(0, 5)} – {staff.shiftEnd?.slice(0, 5)} · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
        </motion.div>

        {/* My Schedule Calendar */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="card" style={{ marginBottom: 20, padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={16} style={{ color: GOLD }} />
              <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1714' }}>My Schedule</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={() => { const d = new Date(scheduleWeekStart); d.setDate(d.getDate() - 7); setScheduleWeekStart(d) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7A7268' }}><ChevronLeft size={16} /></button>
              <span style={{ fontSize: 11, color: '#7A7268' }}>
                {new Date(getWeekDates(scheduleWeekStart)[0]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(getWeekDates(scheduleWeekStart)[6]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
              <button onClick={() => { const d = new Date(scheduleWeekStart); d.setDate(d.getDate() + 7); setScheduleWeekStart(d) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7A7268' }}><ChevronRight size={16} /></button>
            </div>
          </div>
          {staffSchedules.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: '#7A7268', fontSize: 12 }}>
              No schedules assigned for this week
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
              {getWeekDates(scheduleWeekStart).map((date, i) => {
                const daySchedules = staffSchedules.filter(s => s.date === date)
                const isToday = new Date().toISOString().split('T')[0] === date
                return (
                  <div key={date} style={{ padding: 10, background: isToday ? 'rgba(184,150,90,0.1)' : '#F5F1EA', borderRadius: 8, border: isToday ? `1px solid ${GOLD}` : 'none' }}>
                    <div style={{ fontSize: 9, color: '#7A7268', textAlign: 'center', marginBottom: 6, textTransform: 'uppercase' }}>
                      {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}
                    </div>
                    <div style={{ fontSize: 11, color: '#1A1714', textAlign: 'center', marginBottom: 8 }}>{new Date(date).getDate()}</div>
                    {daySchedules.length === 0 ? (
                      <div style={{ fontSize: 9, color: '#7A7268', textAlign: 'center' }}>No shift</div>
                    ) : daySchedules.map((sch, j) => (
                      <div key={j} style={{ fontSize: 9, color: sch.status === 'unavailable' ? '#D4453A' : '#2E7D52', textAlign: 'center', marginBottom: 2 }}>
                        {sch.shiftType === 'morning' ? '🌅' : sch.shiftType === 'evening' ? '🌙' : '📅'} {sch.shiftStart?.slice(0,5)}-{sch.shiftEnd?.slice(0,5)}
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </motion.div>

        {/* Availability Toggle */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="card" style={{ marginBottom: 20, padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: availToggle ? 0 : 12 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1714' }}>Availability Status</div>
              <div style={{ fontSize: 11, color: availToggle ? '#2E7D52' : '#D4453A' }}>{availToggle ? 'You are available for assignments' : 'You are marked unavailable'}</div>
            </div>
            {availToggle ? (
              <button onClick={() => setAvailToggle('requesting')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2E7D52' }}><ToggleRight size={32} /></button>
            ) : (
              <button onClick={handleAvailToggle} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#D4453A' }}><ToggleLeft size={32} /></button>
            )}
          </div>
          {availToggle === 'requesting' && (
            <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268', display: 'block', marginBottom: 4 }}>Why are you unavailable?</label>
                <input value={reasonInput} onChange={e => { setReasonInput(e.target.value); setAiMsg('') }} placeholder="e.g. Feeling sick, doctor appointment..."
                  style={{ width: '100%', padding: '10px 14px', border: '0.5px solid #E8E2D9', fontFamily: "'Jost', sans-serif", fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
              </div>
              <motion.button whileHover={{ scale: 1.02 }} onClick={() => { setAvailToggle(true); handleAvailToggle() }}
                style={{ padding: '10px 18px', background: GOLD, border: 'none', cursor: 'pointer', fontFamily: "'Jost', sans-serif", fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#1A1714', whiteSpace: 'nowrap' }}>
                Submit
              </motion.button>
              <button onClick={() => { setAvailToggle(true); setReasonInput(''); setAiMsg('') }}
                style={{ padding: '10px 14px', background: 'none', border: '0.5px solid #E8E2D9', cursor: 'pointer', fontFamily: "'Jost', sans-serif", fontSize: 10, color: '#7A7268' }}>
                Cancel
              </button>
            </div>
          )}
          {aiMsg && <div style={{ marginTop: 8, padding: '8px 12px', background: aiMsg.startsWith('✅') ? 'rgba(46,125,82,0.08)' : 'rgba(212,69,58,0.06)', borderLeft: `3px solid ${aiMsg.startsWith('✅') ? '#2E7D52' : '#D4822A'}`, fontSize: 12 }}>{aiMsg}</div>}
        </motion.div>

        {/* Department-specific content */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          {dept === 'front-desk' && <FrontDeskDashboard staff={staff} bookings={bookings} chores={chores} inventory={inventory} onStatusChange={handleBookingStatusChange} onComplete={handleChoreComplete} onInventoryUpdate={handleInventoryUpdate} />}
          {dept === 'spa' && <SpaDashboard staff={staff} chores={chores} inventory={inventory} onComplete={handleChoreComplete} onInventoryUpdate={handleInventoryUpdate} />}
          {dept === 'restaurant' && <RestaurantDashboard staff={staff} chores={chores} inventory={inventory} onComplete={handleChoreComplete} onInventoryUpdate={handleInventoryUpdate} />}
          {dept === 'housekeeping' && <HousekeepingDashboard staff={staff} chores={chores} inventory={inventory} onComplete={handleChoreComplete} onInventoryUpdate={handleInventoryUpdate} />}
          {dept === 'maintenance' && <MaintenanceDashboard staff={staff} chores={chores} inventory={inventory} onComplete={handleChoreComplete} onInventoryUpdate={handleInventoryUpdate} />}
          {dept === 'security' && <SecurityDashboard staff={staff} chores={chores} inventory={inventory} onComplete={handleChoreComplete} onInventoryUpdate={handleInventoryUpdate} />}
          {dept === 'recreation' && <RecreationDashboard staff={staff} chores={chores} inventory={inventory} onComplete={handleChoreComplete} onInventoryUpdate={handleInventoryUpdate} />}
        </motion.div>
      </div>
    </div>
  )
}
