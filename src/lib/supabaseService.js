// ─── Supabase Data Service ───
import { supabase } from './supabase'

// ─── Converters ───
const roomFromDB = (r) => ({
  id: r.id, number: r.number, name: r.name, type: r.type,
  description: r.description, price: r.price, maxGuests: r.max_guests,
  amenities: r.amenities || [], status: r.status, image: r.image,
  rating: parseFloat(r.rating), location: r.location,
})

const staffFromDB = (s) => ({
  id: s.id, name: s.name, role: s.role, department: s.department,
  email: s.email, phone: s.phone, status: s.status, avatar: s.avatar, shift: s.shift,
})

const bookingFromDB = (b) => ({
  id: b.id, guestName: b.guest_name, guestEmail: b.guest_email,
  guestPhone: b.guest_phone, room: b.room, roomName: b.room_name,
  checkIn: b.check_in, checkOut: b.check_out, status: b.status,
  guests: b.guests, totalAmount: b.total_amount, occasion: b.occasion,
  preferences: b.preferences, userId: b.user_id, createdAt: b.created_at,
})

const reviewFromDB = (r) => ({
  id: r.id, guestName: r.guest_name, rating: r.rating,
  date: r.date, text: r.text, category: r.category,
})

const inventoryFromDB = (i) => ({
  id: i.id, item: i.item, category: i.category,
  current: i.current_stock, minimum: i.minimum_stock,
  unit: i.unit, status: i.status,
})

const notificationFromDB = (n) => ({
  id: n.id, type: n.type, message: n.message,
  time: n.time, read: n.read, link: n.link,
})

const taskFromDB = (t) => ({
  id: t.id, roomId: t.room_id, roomName: t.room_name,
  taskType: t.task_type, status: t.status, priority: t.priority,
  assignedTo: t.assigned_to, notes: t.notes, bookingId: t.booking_id,
  dueDate: t.due_date, createdAt: t.created_at, completedAt: t.completed_at,
})


// ═══════════════════════════════════
// AVAILABILITY CHECK
// ═══════════════════════════════════

export async function checkRoomAvailability(roomId, checkIn, checkOut) {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase
    .from('bookings')
    .select('id, check_in, check_out, status')
    .eq('room', roomId)
    .in('status', ['pending', 'confirmed', 'checked-in'])
    .lte('check_in', checkOut)
    .gte('check_out', checkIn)
  if (error) throw error
  return { available: data.length === 0, conflicts: data }
}

export async function getAvailableRooms(checkIn, checkOut, guestCount) {
  if (!supabase) throw new Error('Supabase not configured')
  // Get all rooms that can fit the guest count
  const { data: rooms, error: roomsErr } = await supabase
    .from('rooms')
    .select('*')
    .gte('max_guests', guestCount || 1)
    .neq('status', 'maintenance')
    .order('number')
  if (roomsErr) throw roomsErr

  // Get all active bookings for the date range
  const { data: bookings, error: bookErr } = await supabase
    .from('bookings')
    .select('room, check_in, check_out, status')
    .in('status', ['pending', 'confirmed', 'checked-in'])
    .lte('check_in', checkOut)
    .gte('check_out', checkIn)
  if (bookErr) throw bookErr

  const bookedRoomIds = new Set(bookings.map(b => b.room))
  const available = rooms.filter(r => !bookedRoomIds.has(r.id))
  const unavailable = rooms.filter(r => bookedRoomIds.has(r.id))

  return {
    available: available.map(roomFromDB),
    unavailable: unavailable.map(roomFromDB),
    allRooms: rooms.map(roomFromDB),
  }
}


// ═══════════════════════════════════
// FETCH FUNCTIONS
// ═══════════════════════════════════

export async function fetchRooms() {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('rooms').select('*').order('number')
  if (error) throw error
  return data.map(roomFromDB)
}

export async function fetchStaff() {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('staff').select('*').order('name')
  if (error) throw error
  return data.map(staffFromDB)
}

export async function fetchBookings() {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('bookings').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data.map(bookingFromDB)
}

export async function fetchReviews() {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('reviews').select('*').order('date', { ascending: false })
  if (error) throw error
  return data.map(reviewFromDB)
}

export async function fetchInventory() {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('inventory').select('*').order('item')
  if (error) throw error
  return data.map(inventoryFromDB)
}

export async function fetchNotifications() {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('notifications').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data.map(notificationFromDB)
}

export async function fetchHousekeepingTasks() {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('housekeeping_tasks').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data.map(taskFromDB)
}


// ═══════════════════════════════════
// BOOKING WRITE FUNCTIONS
// ═══════════════════════════════════

export async function createBooking(bookingData) {
  if (!supabase) throw new Error('Supabase not configured')

  // Check availability first
  const avail = await checkRoomAvailability(bookingData.room, bookingData.checkIn, bookingData.checkOut)
  if (!avail.available) {
    throw new Error(`Room ${bookingData.room} is not available for those dates. Conflicting booking(s) exist.`)
  }

  const { data, error } = await supabase.from('bookings').insert({
    guest_name: bookingData.guestName ?? 'Guest',
    guest_email: bookingData.guestEmail ?? '',
    guest_phone: bookingData.guestPhone || null,
    room: bookingData.room,
    room_name: bookingData.roomName ?? bookingData.room,
    check_in: bookingData.checkIn,
    check_out: bookingData.checkOut,
    status: 'confirmed',
    guests: bookingData.guests ?? 1,
    total_amount: bookingData.totalAmount ?? 0,
    occasion: bookingData.occasion ?? null,
    preferences: bookingData.preferences ?? null,
    user_id: bookingData.userId || null,
  }).select().single()
  if (error) throw error

  const booking = bookingFromDB(data)

  try {
    await createHousekeepingTask({
      roomId: booking.room,
      roomName: booking.roomName,
      taskType: 'turn-down',
      priority: 'normal',
      bookingId: booking.id,
      dueDate: booking.checkIn,
      notes: `Prepare room for ${booking.guestName} (check-in ${booking.checkIn})`,
    })
  } catch (e) {
    console.warn('[createBooking] housekeeping task:', e.message)
  }

  try {
    await createNotification('booking', `New booking: ${booking.guestName} — ${booking.roomName || booking.room} (${booking.checkIn} → ${booking.checkOut})`)
    await createNotification('housekeeping', `Prepare ${booking.roomName || booking.room} for ${booking.checkIn}`)
  } catch (e) {
    console.warn('[createBooking] notifications:', e.message)
  }

  return booking
}

export async function cancelBooking(id) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', id)
  if (error) throw error
  // Cancel associated housekeeping tasks
  if (supabase) {
    await supabase.from('housekeeping_tasks').update({ status: 'skipped' }).eq('booking_id', id).neq('status', 'completed')
  }
}

export async function modifyBooking(id, updates) {
  if (!supabase) throw new Error('Supabase not configured')
  const dbUpdates = {}
  if (updates.checkIn) dbUpdates.check_in = updates.checkIn
  if (updates.checkOut) dbUpdates.check_out = updates.checkOut
  if (updates.guests) dbUpdates.guests = updates.guests
  if (updates.occasion) dbUpdates.occasion = updates.occasion
  if (updates.preferences) dbUpdates.preferences = updates.preferences
  if (updates.totalAmount) dbUpdates.total_amount = updates.totalAmount
  if (updates.room) dbUpdates.room = updates.room
  if (updates.roomName) dbUpdates.room_name = updates.roomName

  const { error } = await supabase.from('bookings').update(dbUpdates).eq('id', id)
  if (error) throw error
}

export async function updateBookingStatus(id, status) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('bookings').update({ status }).eq('id', id)
  if (error) throw error

  // If checked-out, create cleaning task
  if (status === 'checked-out') {
    const { data: booking } = await supabase.from('bookings').select('room, room_name').eq('id', id).single()
    if (booking) {
      await createHousekeepingTask({
        roomId: booking.room,
        roomName: booking.room_name,
        taskType: 'checkout-clean',
        priority: 'high',
        notes: 'Guest checked out — deep clean required',
      })
    }
  }
}


// ═══════════════════════════════════
// HOUSEKEEPING
// ═══════════════════════════════════

export async function createHousekeepingTask(taskData) {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('housekeeping_tasks').insert({
    room_id: taskData.roomId,
    room_name: taskData.roomName,
    task_type: taskData.taskType,
    priority: taskData.priority || 'normal',
    assigned_to: taskData.assignedTo,
    booking_id: taskData.bookingId,
    due_date: taskData.dueDate,
    notes: taskData.notes,
  }).select().single()
  if (error) throw error
  return taskFromDB(data)
}

export async function updateHousekeepingTask(id, updates) {
  if (!supabase) throw new Error('Supabase not configured')
  const dbUpdates = {}
  if (updates.status) dbUpdates.status = updates.status
  if (updates.assignedTo) dbUpdates.assigned_to = updates.assignedTo
  if (updates.notes) dbUpdates.notes = updates.notes
  if (updates.status === 'completed') dbUpdates.completed_at = new Date().toISOString()

  const { error } = await supabase.from('housekeeping_tasks').update(dbUpdates).eq('id', id)
  if (error) throw error
}

export async function updateRoomStatus(id, status) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('rooms').update({ status }).eq('id', id)
  if (error) throw error
}


// ═══════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════

export async function createNotification(type, message, link) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('notifications').insert({ type, message, time: 'Just now', link })
  if (error) throw error
}

export async function markNotificationRead(id) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id)
  if (error) throw error
}


// ═══════════════════════════════════
// OTHER WRITE FUNCTIONS
// ═══════════════════════════════════

export async function updateInventoryStock(id, currentStock, status) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('inventory').update({ current_stock: currentStock, status }).eq('id', id)
  if (error) throw error
}

export async function createReview(reviewData) {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('reviews').insert({
    guest_name: reviewData.guestName,
    rating: reviewData.rating,
    text: reviewData.text,
    category: reviewData.category || 'overall',
  }).select().single()
  if (error) throw error
  return reviewFromDB(data)
}

// ═══════════════════════════════════════════════════════════════
// FEEDBACK
// ═══════════════════════════════════════════════════════════════

const feedbackFromDB = (f) => ({
  id: f.id,
  userId: f.user_id,
  feedbackText: f.feedback_text,
  pageContext: f.page_context,
  metadata: f.metadata || {},
  sentimentScore: f.sentiment_score,
  sentimentLabel: f.sentiment_label,
  emotion: f.emotion,
  feedbackSummary: f.feedback_summary,
  issue: f.issue,
  recommendation: f.recommendation,
  createdAt: f.created_at,
})

export async function fetchFeedbacks() {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase
    .from('feedbacks')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(feedbackFromDB)
}

export async function createFeedback(feedbackData) {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.from('feedbacks').insert({
    user_id: feedbackData.userId,
    feedback_text: feedbackData.feedbackText,
    page_context: feedbackData.pageContext,
    metadata: feedbackData.metadata || {},
  }).select().single()
  if (error) throw error
  return feedbackFromDB(data)
}
