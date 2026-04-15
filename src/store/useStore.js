import { create } from 'zustand'
import { analyticsData } from '../data/mockData'
import {
  fetchRooms, fetchStaff, fetchBookings, fetchReviews, fetchInventory, fetchNotifications, fetchHousekeepingTasks,
  createBooking, cancelBooking as cancelBookingService, modifyBooking as modifyBookingService,
  updateBookingStatus, updateRoomStatus, updateInventoryStock, updateHousekeepingTask as updateTaskService,
  createReview, markNotificationRead as markNotifRead, createNotification,
  checkRoomAvailability, getAvailableRooms,
} from '../lib/supabaseService'
import { earnLoyaltyForBooking } from '../lib/loyaltyService'
import {
  fetchAllSchedules, autoGenerateSchedules, deleteSchedule, overrideSchedule, getWeekDates, clearWeekSchedules,
} from '../lib/schedulingService'

// Safe fetch — returns empty array on failure instead of crashing
const safeFetch = async (fn, label) => {
  try { return await fn() } catch (e) { console.warn(`${label} load failed:`, e.message); return [] }
}

const useStore = create((set, get) => ({
  // ===== AUTH =====
  user: null,
  userRole: 'guest',
  setUser: (user) => set({ user }),
  setUserRole: (role) => set({ userRole: role }),

  // ===== DATA LOADING =====
  isLoading: false,
  dataLoaded: false,

  loadData: async () => {
    if (get().dataLoaded) return
    set({ isLoading: true })

    const [rooms, staffList, bookingsList, reviewsList, inventoryList, notificationsList, tasksList] = await Promise.all([
      safeFetch(fetchRooms, 'rooms'),
      safeFetch(fetchStaff, 'staff'),
      safeFetch(fetchBookings, 'bookings'),
      safeFetch(fetchReviews, 'reviews'),
      safeFetch(fetchInventory, 'inventory'),
      safeFetch(fetchNotifications, 'notifications'),
      safeFetch(fetchHousekeepingTasks, 'housekeeping_tasks'),
    ])

    set({
      rooms: rooms.length > 0 ? rooms : get().rooms,
      staff: staffList.length > 0 ? staffList : get().staff,
      bookings: bookingsList.length > 0 ? bookingsList : get().bookings,
      reviews: reviewsList.length > 0 ? reviewsList : get().reviews,
      inventory: inventoryList.length > 0 ? inventoryList : get().inventory,
      notifications: notificationsList.length > 0 ? notificationsList : get().notifications,
      housekeepingTasks: tasksList.length > 0 ? tasksList : get().housekeepingTasks,
      dataLoaded: true, isLoading: false,
    })
  },

  refreshData: async () => {
    set({ isLoading: true })

    const [rooms, staffList, bookingsList, reviewsList, inventoryList, notificationsList, tasksList] = await Promise.all([
      safeFetch(fetchRooms, 'rooms'),
      safeFetch(fetchStaff, 'staff'),
      safeFetch(fetchBookings, 'bookings'),
      safeFetch(fetchReviews, 'reviews'),
      safeFetch(fetchInventory, 'inventory'),
      safeFetch(fetchNotifications, 'notifications'),
      safeFetch(fetchHousekeepingTasks, 'housekeeping_tasks'),
    ])

    set({
      rooms: rooms.length > 0 ? rooms : get().rooms,
      staff: staffList.length > 0 ? staffList : get().staff,
      bookings: bookingsList.length > 0 ? bookingsList : get().bookings,
      reviews: reviewsList.length > 0 ? reviewsList : get().reviews,
      inventory: inventoryList.length > 0 ? inventoryList : get().inventory,
      notifications: notificationsList.length > 0 ? notificationsList : get().notifications,
      housekeepingTasks: tasksList.length > 0 ? tasksList : get().housekeepingTasks,
      dataLoaded: true, isLoading: false,
    })
  },

  // ===== ROOMS =====
  rooms: [],
  updateRoom: async (id, updates) => {
    set((state) => ({ rooms: state.rooms.map(r => r.id === id ? { ...r, ...updates } : r) }))
    if (updates.status) await updateRoomStatus(id, updates.status)
  },

  // ===== STAFF =====
  staff: [],
  updateStaff: (id, updates) => set((state) => ({
    staff: state.staff.map(s => s.id === id ? { ...s, ...updates } : s)
  })),

  // ===== BOOKINGS =====
  bookings: [],
  addBooking: async (booking) => {
    const saved = await createBooking(booking)
    if (booking.userId) {
      try {
        await earnLoyaltyForBooking(
          booking.userId,
          booking.guestName,
          booking.roomName || booking.room,
          booking.totalAmount,
        )
      } catch (e) {
        console.warn('Loyalty points for booking:', e.message)
      }
    }
    try {
      await get().refreshData()
    } catch (e) {
      console.warn('refreshData after booking:', e.message)
      set((state) => ({ bookings: [saved, ...state.bookings] }))
      const notif1 = { id: 'n' + Date.now(), type: 'booking', message: `New booking: ${booking.guestName} — ${booking.roomName || booking.room} (${booking.checkIn} → ${booking.checkOut})`, time: 'Just now', read: false }
      const notif2 = { id: 'n' + (Date.now() + 1), type: 'housekeeping', message: `Prepare ${booking.roomName || booking.room} for check-in ${booking.checkIn}`, time: 'Just now', read: false }
      set((state) => ({ notifications: [notif1, notif2, ...state.notifications] }))
    }
    return saved
  },
  cancelBooking: async (id) => {
    await cancelBookingService(id)
    set((state) => {
      const booking = state.bookings.find(b => b.id === id)
      const notif = { id: 'n' + Date.now(), type: 'warning', message: `Booking cancelled: ${booking?.guestName || 'Guest'} — ${booking?.roomName || booking?.room}`, time: 'Just now', read: false }
      return {
        bookings: state.bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b),
        notifications: [notif, ...state.notifications],
      }
    })
  },
  modifyBooking: async (id, updates) => {
    await modifyBookingService(id, updates)
    set((state) => {
      const notif = { id: 'n' + Date.now(), type: 'info', message: `Booking modified: ${updates.checkIn ? `new dates ${updates.checkIn} → ${updates.checkOut}` : 'updated'}`, time: 'Just now', read: false }
      return {
        bookings: state.bookings.map(b => b.id === id ? { ...b, ...updates } : b),
        notifications: [notif, ...state.notifications],
      }
    })
  },
  updateBooking: async (id, updates) => {
    set((state) => ({ bookings: state.bookings.map(b => b.id === id ? { ...b, ...updates } : b) }))
    if (updates.status) await updateBookingStatus(id, updates.status)
  },
  getBookingsForRoom: (roomId) => {
    return get().bookings.filter(b => b.room === roomId && ['pending', 'confirmed', 'checked-in'].includes(b.status))
  },

  // ===== REVIEWS =====
  reviews: [],
  addReview: async (review) => {
    const saved = await createReview(review)
    set((state) => ({ reviews: [saved, ...state.reviews] }))
    return saved
  },

  // ===== ANALYTICS =====
  analytics: analyticsData,

  // ===== INVENTORY =====
  inventory: [],
  updateInventory: async (id, updates) => {
    set((state) => ({ inventory: state.inventory.map(i => i.id === id ? { ...i, ...updates } : i) }))
    if (updates.current !== undefined) {
      const item = get().inventory.find(i => i.id === id)
      const status = updates.current <= 0 ? 'critical' : updates.current <= (item?.minimum || 0) ? 'low' : 'adequate'
      await updateInventoryStock(id, updates.current, status)
    }
  },

  // ===== HOUSEKEEPING =====
  housekeepingTasks: [],
  updateHousekeepingTask: async (id, updates) => {
    await updateTaskService(id, updates)
    set((state) => ({
      housekeepingTasks: state.housekeepingTasks.map(t => t.id === id ? { ...t, ...updates, completedAt: updates.status === 'completed' ? new Date().toISOString() : t.completedAt } : t)
    }))
  },

  // ===== AI PRICING =====
  pricingRecommendations: null,
  setPricingRecommendations: (recs) => set({ pricingRecommendations: recs }),
  isGeneratingPricing: false,
  setIsGeneratingPricing: (val) => set({ isGeneratingPricing: val }),

  // ===== SENTIMENT =====
  sentimentAnalysis: null,
  setSentimentAnalysis: (analysis) => set({ sentimentAnalysis: analysis }),
  isAnalyzingSentiment: false,
  setIsAnalyzingSentiment: (val) => set({ isAnalyzingSentiment: val }),

  // ===== CONCIERGE =====
  chatMessages: [],
  addChatMessage: (message) => set((state) => ({ chatMessages: [...state.chatMessages, message] })),
  clearChat: () => set({ chatMessages: [] }),

  // ===== UI STATE =====
  sidebarOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (val) => set({ sidebarOpen: val }),

  // ===== NOTIFICATIONS =====
  notifications: [],
  addNotification: (type, message) => {
    const n = { id: 'n' + Date.now(), type, message, time: 'Just now', read: false }
    set((state) => ({ notifications: [n, ...state.notifications] }))
  },
  markNotificationRead: async (id) => {
    set((state) => ({ notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n) }))
    await markNotifRead(id)
  },

  // ===== AVAILABILITY =====
  checkAvailability: async (roomId, checkIn, checkOut) => {
    return await checkRoomAvailability(roomId, checkIn, checkOut)
  },
  getAvailableRooms: async (checkIn, checkOut, guestCount) => {
    return await getAvailableRooms(checkIn, checkOut, guestCount)
  },

  // ===== SCHEDULING =====
  schedules: [],
  isGeneratingSchedule: false,
  scheduleWarnings: [],
  loadSchedules: async (startDate) => {
    console.log('loadSchedules called with:', startDate)
    try {
      const weekStart = startDate instanceof Date ? getWeekDates(startDate)[0] : startDate
      console.log('Loading schedules for week starting:', weekStart)
      let schedules = await fetchAllSchedules(startDate)
      console.log('Fetched schedules:', schedules?.length || 0)
      if (!schedules || schedules.length === 0) {
        schedules = []
      }
      const filtered = schedules.filter(s => {
        const scheduleDate = s.date instanceof Date ? s.date.toISOString().split('T')[0] : s.date
        const weekStartStr = weekStart instanceof Date ? weekStart.toISOString().split('T')[0] : weekStart
        return scheduleDate === weekStartStr || (s.date >= weekStartStr && s.date <= getWeekDates(startDate)[6])
      })
      console.log('Filtered schedules for week:', filtered.length)
      set({ schedules: filtered.length > 0 ? filtered : schedules })
    } catch (e) {
      console.warn('Load schedules error:', e.message)
      set({ schedules: [] })
    }
  },
  generateSchedules: async (startDate) => {
    console.log('generateSchedules called with:', startDate)
    set({ isGeneratingSchedule: true, scheduleWarnings: [] })
    try {
      const result = await autoGenerateSchedules(startDate)
      console.log('autoGenerateSchedules result:', result)
      const warnings = [...result.warnings, ...result.errors]
      set({ scheduleWarnings: warnings, isGeneratingSchedule: false })
      await get().loadSchedules(startDate)
      return result
    } catch (e) {
      console.error('Generate schedules error:', e.message)
      set({ isGeneratingSchedule: false, scheduleWarnings: [{ department: 'Error', message: e.message }] })
      return { generated: [], warnings: [{ department: 'Error', message: e.message }], errors: [e.message] }
    }
  },
  updateSchedule: async (schedule) => {
    const saved = await overrideSchedule(schedule)
    if (saved) {
      set((state) => ({
        schedules: [...state.schedules.filter(s => s.id !== saved.id), saved],
      }))
    }
  },
  removeSchedule: async (id) => {
    await deleteSchedule(id)
    set((state) => ({
      schedules: state.schedules.filter(s => s.id !== id),
    }))
  },
  clearWeekSchedule: async (startDate) => {
    console.log('clearWeekSchedule called with:', startDate)
    const weekDates = getWeekDates(startDate)
    const weekStart = weekDates[0]
    const weekEnd = weekDates[6]
    console.log('Clearing week:', weekStart, 'to', weekEnd)
    await clearWeekSchedules(weekStart, weekEnd)
    await get().loadSchedules(startDate)
  },
}))

export default useStore
