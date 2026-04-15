import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import LandingPage from './pages/LandingPage'
import GuestDashboard from './pages/GuestDashboard'
import BookingPage from './pages/BookingPage'
import LoyaltyPage from './pages/LoyaltyPage'
import RoomsPage from './pages/RoomsPage'
import SpaPage from './pages/SpaPage'
import DiningPage from './pages/DiningPage'
import ActivitiesPage from './pages/ActivitiesPage'
import GalleryPage from './pages/GalleryPage'
import ContactPage from './pages/ContactPage'
import LocationPage from './pages/LocationPage'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import StaffPortalPage from './pages/StaffPortalPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import RoomManagement from './pages/admin/RoomManagement'
import DynamicPricing from './pages/admin/DynamicPricing'
import SentimentAnalysis from './pages/admin/SentimentAnalysis'
import InventoryManagement from './pages/admin/InventoryManagement'
import GuestManagement from './pages/admin/GuestManagement'
import ScheduleManagement from './pages/admin/ScheduleManagement'
import ChatWidget from './components/ChatWidget'
import FeedbackWidget from './components/FeedbackWidget'
import useStore from './store/useStore'
import { onAuthStateChange, isAdmin } from './lib/authService'

// Staff emails for role detection (fallback if DB not ready)
const STAFF_EMAILS = ['sakakitube4@gmail.com', 'sakakitube0@gmail.com', 'sakaki861@gmail.com']

// Protected route wrapper for admin pages
function AdminRoute({ children }) {
  const user = useStore(s => s.user)
  const userRole = useStore(s => s.userRole)
  if (!user) return <Navigate to="/signin" replace />
  if (userRole !== 'admin') return <Navigate to="/" replace />
  return children
}

function App() {
  const loadData = useStore(s => s.loadData)
  const setUser = useStore(s => s.setUser)
  const setUserRole = useStore(s => s.setUserRole)

  useEffect(() => { loadData() }, [loadData])

  // Listen for auth state changes
  useEffect(() => {
    const { data } = onAuthStateChange((user) => {
      setUser(user || null)
      if (user && isAdmin(user)) {
        setUserRole('admin')
      } else if (user && STAFF_EMAILS.includes(user.email)) {
        setUserRole('staff')
      } else {
        setUserRole(user ? 'guest' : 'guest')
      }
    })
    return () => data.subscription.unsubscribe()
  }, [setUser, setUserRole])

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes>
          {/* Guest-facing pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<GuestDashboard />} />
          <Route path="/loyalty" element={<LoyaltyPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/spa" element={<SpaPage />} />
          <Route path="/dining" element={<DiningPage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/location/:id" element={<LocationPage />} />

          {/* Auth pages */}
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/staff" element={<StaffPortalPage />} />

          {/* Admin (protected) */}
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/rooms" element={<AdminRoute><RoomManagement /></AdminRoute>} />
          <Route path="/admin/pricing" element={<AdminRoute><DynamicPricing /></AdminRoute>} />
          <Route path="/admin/sentiment" element={<AdminRoute><SentimentAnalysis /></AdminRoute>} />
          <Route path="/admin/inventory" element={<AdminRoute><InventoryManagement /></AdminRoute>} />
          <Route path="/admin/guests" element={<AdminRoute><GuestManagement /></AdminRoute>} />
          <Route path="/admin/schedule" element={<AdminRoute><ScheduleManagement /></AdminRoute>} />
        </Routes>
      </AnimatePresence>

      {/* Floating AI Chatbot Widget - visible on all pages */}
      <ChatWidget />
      <FeedbackWidget />
</>
  )
}

export default App
