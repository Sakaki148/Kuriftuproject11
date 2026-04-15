import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Send, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getConciergeResponse } from '../lib/groqClient'
import { signIn as authSignIn } from '../lib/authService'
import useStore from '../store/useStore'

const GOLD = '#B8965A'
const CHARCOAL = '#1A1714'
const MUTED = '#6B6560'
const CREAM = '#EDE6DB'
const PANEL_GRADIENT = 'linear-gradient(165deg, #FDFCF9 0%, #F5EFE6 45%, #EDE6DB 100%)'
const HEADER_GRADIENT = 'linear-gradient(180deg, #2E2822 0%, #1A1714 50%, #12100D 100%)'
const USER_BUBBLE_GRAD = 'linear-gradient(145deg, #C9A86A 0%, #B8965A 45%, #9E7A45 100%)'
const GOLD_SOFT = 'rgba(184, 150, 90, 0.2)'
const SHADOW_PANEL = '0 24px 64px rgba(18, 14, 10, 0.18), 0 8px 20px rgba(18, 14, 10, 0.08), inset 0 1px 0 rgba(255,255,255,0.6)'

const ROOM_TYPES = [
  { id: 'V-101', name: 'Kuriftu Deluxe Suite', type: 'Deluxe', price: 8500, maxGuests: 2, rating: 4.8, img: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&q=80', desc: 'Garden paths, city views, private fireplace. Perfect for couples.' },
  { id: 'V-103', name: 'Kuriftu Premium Panorama', type: 'Panorama', price: 9000, maxGuests: 2, rating: 4.9, img: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80', desc: 'Hilltop panoramic views, private plunge pool, outdoor dining terrace.' },
  { id: 'V-201', name: 'Kuriftu Family Suite', type: 'Family', price: 12000, maxGuests: 4, rating: 4.8, img: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=600&q=80', desc: 'Spacious family villa with twin beds, garden access, living area.' },
  { id: 'V-202', name: 'Kuriftu Grand Family', type: 'Family', price: 12500, maxGuests: 6, rating: 4.9, img: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=600&q=80', desc: 'Grandest family retreat, direct pool access, premium entertainment.' },
]

function parseResponse(text) {
  const imageMatch = text.match(/\[IMAGE:(\w+)\]/)
  let cleanText = text.replace(/\[IMAGE:\w+\]/g, "").trim()
  let imageUrl = null
  let imageLabel = null
  if (imageMatch) {
    const imgs = {
      deluxe_suite: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&q=80",
      family_suite: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=600&q=80",
    }
    if (imgs[imageMatch[1]]) { imageUrl = imgs[imageMatch[1]]; imageLabel = imageMatch[1].replace(/_/g, ' ') }
  }
  return { text: cleanText, imageUrl, imageLabel }
}

const WELCOME_TEXT = `Selam — welcome to Kuriftu Resort & Spa.

I'm Kuriftu, your AI concierge. You can:
• Ask about rooms, spa, dining, and the resort
• Tap **Book a room** — then use the calendars and chips (no need to type dates)
• Say "my bookings", "cancel my booking", or "change my booking" when signed in

How can I help you today?`

const OCCASIONS = ['Vacation', 'Honeymoon', 'Business', 'Family trip', 'Anniversary', 'Birthday', 'Other']

const ROOM_QUICK_PICKS = [
  { label: 'Deluxe', msg: 'deluxe suite' },
  { label: 'Panorama', msg: 'panorama' },
  { label: 'Family', msg: 'family suite' },
  { label: 'Grand Family', msg: 'grand family' },
]

function formatFriendlyISODate(iso) {
  if (!iso) return ''
  try {
    const d = new Date(`${iso}T12:00:00`)
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return iso
  }
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function addDaysISO(iso, n) {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

/** Local calendar date → YYYY-MM-DD (avoids UTC shift from toISOString). */
function toISOLocalDate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/**
 * Price / max guests for summary & confirm when `room` is a catalog id (V-101) or a Supabase rooms.id (UUID).
 */
function resolveChatRoomQuote(roomId, roomName, availableRooms = [], storeRooms = []) {
  const lists = [availableRooms, storeRooms, ROOM_TYPES]
  for (const list of lists) {
    if (!Array.isArray(list) || list.length === 0) continue
    if (roomId) {
      const byId = list.find((r) => r && r.id === roomId)
      if (byId != null && typeof byId.price === 'number' && !Number.isNaN(byId.price)) {
        const maxG = byId.maxGuests ?? byId.max_guests
        return { price: byId.price, maxGuests: typeof maxG === 'number' ? maxG : 10 }
      }
    }
  }
  const nm = (roomName || '').toLowerCase().trim()
  if (nm) {
    const cat =
      ROOM_TYPES.find((r) => r.name.toLowerCase() === nm) ||
      ROOM_TYPES.find((r) => nm.includes((r.type || '').toLowerCase()))
    if (cat) return { price: cat.price, maxGuests: cat.maxGuests }
    for (const list of lists) {
      if (!Array.isArray(list) || list.length === 0) continue
      const byName = list.find((r) => r && (r.name || '').toLowerCase() === nm)
      if (byName != null && typeof byName.price === 'number') {
        const maxG = byName.maxGuests ?? byName.max_guests
        return { price: byName.price, maxGuests: typeof maxG === 'number' ? maxG : 10 }
      }
    }
  }
  return null
}

function KuriftuMonthCalendar({ value, minISO, maxISO, onSelect }) {
  const parseISO = (iso) => {
    if (!iso) return null
    const [y, mo, d] = iso.split('-').map(Number)
    if (!y || !mo || !d) return null
    return { y, m: mo - 1, d }
  }

  const [{ y, m }, setYM] = useState(() => {
    const p = parseISO(value) || parseISO(minISO) || parseISO(todayISO())
    return { y: p.y, m: p.m }
  })

  useEffect(() => {
    const p = parseISO(value) || parseISO(minISO) || parseISO(todayISO())
    setYM({ y: p.y, m: p.m })
  }, [minISO, maxISO, value])

  const first = new Date(y, m, 1)
  const lastDay = new Date(y, m + 1, 0).getDate()
  const lead = first.getDay()
  const monthLabel = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  const prevMonth = () => {
    setYM((cur) => {
      let nm = cur.m - 1
      let ny = cur.y
      if (nm < 0) {
        nm = 11
        ny -= 1
      }
      return { y: ny, m: nm }
    })
  }
  const nextMonth = () => {
    setYM((cur) => {
      let nm = cur.m + 1
      let ny = cur.y
      if (nm > 11) {
        nm = 0
        ny += 1
      }
      return { y: ny, m: nm }
    })
  }

  const cells = []
  for (let i = 0; i < lead; i++) cells.push({ type: 'empty', key: `e-${i}` })
  for (let d = 1; d <= lastDay; d++) {
    const iso = toISOLocalDate(y, m, d)
    const dis = (minISO && iso < minISO) || (maxISO && iso > maxISO)
    cells.push({ type: 'day', d, iso, dis, key: iso })
  }

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF8F4 100%)',
        border: `1px solid ${GOLD_SOFT}`,
        borderRadius: 12,
        padding: '10px 10px 12px',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Previous month"
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: 4,
            color: CHARCOAL,
            display: 'flex',
            alignItems: 'center',
            borderRadius: 8,
          }}
        >
          <ChevronLeft size={18} strokeWidth={1.75} />
        </button>
        <span
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: 15,
            fontWeight: 500,
            color: CHARCOAL,
          }}
        >
          {monthLabel}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          aria-label="Next month"
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: 4,
            color: CHARCOAL,
            display: 'flex',
            alignItems: 'center',
            borderRadius: 8,
          }}
        >
          <ChevronRight size={18} strokeWidth={1.75} />
        </button>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 2,
          textAlign: 'center',
          fontSize: 9,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: MUTED,
          marginBottom: 4,
        }}
      >
        {weekdays.map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {cells.map((c) =>
          c.type === 'empty' ? (
            <div key={c.key} />
          ) : (
            <button
              key={c.key}
              type="button"
              disabled={c.dis}
              onClick={() => !c.dis && onSelect(c.iso)}
              style={{
                aspectRatio: '1',
                minHeight: 32,
                borderRadius: 8,
                border:
                  value === c.iso
                    ? `2px solid ${GOLD}`
                    : c.dis
                      ? '1px solid transparent'
                      : '1px solid rgba(26,23,20,0.06)',
                background:
                  value === c.iso
                    ? 'linear-gradient(145deg, #E8D4B0 0%, #D4B87A 45%, #C9A86A 100%)'
                    : c.dis
                      ? 'transparent'
                      : 'rgba(255,255,255,0.7)',
                color: c.dis ? '#C4BDB2' : CHARCOAL,
                fontSize: 12,
                fontFamily: "'Jost', sans-serif",
                fontWeight: value === c.iso ? 600 : 400,
                cursor: c.dis ? 'default' : 'pointer',
                opacity: c.dis ? 0.45 : 1,
              }}
            >
              {c.d}
            </button>
          ),
        )}
      </div>
      {value ? (
        <div
          style={{
            marginTop: 10,
            fontSize: 11,
            color: MUTED,
            textAlign: 'center',
            fontFamily: "'Jost', sans-serif",
          }}
        >
          Selected: <span style={{ color: CHARCOAL, fontWeight: 500 }}>{formatFriendlyISODate(value)}</span>
        </div>
      ) : (
        <div style={{ marginTop: 8, fontSize: 10, color: MUTED, textAlign: 'center' }}>Tap a date</div>
      )}
    </div>
  )
}

const TypingDots = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
    {[0, 1, 2].map((i) => (
      <motion.div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: GOLD }}
        animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2, ease: "easeInOut" }} />
    ))}
  </div>
)

function RoomCard({ room, onSelect, selected, disabled }) {
  const imgSrc = room.img || room.image || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&q=80'
  const desc = room.desc || room.description || ''
  const rating = room.rating != null && !Number.isNaN(Number(room.rating)) ? Number(room.rating) : 4.8
  const idLabel = room.number != null ? String(room.number) : String(room.id).slice(0, 8)
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      whileHover={!disabled ? { y: -3, boxShadow: '0 12px 28px rgba(26,23,20,0.12)' } : {}}
      onClick={() => !disabled && onSelect(room)}
      style={{
        background: '#fff',
        border: selected ? `2px solid ${GOLD}` : disabled ? '1px solid #e8e4dc' : '1px solid rgba(26,23,20,0.06)',
        borderRadius: 14,
        overflow: 'hidden',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'border-color 0.2s, box-shadow 0.2s',
        marginBottom: 10,
        boxShadow: selected ? '0 4px 20px rgba(184,150,90,0.2)' : '0 2px 8px rgba(26,23,20,0.06)',
      }}>
      <img src={imgSrc} alt={room.name} style={{ width: '100%', height: 108, objectFit: 'cover' }} />
      <div style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{ fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: MUTED }}>{idLabel} · {room.type}</span>
          <span style={{ fontSize: 10, color: GOLD, fontWeight: 600 }}>★ {rating}</span>
        </div>
        <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 15, fontWeight: 500, color: CHARCOAL, marginBottom: 4 }}>{room.name}</div>
        <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.5, marginBottom: 8 }}>{desc}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 16, color: CHARCOAL }}>ETB {room.price.toLocaleString()}<span style={{ fontSize: 10, color: MUTED }}>/night</span></span>
          <span style={{ fontSize: 9, color: disabled ? '#999' : GOLD, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500 }}>{disabled ? 'Unavailable' : `Max ${room.maxGuests} guests`}</span>
        </div>
      </div>
    </motion.div>
  )
}

function SignInPrompt({ onSignedIn }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const setUser = useStore(s => s.setUser)
  const setUserRole = useStore(s => s.setUserRole)

  const handleSignIn = async () => {
    if (!email || !password) return
    setError(''); setLoading(true)
    try {
      const data = await authSignIn(email, password)
      setUser(data.user); setUserRole('guest'); onSignedIn(data.user)
    } catch (err) { setError(err.message || 'Sign in failed') }
    setLoading(false)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'linear-gradient(180deg, #FFFCF8 0%, #FAF6F0 100%)',
        border: '1px solid rgba(184,150,90,0.25)',
        borderLeft: `4px solid ${GOLD}`,
        padding: '16px 18px',
        borderRadius: 14,
        marginBottom: 8,
        boxShadow: '0 4px 16px rgba(26,23,20,0.06)',
      }}>
      <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: GOLD, marginBottom: 12, fontWeight: 600 }}>Sign in to continue</div>
      {error && <div style={{ fontSize: 12, color: '#C0392B', marginBottom: 10 }}>{error}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email"
          style={{ padding: '10px 12px', border: '1px solid rgba(26,23,20,0.08)', fontSize: 13, outline: 'none', borderRadius: 10, fontFamily: "'Jost', sans-serif", background: '#fff' }}
          onFocus={e => e.target.style.borderColor = GOLD} onBlur={e => e.target.style.borderColor = 'rgba(26,23,20,0.08)'} />
        <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password"
          style={{ padding: '10px 12px', border: '1px solid rgba(26,23,20,0.08)', fontSize: 13, outline: 'none', borderRadius: 10, fontFamily: "'Jost', sans-serif", background: '#fff' }}
          onFocus={e => e.target.style.borderColor = GOLD} onBlur={e => e.target.style.borderColor = 'rgba(26,23,20,0.08)'} />
        <button onClick={handleSignIn} disabled={loading || !email || !password}
          style={{
            padding: '11px',
            background: (email && password) ? USER_BUBBLE_GRAD : '#E5E0D8',
            border: 'none',
            cursor: (email && password) ? 'pointer' : 'default',
            fontSize: 11,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            fontWeight: 600,
            color: (email && password) ? CHARCOAL : MUTED,
            borderRadius: 10,
            fontFamily: "'Jost', sans-serif",
            boxShadow: (email && password) ? '0 2px 8px rgba(184,150,90,0.35)' : 'none',
          }}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </div>
    </motion.div>
  )
}


// ═══════════════════════════════════
// MAIN CHAT WIDGET
// ═══════════════════════════════════

export default function ChatWidget() {
  const navigate = useNavigate()
  const user = useStore(s => s.user)
  const addBooking = useStore(s => s.addBooking)
  const cancelBooking = useStore(s => s.cancelBooking)
  const modifyBooking = useStore(s => s.modifyBooking)
  const bookings = useStore(s => s.bookings)
  const rooms = useStore(s => s.rooms)
  const checkAvailability = useStore(s => s.checkAvailability)
  const getAvailableRooms = useStore(s => s.getAvailableRooms)

  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([{
    id: 1, role: 'ai',
    text: WELCOME_TEXT,
    time: 'Now', rooms: null, showSignIn: false,
  }])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [unread, setUnread] = useState(0)
  const bottomRef = useRef(null)
  const chatHistoryRef = useRef([])

  // Booking flow
  const [bookingFlow, setBookingFlow] = useState(null)
  const [bookingData, setBookingData] = useState({
    room: null, roomName: '', checkIn: '', checkOut: '', guests: 2, occasion: 'Vacation', preferences: '',
  })
  const [availableRooms, setAvailableRooms] = useState(ROOM_TYPES)
  const bookingFlowRef = useRef(null)
  const bookingDataRef = useRef({ room: null, roomName: '', checkIn: '', checkOut: '', guests: 2, occasion: 'Vacation', preferences: '' })

  useEffect(() => { bookingFlowRef.current = bookingFlow }, [bookingFlow])
  useEffect(() => { bookingDataRef.current = bookingData }, [bookingData])

  const setFlow = (flow) => { bookingFlowRef.current = flow; setBookingFlow(flow) }
  const setData = (updater) => {
    setBookingData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      bookingDataRef.current = next
      return next
    })
  }
  const resetBooking = () => {
    const empty = { room: null, roomName: '', checkIn: '', checkOut: '', guests: 2, occasion: 'Vacation', preferences: '' }
    bookingFlowRef.current = null; bookingDataRef.current = empty
    setBookingFlow(null); setBookingData(empty)
  }

  useEffect(() => {
    if (isOpen) { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); setUnread(0) }
  }, [messages, isTyping, isOpen])

  useEffect(() => {
    const open = () => setIsOpen(true)
    window.addEventListener('kuriftu-open-chat', open)
    return () => window.removeEventListener('kuriftu-open-chat', open)
  }, [])

  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })

  const addAIMessage = (text, opts = {}) => {
    const { text: cleanText, imageUrl, imageLabel } = parseResponse(text)
    setMessages(prev => [...prev, {
      id: Date.now() + Math.random(), role: 'ai', text: cleanText,
      time: now(), imageUrl, imageLabel,
      rooms: opts.rooms || null, showSignIn: opts.showSignIn || false,
    }])
    if (!isOpen) setUnread(prev => prev + 1)
  }

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', text, time: now(), rooms: null, showSignIn: false }])
  }

  // ─── Intent Detection ───
  const isBookingIntent = (msg) => {
    const l = msg.toLowerCase()
    return (l.includes('book') && (l.includes('room') || l.includes('suite') || l.includes('villa') || l.includes('stay')))
      || l === 'book a room' || l === 'book' || l === 'i want to book' || l === 'reserve a room'
  }
  const isShowRoomsIntent = (msg) => {
    const l = msg.toLowerCase()
    return (l.includes('show') && l.includes('room')) || l === 'rooms' || l === 'show all rooms'
      || l === 'see rooms' || l === 'available rooms' || l === 'what rooms do you have'
      || (l.includes('what') && l.includes('room') && (l.includes('have') || l.includes('offer') || l.includes('you')))
      || l.includes('room types') || l.includes('types of room') || l.includes('list of room')
  }
  const isCancelIntent = (msg) => {
    const l = msg.toLowerCase()
    return l.includes('cancel') && (l.includes('booking') || l.includes('reservation'))
  }
  const isModifyIntent = (msg) => {
    const l = msg.toLowerCase()
    return (l.includes('change') || l.includes('modify') || l.includes('update') || l.includes('reschedule'))
      && (l.includes('booking') || l.includes('reservation') || l.includes('date') || l.includes('room'))
  }
  const isMyBookingsIntent = (msg) => {
    const l = msg.toLowerCase()
    return (l.includes('my') && l.includes('booking')) || l === 'my reservations' || l === 'show my bookings'
  }

  // ─── Date Extraction ───
  const extractDate = (text) => {
    let m = text.match(/(\d{4}-\d{2}-\d{2})/)
    if (m) return m[1]
    m = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/)
    if (m) return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`
    m = text.match(/(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec\w*)\s+(\d{4})/i)
    if (m) {
      const months = {jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12}
      const month = months[m[2].toLowerCase().substring(0,3)]
      if (month) return `${m[3]}-${String(month).padStart(2,'0')}-${m[1].padStart(2,'0')}`
    }
    const d = new Date(text)
    if (!isNaN(d) && d.getFullYear() > 2020) return d.toISOString().split('T')[0]
    return null
  }

  // ─── Room Matching ───
  const matchRoom = (msg) => {
    const l = msg.toLowerCase()
    if (l.includes('deluxe') && !l.includes('family')) return ROOM_TYPES[0]
    if (l.includes('panorama') || l.includes('premium')) return ROOM_TYPES[1]
    if (l.includes('family') && l.includes('grand')) return ROOM_TYPES[3]
    if (l.includes('family')) return ROOM_TYPES[2]
    if (l.includes('101') || l.includes('v-101')) return ROOM_TYPES[0]
    if (l.includes('103') || l.includes('v-103')) return ROOM_TYPES[1]
    if (l.includes('201') || l.includes('v-201')) return ROOM_TYPES[2]
    if (l.includes('202') || l.includes('v-202')) return ROOM_TYPES[3]
    if (l.trim() === '1' || l.includes('first')) return ROOM_TYPES[0]
    if (l.trim() === '2' || l.includes('second')) return ROOM_TYPES[1]
    if (l.trim() === '3' || l.includes('third')) return ROOM_TYPES[2]
    if (l.trim() === '4' || l.includes('fourth')) return ROOM_TYPES[3]
    return null
  }

  // ═══════════════════════════════════
  // BOOKING FLOW HANDLER
  // ═══════════════════════════════════
  const handleBookingFlow = async (msg) => {
    const flow = bookingFlowRef.current
    const data = bookingDataRef.current
    const l = msg.toLowerCase().trim()

    // ── ALWAYS: Confirm booking ──
    if (flow === 'confirming') {
      if (['confirm', 'yes', 'book it', 'yes please', 'confirm booking', 'y'].includes(l)) {
        setIsTyping(true)
        try {
          const fresh = bookingDataRef.current
          const quote = resolveChatRoomQuote(fresh.room, fresh.roomName, availableRooms, rooms)
          if (!quote) throw new Error('Room not found')
          const nights = Math.max(1, Math.round((new Date(fresh.checkOut) - new Date(fresh.checkIn)) / 86400000))
          const total = quote.price * nights
          const tax = Math.round(total * 0.15)

          // Check availability before booking
          const avail = await checkAvailability(fresh.room, fresh.checkIn, fresh.checkOut)
          if (!avail.available) {
            addAIMessage(`Sorry, the ${fresh.roomName} is no longer available for those dates. It was booked by another guest. Would you like to see alternative rooms?`)
            setFlow('select_room')
            setData(prev => ({ ...prev, checkIn: fresh.checkIn, checkOut: fresh.checkOut }))
            const rooms = await getAvailableRooms(fresh.checkIn, fresh.checkOut, fresh.guests)
            if (rooms.available.length > 0) {
              setAvailableRooms(rooms.available)
              addAIMessage("Here are available rooms for your dates:", { rooms: rooms.available })
            } else {
              addAIMessage("Unfortunately, no rooms are available for those dates. Try different dates?")
              resetBooking()
            }
            setIsTyping(false)
            return true
          }

          const result = await addBooking({
            guestName: user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Guest',
            guestEmail: user?.email || '',
            guestPhone: '',
            room: fresh.room, roomName: fresh.roomName,
            checkIn: fresh.checkIn, checkOut: fresh.checkOut,
            guests: fresh.guests, totalAmount: total + tax,
            occasion: fresh.occasion, preferences: fresh.preferences,
            userId: user?.id,
          })

          addAIMessage(`Your booking is confirmed and saved to your account.\n\n${fresh.roomName}\n${fresh.checkIn} → ${fresh.checkOut}\n${fresh.guests} guest(s) · ${fresh.occasion}\n${nights} night(s)\n\nTotal: ETB ${(total + tax).toLocaleString()} (incl. 15% tax)\n\nYou’ll see this under **My bookings** and on the dashboard. Housekeeping and the front desk have been notified. See you at Kuriftu African Village!`)
        } catch (err) {
          console.error('[BookingFlow] Error:', err)
          addAIMessage(`There was an issue: ${err.message}. Please try again or call us at +251 116 672 727.`)
        }
        setIsTyping(false)
        resetBooking()
        return true
      }
      if (['cancel', 'no', 'start over', 'n'].includes(l)) {
        resetBooking()
        addAIMessage("Booking cancelled. Let me know if you'd like to try again.")
        return true
      }
    }

    // ── Browse room types only (clears any stuck booking step — no date prompt) ──
    if (isShowRoomsIntent(msg) && !isBookingIntent(msg)) {
      resetBooking()
      addAIMessage(
        'Here are our villas and suites at Kuriftu African Village. Browse the cards below. To reserve with dates, say **book a room** (sign in required), or tap a room after signing in.',
        { rooms: ROOM_TYPES },
      )
      return true
    }

    // ── ALWAYS: Cancel existing booking ──
    if (isCancelIntent(msg) && !flow) {
      if (!user) { addAIMessage("Please sign in first to manage your bookings.", { showSignIn: true }); return true }
      const userBookings = bookings.filter(b => b.guestEmail === user.email && ['pending', 'confirmed'].includes(b.status))
      if (userBookings.length === 0) { addAIMessage("You don't have any active bookings to cancel."); return true }
      const b = userBookings[0]
      setIsTyping(true)
      try {
        await cancelBooking(b.id)
        addAIMessage(`Your booking for ${b.roomName || b.room} (${b.checkIn} → ${b.checkOut}) has been cancelled. The admin and housekeeping team have been notified.`)
      } catch (err) {
        addAIMessage(`Failed to cancel: ${err.message}. Please call +251 116 672 727.`)
      }
      setIsTyping(false)
      return true
    }

    // ── ALWAYS: Show my bookings ──
    if (isMyBookingsIntent(msg) && !flow) {
      if (!user) { addAIMessage("Please sign in first to view your bookings.", { showSignIn: true }); return true }
      const userBookings = bookings.filter(b => b.guestEmail === user.email)
      if (userBookings.length === 0) { addAIMessage("You don't have any bookings yet. Say 'book a room' to make one!"); return true }
      let text = `You have ${userBookings.length} booking(s):\n\n`
      userBookings.forEach(b => {
        text += `${b.roomName || b.room}\n${b.checkIn} → ${b.checkOut}\nStatus: ${b.status}\nETB ${b.totalAmount?.toLocaleString()}\n\n`
      })
      text += "To cancel, say 'cancel my booking'. To modify, say 'change my booking'."
      addAIMessage(text)
      return true
    }

    // ── ALWAYS: Modify booking ──
    if (isModifyIntent(msg) && !flow) {
      if (!user) { addAIMessage("Please sign in first to manage your bookings.", { showSignIn: true }); return true }
      const userBookings = bookings.filter(b => b.guestEmail === user.email && ['pending', 'confirmed'].includes(b.status))
      if (userBookings.length === 0) { addAIMessage("You don't have any active bookings to modify."); return true }
      const b = userBookings[0]
      setFlow('modifying')
      setData({ room: b.room, roomName: b.roomName, checkIn: '', checkOut: '', guests: b.guests, occasion: b.occasion || 'Vacation', preferences: b.preferences || '', _modifyBookingId: b.id })
      addAIMessage(`Your current booking: ${b.roomName || b.room}\n${b.checkIn} → ${b.checkOut}\n\nWhat would you like to change first? If you’re updating dates, tell me your new check-in day.`)
      return true
    }

    // ── Modify flow: collect new dates ──
    if (flow === 'modifying') {
      if (!data.checkIn || !data.checkOut) {
        const date = extractDate(msg)
        if (date) {
          if (!data.checkIn) {
            setData(prev => ({ ...prev, checkIn: date }))
            addAIMessage(`New check-in: ${formatFriendlyISODate(date)}. Pick your new check-out below.`)
          } else {
            if (new Date(`${date}T12:00:00`) <= new Date(`${data.checkIn}T12:00:00`)) {
              addAIMessage('Check-out must be after check-in. Choose a later date.')
              return true
            }
            setData(prev => ({ ...prev, checkOut: date }))
            // Apply modification
            setIsTyping(true)
            try {
              const nights = Math.max(1, Math.round((new Date(date) - new Date(data.checkIn)) / 86400000))
              const quote = resolveChatRoomQuote(data.room, data.roomName, availableRooms, rooms)
              if (!quote) {
                addAIMessage('Could not load room pricing (rooms list may still be syncing). Refresh the page and try again, or call +251 116 672 727.')
                setIsTyping(false)
                resetBooking()
                return true
              }
              const total = quote.price * nights
              const tax = Math.round(total * 0.15)

              const avail = await checkAvailability(data.room, data.checkIn, date)
              if (!avail.available) {
                addAIMessage(`Sorry, the ${data.roomName} is not available for ${data.checkIn} → ${date}. Try different dates?`)
                setData(prev => ({ ...prev, checkIn: '', checkOut: '' }))
                setIsTyping(false)
                return true
              }

              await modifyBooking(data._modifyBookingId, {
                checkIn: data.checkIn, checkOut: date,
                totalAmount: total + tax,
              })
              addAIMessage(`Booking updated!\n\n${data.roomName}\n${data.checkIn} → ${date}\n${nights} night(s)\nETB ${(total + tax).toLocaleString()}\n\nAdmin and housekeeping have been notified.`)
              resetBooking()
            } catch (err) {
              addAIMessage(`Modification failed: ${err.message}. Please call +251 116 672 727.`)
              resetBooking()
            }
            setIsTyping(false)
          }
          return true
        }
      }
    }

    // ── Step 0: Start booking (not the same as “show rooms”) ──
    if (isBookingIntent(msg) && !flow) {
      if (!user) { addAIMessage("To book a room, please sign in first.", { showSignIn: true }); return true }
      setData({ room: null, roomName: '', checkIn: '', checkOut: '', guests: 2, occasion: 'Vacation', preferences: '' })
      addAIMessage("Wonderful — when would you like to arrive? Use the **check-in calendar** below, or type a date.")
      setFlow('collecting_info')
      bookingFlowRef.current = 'collecting_info'
      return true
    }

    // ── Collecting Info Flow ──
    if (flow === 'collecting_info') {
      // Check-in
      if (!data.checkIn) {
        const date = extractDate(msg)
        if (date) {
          setData(prev => ({ ...prev, checkIn: date }))
          addAIMessage(`Got it — ${formatFriendlyISODate(date)}. Now choose your check-out (calendar below).`)
          return true
        }
        return false
      }
      // Check-out
      if (data.checkIn && !data.checkOut) {
        const date = extractDate(msg)
        if (date) {
          if (new Date(`${date}T12:00:00`) <= new Date(`${data.checkIn}T12:00:00`)) {
            addAIMessage('Check-out must be after check-in. Choose a later date.')
            return true
          }
          setData(prev => ({ ...prev, checkOut: date }))
          // Fetch available rooms for these dates
          setIsTyping(true)
          try {
            const rooms = await getAvailableRooms(data.checkIn, date, data.guests || 2)
            setAvailableRooms(rooms.available.length > 0 ? rooms.available : ROOM_TYPES)
            if (rooms.available.length > 0) {
              addAIMessage(`Check-out: ${date}. Here are our available rooms for ${data.checkIn} to ${date}. Tap one or tell me which you prefer:`, { rooms: rooms.available })
            } else {
              addAIMessage(`No rooms available for ${data.checkIn} → ${date}. Please try different dates.`)
              setData(prev => ({ ...prev, checkIn: '', checkOut: '' }))
            }
          } catch (err) {
            addAIMessage(`Check-out: ${date}. Which room would you like?`, { rooms: ROOM_TYPES })
          }
          setIsTyping(false)
          setFlow('select_room')
          bookingFlowRef.current = 'select_room'
          return true
        }
        return false
      }
    }

    // ── Step 1: Room Selection ──
    if (flow === 'select_room') {
      const room = matchRoom(msg)
      if (room) {
        // Check availability for this room
        if (data.checkIn && data.checkOut) {
          setIsTyping(true)
          try {
            const avail = await checkAvailability(room.id, data.checkIn, data.checkOut)
            if (!avail.available) {
              addAIMessage(`Sorry, the ${room.name} is already booked for ${data.checkIn} → ${data.checkOut}. Here are alternatives:`, { rooms: availableRooms.filter(r => r.id !== room.id) })
              setIsTyping(false)
              return true
            }
          } catch (err) { /* proceed anyway */ }
          setIsTyping(false)
        }
        setData(prev => ({ ...prev, room: room.id, roomName: room.name }))
        setFlow('collect_guests')
        bookingFlowRef.current = 'collect_guests'
        addAIMessage(`${room.name} selected! (${room.type}, ETB ${room.price.toLocaleString()}/night, max ${room.maxGuests} guests)\n\nHow many guests will be staying?`)
        return true
      }
      return false
    }

    // ── Step 3: Guests ──
    if (flow === 'collect_guests') {
      const guestMatch = msg.match(/(\d+)/)
      if (guestMatch) {
        const count = parseInt(guestMatch[1])
        const quote = resolveChatRoomQuote(data.room, data.roomName, availableRooms, rooms)
        const maxG = quote?.maxGuests ?? 10
        if (count > 0 && count <= maxG) {
          setData(prev => ({ ...prev, guests: count }))
          setFlow('collect_occasion')
          bookingFlowRef.current = 'collect_occasion'
          addAIMessage(`${count} guest${count > 1 ? 's' : ''}. What’s the occasion—honeymoon, family trip, business, or something else?`)
          return true
        }
      }
      return false
    }

    // ── Step 4: Occasion → Summary ──
    if (flow === 'collect_occasion') {
      const occasion = msg.trim().length > 2 ? msg.trim() : 'Vacation'
      const updated = { ...data, occasion }
      bookingDataRef.current = updated
      setBookingData(updated)
      setFlow('confirming')
      bookingFlowRef.current = 'confirming'

      const quote = resolveChatRoomQuote(updated.room, updated.roomName, availableRooms, rooms)
      const nights = Math.max(1, Math.round((new Date(updated.checkOut) - new Date(updated.checkIn)) / 86400000))
      if (!quote) {
        addAIMessage('Could not load pricing for this room. Please tap your room again from the list, then continue.')
        setFlow('select_room')
        bookingFlowRef.current = 'select_room'
        return true
      }
      const total = quote.price * nights
      const tax = Math.round(total * 0.15)

      addAIMessage(`Here’s your summary:\n\n${updated.roomName}\nCheck-in: ${updated.checkIn}\nCheck-out: ${updated.checkOut}\n${updated.guests} guest(s) · ${occasion}\n${nights} night(s)\n\nTotal: ETB ${(total + tax).toLocaleString()} (incl. 15% tax)\n\nReply **confirm** to complete the booking, or **cancel** to start over.`)
      return true
    }

    return false
  }

  const pickBookingDate = async (iso) => {
    if (!iso || isTyping) return
    const flow = bookingFlowRef.current
    const data = bookingDataRef.current
    if (flow === 'collecting_info') {
      if (!data.checkIn) {
        addUserMessage(`Check-in: ${formatFriendlyISODate(iso)}`)
        await handleBookingFlow(iso)
        return
      }
      if (data.checkIn && !data.checkOut) {
        if (iso <= data.checkIn) {
          addAIMessage('Check-out must be after check-in. Pick a later date.')
          return
        }
        addUserMessage(`Check-out: ${formatFriendlyISODate(iso)}`)
        await handleBookingFlow(iso)
        return
      }
    }
    if (flow === 'modifying') {
      if (!data.checkIn) {
        addUserMessage(`New check-in: ${formatFriendlyISODate(iso)}`)
        await handleBookingFlow(iso)
        return
      }
      if (data.checkIn && !data.checkOut) {
        if (iso <= data.checkIn) {
          addAIMessage('Check-out must be after check-in.')
          return
        }
        addUserMessage(`New check-out: ${formatFriendlyISODate(iso)}`)
        await handleBookingFlow(iso)
      }
    }
  }

  const pickGuestCount = async (n) => {
    if (isTyping) return
    const d = bookingDataRef.current
    const quote = resolveChatRoomQuote(d.room, d.roomName, availableRooms, rooms)
    const maxG = quote?.maxGuests ?? 10
    if (n < 1 || n > maxG) {
      addAIMessage(`This room allows up to ${maxG} guest(s).`)
      return
    }
    addUserMessage(`${n} guest${n > 1 ? 's' : ''}`)
    await handleBookingFlow(String(n))
  }

  const pickOccasionChip = async (occ) => {
    if (isTyping) return
    addUserMessage(occ)
    await handleBookingFlow(occ)
  }

  const pickRoomChip = async (msg) => {
    if (isTyping) return
    addUserMessage(msg)
    await handleBookingFlow(msg)
  }

  const pickConfirmBooking = () => { if (!isTyping) sendMessage('confirm') }
  const pickCancelBooking = () => { if (!isTyping) sendMessage('cancel') }

  const chipStyle = (active) => ({
    padding: '6px 10px',
    fontSize: 10,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    background: active ? GOLD : 'transparent',
    color: active ? CHARCOAL : '#5C564C',
    border: `0.5px solid ${active ? GOLD : '#e5e0d6'}`,
    borderRadius: 8,
    cursor: isTyping ? 'default' : 'pointer',
    fontFamily: "'Jost', sans-serif",
    opacity: isTyping ? 0.5 : 1,
  })

  // ─── Room card click ───
  const handleRoomSelect = (room) => {
    if (!user) { addAIMessage("Please sign in first to book a room.", { showSignIn: true }); return }
    const data = bookingDataRef.current
    if (!data.checkIn || !data.checkOut) {
      // No dates yet — set room and ask for dates
      setData(prev => ({ ...prev, room: room.id, roomName: room.name }))
      setFlow('collecting_info')
      bookingFlowRef.current = 'collecting_info'
      addUserMessage(`I'd like the ${room.name}`)
      addAIMessage(`${room.name} — lovely choice. Pick your check-in on the calendar below.`)
    } else {
      // Dates known — select room directly
      setData(prev => ({ ...prev, room: room.id, roomName: room.name }))
      setFlow('collect_guests')
      bookingFlowRef.current = 'collect_guests'
      addUserMessage(`I'd like the ${room.name}`)
      addAIMessage(`${room.name} selected! How many guests will be staying?`)
    }
  }

  const handleInlineSignIn = (signedInUser) => {
    const firstName = signedInUser?.user_metadata?.full_name?.split(' ')[0] || signedInUser?.email?.split('@')[0] || 'there'
    addAIMessage(`Welcome back, ${firstName}! You're signed in. Let me take you to your dashboard.`)
    navigate('/dashboard')
  }

  const sendMessage = async (text) => {
    const msg = (text || input).trim()
    if (!msg || isTyping) return
    setInput("")
    addUserMessage(msg)

    const handled = await handleBookingFlow(msg)
    if (handled) return

    setIsTyping(true)
    try {
      const rawResponse = await getConciergeResponse(chatHistoryRef.current, msg)

      // Filter out model confusion responses
      if (!rawResponse || rawResponse.toLowerCase().includes('cannot read image') || rawResponse.toLowerCase().includes('does not support image') || rawResponse.toLowerCase().includes('access denied')) {
        throw new Error('Bad AI response')
      }

      const { text: responseText } = parseResponse(rawResponse)
      chatHistoryRef.current.push({ role: "user", content: msg })
      chatHistoryRef.current.push({ role: "assistant", content: rawResponse })
      addAIMessage(responseText)
    } catch (err) {
      console.error("Kuriftu AI error:", err)
      chatHistoryRef.current = []
      const hint = String(err.message || "").includes("VITE_GROQ_API_KEY")
        ? " Ask your host to add the AI key in .env."
        : ""
      addAIMessage(`I'm having trouble responding right now.${hint} You can also call us at +251 116 672 727.`)
    } finally {
      setIsTyping(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const suggestions = ["Show all rooms", "Book a room", "My bookings", "Spa treatments", "Dining options"]
  const quickActions = [
    { label: 'Book', text: 'Book a room' },
    { label: 'Trips', text: 'My bookings' },
    { label: 'Rooms', text: 'Show all rooms' },
  ]

  const roomQuoteForFlow = resolveChatRoomQuote(bookingData.room, bookingData.roomName, availableRooms, rooms)
  const maxGuestsForFlow = roomQuoteForFlow?.maxGuests ?? 10

  const showCheckInPicker =
    (bookingFlow === 'collecting_info' && !bookingData.checkIn) ||
    (bookingFlow === 'modifying' && !bookingData.checkIn)
  const showCheckOutPicker =
    (bookingFlow === 'collecting_info' && bookingData.checkIn && !bookingData.checkOut) ||
    (bookingFlow === 'modifying' && bookingData.checkIn && !bookingData.checkOut)

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} onClick={() => setIsOpen(true)}
            style={{ position: "fixed", bottom: 28, left: 28, width: 72, height: 72, borderRadius: "50%", background: "#1A1714", border: "2px solid rgba(184,150,90,0.45)", color: GOLD, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, boxShadow: "0 10px 40px rgba(0,0,0,0.35)" }}>
            <MessageCircle size={30} />
            {unread > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                style={{ position: "absolute", top: -4, right: -4, width: 20, height: 20, borderRadius: "50%", background: "#C0392B", color: "#fff", fontSize: 10, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {unread}
              </motion.span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="kuriftu-chat-widget"
            initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: "fixed", bottom: 28, left: 28, width: 432, maxWidth: "calc(100vw - 32px)", height: 620, maxHeight: "calc(100vh - 60px)", background: PANEL_GRADIENT, border: "1px solid rgba(184,150,90,0.2)", borderRadius: 20, overflow: "hidden", zIndex: 9999, display: "flex", flexDirection: "column", boxShadow: "0 28px 72px rgba(18,14,10,0.2), 0 10px 28px rgba(18,14,10,0.08)" }}>
            {/* Header */}
            <div style={{ background: "#1A1714", padding: "14px 18px 16px", flexShrink: 0, borderBottom: "0.5px solid rgba(184,150,90,0.2)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, border: "1.5px solid #B8965A", display: "flex", alignItems: "center", justifyContent: "center", background: "#2D2824", borderRadius: 10 }}>
                    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="#B8965A" strokeWidth="1.5"><circle cx="8" cy="8" r="2.5" /><path d="M8 1v2M8 13v2M1 8h2M13 8h2M2.8 2.8l1.4 1.4M11.8 11.8l1.4 1.4M2.8 13.2l1.4-1.4M11.8 4.2l1.4-1.4" /></svg>
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 17, fontWeight: 400, color: "#fff" }}>Kuriftu Concierge</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                      <motion.div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80" }} animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }} />
                      <span style={{ fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,255,255,0.45)" }}>Kuriftu · Online{user ? ` · ${user.email?.split('@')[0]}` : ' · Guest'}</span>
                    </div>
                  </div>
                </div>
                <button type="button" onClick={() => setIsOpen(false)} style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer", padding: 4, display: "flex" }}>
                  <X size={18} />
                </button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {quickActions.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => sendMessage(a.text)}
                    disabled={isTyping}
                    style={{
                      padding: "6px 12px",
                      fontSize: 10,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      background: "rgba(184,150,90,0.15)",
                      border: "0.5px solid rgba(184,150,90,0.35)",
                      color: GOLD,
                      borderRadius: 999,
                      cursor: isTyping ? "default" : "pointer",
                      opacity: isTyping ? 0.5 : 1,
                      fontFamily: "'Jost', sans-serif",
                    }}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 14px", scrollbarWidth: "thin", scrollbarColor: "#e5e0d6 transparent" }}>
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div key={msg.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
                    style={{ display: "flex", flexDirection: msg.role === "user" ? "row-reverse" : "row", alignItems: "flex-start", gap: 8, marginBottom: 14 }}>
                    {msg.role === "ai" && (
                      <div style={{ width: 28, height: 28, border: "1px solid rgba(184,150,90,0.4)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: "#1A1714", marginTop: 2, borderRadius: "50%" }}>
                        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#B8965A" strokeWidth="1.5"><circle cx="8" cy="8" r="2.5" /><path d="M8 1v2M8 13v2M1 8h2M13 8h2M2.8 2.8l1.4 1.4M11.8 11.8l1.4 1.4M2.8 13.2l1.4-1.4M11.8 4.2l1.4-1.4" /></svg>
                      </div>
                    )}
                    <div style={{ maxWidth: "85%", display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
                      <div style={{ padding: "10px 14px", background: msg.role === "user" ? "#B8965A" : "#fff", borderRadius: msg.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px", border: msg.role === "ai" ? "0.5px solid #e5e0d6" : "none", borderLeft: msg.role === "ai" ? "3px solid #B8965A" : "none", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                        {msg.role === "ai" && <div style={{ fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: "#B8965A", marginBottom: 4, fontWeight: 500 }}>Kuriftu</div>}
                        <p style={{ fontSize: 13, lineHeight: 1.65, margin: 0, color: msg.role === "user" ? "#fff" : "#1A1714", fontWeight: 300, whiteSpace: "pre-wrap" }}>{msg.text}</p>
                        {msg.imageUrl && <div style={{ marginTop: 10 }}><img src={msg.imageUrl} alt="" style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 8, border: "0.5px solid #e5e0d6" }} /></div>}
                      </div>
                      {msg.rooms && (
                        <div style={{ marginTop: 8, width: '100%' }}>
                          {msg.rooms.map(room => <RoomCard key={room.id} room={room} onSelect={handleRoomSelect} selected={bookingData.room === room.id} />)}
                        </div>
                      )}
                      {msg.showSignIn && !user && <div style={{ marginTop: 8, width: '100%' }}><SignInPrompt onSignedIn={handleInlineSignIn} /></div>}
                      <div style={{ fontSize: 9, color: "#7A7268", marginTop: 3, letterSpacing: "0.03em", padding: "0 4px" }}>{msg.time}</div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isTyping && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 14 }}>
                  <div style={{ width: 28, height: 28, border: "1px solid rgba(184,150,90,0.4)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: "#1A1714", borderRadius: "50%" }}>
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#B8965A" strokeWidth="1.5"><circle cx="8" cy="8" r="2.5" /><path d="M8 1v2M8 13v2M1 8h2M13 8h2M2.8 2.8l1.4 1.4M11.8 11.8l1.4 1.4M2.8 13.2l1.4-1.4M11.8 4.2l1.4-1.4" /></svg>
                  </div>
                  <div style={{ background: "#fff", border: "0.5px solid #e5e0d6", borderLeft: "3px solid #B8965A", padding: "10px 14px", borderRadius: "14px 14px 14px 4px" }}>
                    <div style={{ fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: "#B8965A", marginBottom: 4, fontWeight: 500 }}>Kuriftu</div>
                    <TypingDots />
                  </div>
                </div>
              )}

              {bookingFlow && (
                <div style={{ background: '#FFF8E1', border: '0.5px solid #F5D060', borderRadius: 8, padding: '8px 12px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#F5A623' }} />
                  <span style={{ fontSize: 10, color: '#8B6914', letterSpacing: '0.05em' }}>
                    {bookingFlow === 'collecting_info' && !bookingData.checkIn && 'Check-in — use the calendar below'}
                    {bookingFlow === 'collecting_info' && bookingData.checkIn && !bookingData.checkOut && 'Check-out — calendar below'}
                    {bookingFlow === 'select_room' && 'Tap a room card or a quick pick below'}
                    {bookingFlow === 'collect_guests' && 'How many guests — tap a number'}
                    {bookingFlow === 'collect_occasion' && 'Occasion — tap an option'}
                    {bookingFlow === 'confirming' && 'Review — confirm or cancel below'}
                    {bookingFlow === 'modifying' && !bookingData.checkIn && 'New check-in — calendar below'}
                    {bookingFlow === 'modifying' && bookingData.checkIn && !bookingData.checkOut && 'New check-out — calendar below'}
                  </span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 2 && !bookingFlow && (
              <div style={{ padding: "8px 14px", borderTop: "0.5px solid #e5e0d6", display: "flex", flexWrap: "wrap", gap: 6, background: "#FAF7F2" }}>
                {suggestions.map((s, i) => (
                  <motion.button key={s} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.05 }} whileHover={{ scale: 1.03, borderColor: "#B8965A", color: "#B8965A" }}
                    whileTap={{ scale: 0.97 }} onClick={() => sendMessage(s)}
                    style={{ padding: "5px 10px", background: "transparent", border: "0.5px solid #e5e0d6", cursor: "pointer", fontSize: 10, color: "#7A7268", borderRadius: 12 }}>
                    {s}
                  </motion.button>
                ))}
              </div>
            )}

            {/* Input */}
            <div style={{ background: "#fff", borderTop: "0.5px solid #e5e0d6", padding: "12px 14px", flexShrink: 0 }}>
              {bookingFlow && !isTyping && (
                <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: "0.5px solid #E8E2D9" }}>
                  {showCheckInPicker && (
                    <div style={{ marginBottom: showCheckOutPicker ? 12 : 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                        <Calendar size={14} color={GOLD} />
                        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7A7268" }}>
                          {bookingFlow === 'modifying' ? 'New check-in' : 'Check-in'}
                        </span>
                      </div>
                      <KuriftuMonthCalendar
                        key={`ci-${bookingFlow}-${bookingData.checkOut || 'open'}`}
                        value={bookingData.checkIn}
                        minISO={todayISO()}
                        onSelect={(iso) => void pickBookingDate(iso)}
                      />
                    </div>
                  )}
                  {showCheckOutPicker && bookingData.checkIn && (
                    <div style={{ marginBottom: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                        <Calendar size={14} color={GOLD} />
                        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7A7268" }}>
                          {bookingFlow === 'modifying' ? 'New check-out' : 'Check-out'}
                        </span>
                      </div>
                      <KuriftuMonthCalendar
                        key={`co-${bookingData.checkIn}`}
                        value={bookingData.checkOut}
                        minISO={addDaysISO(bookingData.checkIn, 1)}
                        onSelect={(iso) => void pickBookingDate(iso)}
                      />
                    </div>
                  )}
                  {bookingFlow === 'select_room' && (
                    <div>
                      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7A7268", marginBottom: 8 }}>Quick pick a room</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {ROOM_QUICK_PICKS.map((p) => (
                          <button key={p.label} type="button" onClick={() => pickRoomChip(p.msg)} style={chipStyle(false)}>
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {bookingFlow === 'collect_guests' && (
                    <div>
                      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7A7268", marginBottom: 8 }}>Number of guests</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {Array.from({ length: maxGuestsForFlow }, (_, i) => i + 1).map((n) => (
                          <button key={n} type="button" onClick={() => pickGuestCount(n)} style={chipStyle(false)}>
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {bookingFlow === 'collect_occasion' && (
                    <div>
                      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#7A7268", marginBottom: 8 }}>Occasion</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {OCCASIONS.map((o) => (
                          <button key={o} type="button" onClick={() => pickOccasionChip(o)} style={chipStyle(false)}>
                            {o}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {bookingFlow === 'confirming' && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        onClick={pickConfirmBooking}
                        style={{
                          flex: 1,
                          padding: "10px 12px",
                          background: GOLD,
                          border: "none",
                          borderRadius: 8,
                          cursor: "pointer",
                          fontSize: 11,
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          fontWeight: 600,
                          color: CHARCOAL,
                          fontFamily: "'Jost', sans-serif",
                        }}
                      >
                        Confirm booking
                      </button>
                      <button
                        type="button"
                        onClick={pickCancelBooking}
                        style={{
                          flex: 1,
                          padding: "10px 12px",
                          background: "transparent",
                          border: "0.5px solid #e5e0d6",
                          borderRadius: 8,
                          cursor: "pointer",
                          fontSize: 11,
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          color: "#7A7268",
                          fontFamily: "'Jost', sans-serif",
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
              <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey}
                  placeholder={bookingFlow === 'confirming' ? 'Or type confirm / cancel…' : bookingFlow ? 'Optional: type a message…' : "Ask about rooms, spa, dining…"}
                  style={{ flex: 1, padding: "10px 14px", border: "0.5px solid #e5e0d6", background: "#FAF7F2", fontSize: 13, color: "#1A1714", outline: "none", borderRadius: 8, fontFamily: "'Inter', sans-serif" }}
                  onFocus={e => e.target.style.borderColor = "#B8965A"} onBlur={e => e.target.style.borderColor = "#e5e0d6"} />
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.93 }} onClick={() => sendMessage()} disabled={!input.trim() || isTyping}
                  style={{ width: 40, height: 40, background: input.trim() && !isTyping ? "#B8965A" : "#e5e0d6", border: "none", borderRadius: 8, cursor: input.trim() && !isTyping ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Send size={16} color={input.trim() && !isTyping ? "#1A1714" : "#7A7268"} />
                </motion.button>
              </div>
              <div style={{ textAlign: "center", marginTop: 6, fontSize: 8, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(122,114,104,0.4)" }}>Kuriftu AI</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
