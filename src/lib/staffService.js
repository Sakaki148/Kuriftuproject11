// ─── Staff Portal Service ───
// Handles staff accounts and chores
import { supabase } from './supabase'
import { callGroq, isGroqConfigured } from './groqClient'

// ═══════ INTELLIGENT CHORE ALLOCATION ═══════

export async function allocateChore(eventType, eventData) {
  // eventTypes: 'checkout', 'spa_booking', 'restaurant_reservation', 'maintenance_issue', 'cleaning_due', 'special_request'
  // eventData: { room, guestName, details, etc. }

  let department = null
  let title = null
  let description = null
  let priority = 'normal'

  // Determine department based on event type
  switch (eventType) {
    case 'checkout':
      department = 'housekeeping'
      priority = 'high'
      break
    case 'spa_booking':
      department = 'spa'
      break
    case 'restaurant_reservation':
      department = 'restaurant'
      break
    case 'maintenance_issue':
      department = 'maintenance'
      priority = 'high'
      break
    case 'security_alert':
      department = 'security'
      priority = 'urgent'
      break
    case 'pool_check':
      department = 'maintenance'
      break
    case 'activity_booking':
      department = 'recreation'
      break
    default:
      department = 'housekeeping'
  }

  // Use Groq to generate smart chore details if configured
  if (isGroqConfigured()) {
    try {
      const prompt = `You are a hotel operations AI. Generate a task/chore for the ${department} team at Kuriftu Resort.

Event Type: ${eventType}
Details: ${JSON.stringify(eventData)}

Respond ONLY with valid JSON:
{
  "title": "Short task title (max 50 chars)",
  "description": "Detailed task description with specific actions needed",
  "priority": "low|normal|high|urgent"
}`

      const result = await callGroq([{ role: 'user', content: prompt }], 256)
      const match = result.match(/\{[\s\S]*\}/)
      if (match) {
        const aiChore = JSON.parse(match[0])
        title = aiChore.title
        description = aiChore.description
        priority = aiChore.priority || priority
      }
    } catch (e) {
      console.warn('Groq chore allocation failed:', e.message)
    }
  }

  // Fallback if Groq didn't work
  if (!title) {
    const defaults = getDefaultChore(eventType, eventData)
    title = defaults.title
    description = defaults.description
  }

  // Create the chore in the database
  const chore = await createChore({
    title,
    description,
    department,
    room: eventData?.room,
    priority,
    createdBy: 'system',
  })

  // Send notification to the department
  await sendStaffNotification(
    department,
    `New task: ${title}`,
    'task'
  )

  return chore
}

function getDefaultChore(eventType, eventData) {
  const defaults = {
    checkout: {
      title: `Clean Room ${eventData?.room || 'N/A'}`,
      description: `Guest ${eventData?.guestName || 'Guest'} has checked out. Clean room thoroughly including bathroom, change linens, restock amenities.`
    },
    spa_booking: {
      title: `Prepare for ${eventData?.treatment || 'Spa'} treatment`,
      description: `Guest ${eventData?.guestName || 'Guest'} booked for ${eventData?.time || 'soon'}. Prepare treatment room with oils, candles, and required equipment.`
    },
    restaurant_reservation: {
      title: 'Restaurant setup for guests',
      description: `Prepare table for ${eventData?.guestCount || 'guests'}. Ensure clean linens,餐具, and special arrangements noted.`
    },
    maintenance_issue: {
      title: `Maintenance check - ${eventData?.room || 'Room'}`,
      description: `Reported issue: ${eventData?.issue || 'Maintenance required'}. Inspect and repair as needed.`
    },
    security_alert: {
      title: 'Security attention required',
      description: `Alert: ${eventData?.message || 'Security check needed'}`
    },
    pool_check: {
      title: 'Pool area inspection',
      description: 'Check pool chemicals, cleanliness, and safety equipment. Report any issues.'
    },
    activity_booking: {
      title: `Prepare ${eventData?.activity || 'Activity'}`,
      description: `Guest ${eventData?.guestName || 'Guests'} booked ${eventData?.activity || 'activity'}. Prepare equipment and briefing.`
    }
  }
  return defaults[eventType] || { title: 'Task assigned', description: 'Please check task details.' }
}

// Trigger chore allocation on checkout
export async function handleCheckoutChore(booking) {
  return allocateChore('checkout', {
    room: booking.room || booking.roomName,
    guestName: booking.guestName,
    checkOutTime: new Date().toISOString(),
  })
}

// Trigger chore allocation on spa booking
export async function handleSpaBookingChore(booking) {
  return allocateChore('spa_booking', {
    guestName: booking.guestName,
    treatment: booking.treatment,
    time: booking.time,
    date: booking.date,
  })
}

// Trigger chore allocation on restaurant reservation
export async function handleRestaurantChore(reservation) {
  return allocateChore('restaurant_reservation', {
    guestName: reservation.guestName,
    guestCount: reservation.guestCount,
    time: reservation.time,
  })
}

// Trigger maintenance chore
export async function handleMaintenanceChore(issue) {
  return allocateChore('maintenance_issue', {
    room: issue.room,
    issue: issue.description,
  })
}

export async function fetchStaffAccounts() {
  if (!supabase) return []
  const { data, error } = await supabase.from('staff_accounts').select('*').order('name')
  if (error) { console.warn('DB staff_accounts error:', error.message); return [] }
  return data.map(s => ({
    id: s.id, name: s.name, email: s.email, department: s.department,
    role: s.role, shiftStart: s.shift_start, shiftEnd: s.shift_end,
    isAvailable: s.is_available, unavailableReason: s.unavailable_reason,
    phone: s.phone, avatar: s.avatar, createdAt: s.created_at,
  }))
}

export async function createStaffAccount(data) {
  if (!supabase) return { id: 'sa-' + Date.now(), ...data }
  const { data: row, error } = await supabase.from('staff_accounts').insert({
    name: data.name, email: data.email, department: data.department,
    role: data.role || 'staff', shift_start: data.shiftStart || '08:00',
    shift_end: data.shiftEnd || '16:00', phone: data.phone,
  }).select().single()
  if (error) { console.error('Create staff account error:', error.message); throw error }
  return { id: row.id, name: row.name, email: row.email, department: row.department, role: row.role, shiftStart: row.shift_start, shiftEnd: row.shift_end, isAvailable: row.is_available, phone: row.phone }
}

export async function updateStaffAvailability(id, isAvailable, reason) {
  if (!supabase) return
  const { error } = await supabase.from('staff_accounts').update({
    is_available: isAvailable, unavailable_reason: isAvailable ? null : reason,
  }).eq('id', id)
  if (error) console.error('Update availability error:', error.message)
}

export async function deleteStaffAccount(id) {
  if (!supabase) return
  const { error } = await supabase.from('staff_accounts').delete().eq('id', id)
  if (error) console.error('Delete staff account error:', error.message)
}

// ═══════ CHORES ═══════

export async function fetchChores(department) {
  if (!supabase) return []
  let query = supabase.from('chores').select('*').order('created_at', { ascending: false })
  if (department) query = query.eq('department', department)
  const { data, error } = await query
  if (error) { console.warn('DB chores error:', error.message); return [] }
  return data.map(c => ({
    id: c.id, title: c.title, description: c.description,
    department: c.department, assignedTo: c.assigned_to,
    assignedName: c.assigned_name, room: c.room,
    priority: c.priority, status: c.status,
    createdBy: c.created_by, createdAt: c.created_at,
    completedAt: c.completed_at,
  }))
}

export async function createChore(data) {
  if (!supabase) return { id: 'ch-' + Date.now(), ...data }
  const { data: row, error } = await supabase.from('chores').insert({
    title: data.title, description: data.description,
    department: data.department, assigned_to: data.assignedTo,
    assigned_name: data.assignedName, room: data.room,
    priority: data.priority || 'normal', status: 'pending',
    created_by: data.createdBy || 'ai',
  }).select().single()
  if (error) { console.error('Create chore error:', error.message); throw error }
  return { id: row.id, title: row.title, description: row.description, department: row.department, assignedTo: row.assigned_to, assignedName: row.assigned_name, room: row.room, priority: row.priority, status: row.status, createdAt: row.created_at }
}

export async function updateChoreStatus(id, status) {
  if (!supabase) return
  const updates = { status }
  if (status === 'completed') updates.completed_at = new Date().toISOString()
  const { error } = await supabase.from('chores').update(updates).eq('id', id)
  if (error) console.error('Update chore error:', error.message)
}

// ═══════ NOTIFICATIONS ═══════
const NOTIFICATIONS_KEY = 'kuriftu_notifications'

function getLocalNotifications() {
  try {
    const stored = localStorage.getItem(NOTIFICATIONS_KEY)
    return stored ? JSON.parse(stored) : []
  } catch { return [] }
}

function setLocalNotifications(data) {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(data))
  } catch {}
}

export async function sendStaffNotification(department, message, type = 'info') {
  // Always save to local for instant feedback
  const notifications = getLocalNotifications()
  const newNotif = {
    id: 'notif-' + Date.now(),
    department,
    message,
    type,
    time: new Date().toISOString(),
    read: false,
  }
  notifications.unshift(newNotif)
  setLocalNotifications(notifications.slice(0, 50))
  
  // Also try to save to Supabase
  if (supabase) {
    try {
      await supabase.from('staff_notifications').insert({
        department,
        type,
        message,
      })
    } catch (e) {
      console.warn('Failed to save notification to Supabase:', e.message)
    }
  }
  
  // Dispatch event for real-time updates
  window.dispatchEvent(new Event('staff-notification'))
  window.dispatchEvent(new Event('inventory-updated'))
  
  return newNotif
}

export async function getStaffNotifications(department) {
  // Try Supabase first
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('staff_notifications')
        .select('*')
        .eq('department', department)
        .order('created_at', { ascending: false })
        .limit(50)
      if (!error && data && data.length > 0) {
        return data.map(n => ({
          id: n.id,
          department: n.department,
          message: n.message,
          type: n.type,
          time: n.created_at,
          read: n.read,
        }))
      }
    } catch (e) {
      console.warn('Failed to fetch notifications from Supabase:', e.message)
    }
  }
  // Fallback to local
  const all = getLocalNotifications()
  return all.filter(n => n.department === department || n.department === 'all')
}

export async function markNotificationRead(id) {
  const notifications = getLocalNotifications()
  const idx = notifications.findIndex(n => n.id === id)
  if (idx >= 0) {
    notifications[idx].read = true
    setLocalNotifications(notifications)
  }
}

// ═══════ AI: Auto-generate chore on checkout ═══════
export async function generateCheckoutChore(roomNumber, guestName) {
  // Use the intelligent chore allocation system
  const chore = await allocateChore('checkout', {
    room: roomNumber,
    guestName: guestName,
  })
  return chore
}

export async function generateDiningChore(details) {
  // Use the intelligent chore allocation system
  const chore = await allocateChore('restaurant_reservation', {
    guestName: details.guestName,
    guestCount: details.guests,
    time: details.time,
  })
  return chore
}

export async function generateSpaChore(details) {
  // Use the intelligent chore allocation system
  const chore = await allocateChore('spa_booking', {
    guestName: details.guestName,
    treatment: details.treatment,
    time: details.time,
  })
  return chore
}

// ═══════ INVENTORY (Department-based) ═══════

const DEPT_INVENTORY_MAP = {
  'front-desk': ['Printer Paper', 'Guest Notepads', 'Pens', 'Key Cards', 'Registration Forms', 'Hand Sanitizer'],
  'spa': ['Massage Oil', 'Towels', 'Scented Candles', 'Clean Sheets', 'Essential Oils', 'Spa Robes'],
  'restaurant': ['Coffee Beans', 'Tea Bags', 'Sugar', 'Milk', 'Napkins', 'Table Cloths', 'Candles'],
  'housekeeping': ['Bed Sheets', 'Pillowcases', 'Bath Towels', 'Hand Soaps', 'Shampoo', 'Toilet Paper', 'Cleaning Supplies'],
  'maintenance': ['Light Bulbs', 'Pool Chemicals', 'Batteries', 'Tools', 'Paint', 'Plumbing Supplies'],
  'security': ['Flashlights', 'Batteries', 'Radio Batteries', 'Visitor Logs'],
  'recreation': ['Pool Towels', 'Game Equipment', 'Activity Supplies', 'First Aid Supplies'],
}

const FALLBACK_INVENTORY = [
  'Printer Paper', 'Guest Notepads', 'Pens', 'Key Cards', 'Registration Forms', 'Hand Sanitizer',
  'Massage Oil', 'Towels', 'Scented Candles', 'Clean Sheets', 'Essential Oils', 'Spa Robes',
  'Coffee Beans', 'Tea Bags', 'Sugar', 'Milk', 'Napkins', 'Table Cloths', 'Candles',
  'Bed Sheets', 'Pillowcases', 'Bath Towels', 'Hand Soaps', 'Shampoo', 'Toilet Paper', 'Cleaning Supplies',
  'Light Bulbs', 'Pool Chemicals', 'Batteries', 'Tools', 'Paint', 'Plumbing Supplies',
  'Flashlights', 'Radio Batteries', 'Visitor Logs',
  'Pool Towels', 'Game Equipment', 'Activity Supplies', 'First Aid Supplies',
]

export async function fetchInventoryByDepartment(department) {
  const dept = department || 'front-desk'
  
  // Check local storage first
  const localInv = getLocalInventory()
  if (localInv[dept] && localInv[dept].length > 0) {
    return localInv[dept]
  }
  
  // Generate department items with stock
  const items = DEPT_INVENTORY_MAP[dept] || DEPT_INVENTORY_MAP['front-desk']
  const generated = items.map((item, idx) => ({
    id: 'inv-' + item.toLowerCase().replace(/\s+/g, '-') + '-' + dept + '-' + idx,
    item,
    category: dept,
    current: 20,
    minimum: 10,
    unit: 'pieces',
    status: 'adequate',
  }))
  
  // Save to local storage for persistence
  localInv[dept] = generated
  setLocalInventory(localInv)
  
  return generated
}

// Fetch ALL inventory for admin
export async function fetchAllInventory() {
  // Check local storage first
  const localInv = getLocalInventory()
  const localData = []
  for (const dept in localInv) {
    if (localInv[dept] && localInv[dept].length > 0) {
      localData.push(...localInv[dept])
    }
  }
  if (localData.length > 0) {
    return localData
  }
  
  // Generate all department items
  const all = []
  for (const dept in DEPT_INVENTORY_MAP) {
    const items = DEPT_INVENTORY_MAP[dept]
    all.push(...items.map((item, idx) => ({
      id: 'inv-' + item.toLowerCase().replace(/\s+/g, '-') + '-' + dept + '-' + idx,
      item,
      category: dept,
      current: 20,
      minimum: 10,
      unit: 'pieces',
      status: 'adequate',
    })))
  }
  
  // Save to local storage
  for (const dept in DEPT_INVENTORY_MAP) {
    const items = DEPT_INVENTORY_MAP[dept]
    localInv[dept] = items.map((item, idx) => ({
      id: 'inv-' + item.toLowerCase().replace(/\s+/g, '-') + '-' + dept + '-' + idx,
      item,
      category: dept,
      current: 20,
      minimum: 10,
      unit: 'pieces',
      status: 'adequate',
    }))
  }
  setLocalInventory(localInv)
  
  return all
}

const INVENTORY_STORAGE_KEY = 'kuriftu_inventory'

function getLocalInventory() {
  try {
    const stored = localStorage.getItem(INVENTORY_STORAGE_KEY)
    return stored ? JSON.parse(stored) : {}
  } catch { return {} }
}

function setLocalInventory(data) {
  try {
    localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(data))
    // Notify other tabs
    window.dispatchEvent(new Event('inventory-updated'))
  } catch {}
}

function getLocalItemById(id, inventory) {
  for (const dept in inventory) {
    const item = inventory[dept].find(i => i.id === id)
    if (item) return { item, dept }
  }
  // Also try to match by item name
  for (const dept in inventory) {
    const matching = inventory[dept].find(i => id.includes(i.item.toLowerCase().replace(/\s+/g, '-')))
    if (matching) return { item: matching, dept }
  }
  return null
}

export async function updateInventoryStock(id, newStock) {
  let status = newStock <= 10 ? (newStock <= 3 ? 'critical' : 'low') : 'adequate'
  
  // Always save to local storage for now
  const localInv = getLocalInventory()
  // Try to find and update the item across all departments
  let found = false
  for (const dept in localInv) {
    const items = localInv[dept]
    if (items && Array.isArray(items)) {
      const idx = items.findIndex(i => i.id === id || id.includes(i.item?.toLowerCase().replace(/\s+/g, '-')))
      if (idx >= 0) {
        items[idx].current = newStock
        items[idx].status = status
        found = true
        break
      }
    }
  }
  if (found) {
    setLocalInventory(localInv)
  }
  
  // Also try Supabase (if connected)
  if (!supabase) {
    console.log('Saved to local storage:', id, newStock)
    return
  }
  
  // Try Supabase first
  try {
    const { data: item, error: fetchErr } = await supabase.from('inventory').select('minimum_stock').eq('id', id).single()
    if (!fetchErr && item) {
      if (newStock <= 0) status = 'critical'
      else if (newStock <= item.minimum_stock) status = 'low'
      
      await supabase.from('inventory').update({
        current_stock: newStock,
        status,
        updated_at: new Date().toISOString(),
      }).eq('id', id)
      console.log('Saved to Supabase:', id, newStock)
    }
  } catch (e) {
    console.warn('Supabase update failed:', e)
  }
}
