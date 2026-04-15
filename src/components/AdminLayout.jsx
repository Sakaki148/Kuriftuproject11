import { Link, useLocation } from 'react-router-dom'
import { LayoutGrid, BedDouble, DollarSign, SmilePlus, Package, UserCheck, Sun, ChevronLeft, Bell, Calendar } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/admin', icon: LayoutGrid, label: 'Overview' },
  { to: '/admin/rooms', icon: BedDouble, label: 'Room Management' },
  { to: '/admin/pricing', icon: DollarSign, label: 'Dynamic Pricing' },
  { to: '/admin/sentiment', icon: SmilePlus, label: 'Sentiment Analysis' },
  { to: '/admin/inventory', icon: Package, label: 'Inventory' },
  { to: '/admin/guests', icon: UserCheck, label: 'Guest Management' },
  { to: '/admin/schedule', icon: Calendar, label: 'Schedule' },
]

const PAGE_TITLES = {
  '/admin': 'Dashboard',
  '/admin/rooms': 'Room Management',
  '/admin/pricing': 'Dynamic Pricing',
  '/admin/sentiment': 'Sentiment Analysis',
  '/admin/inventory': 'Inventory Management',
  '/admin/guests': 'Guest Management',
  '/admin/schedule': 'Schedule Management',
}

export default function AdminLayout({ children }) {
  const location = useLocation()
  const title = PAGE_TITLES[location.pathname] || 'Dashboard'

  return (
    <div className="admin-wrap">
      {/* SIDEBAR */}
      <aside className="db-sidebar">
        <Link to="/" className="db-sidebar-logo">
          <div className="db-logo-mark">K</div>
          <div className="db-logo-text">
            <div className="brand">Kuriftu AI</div>
            <div className="sub">Management Portal</div>
          </div>
        </Link>
        <nav className="db-nav">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`db-nav-item ${location.pathname === item.to ? 'active' : ''}`}
            >
              <item.icon size={14} />
              {item.label}
            </Link>
          ))}
          <div className="db-nav-section">AI Engine</div>
          <div className="db-nav-item" style={{ color: 'var(--color-gold)' }}>
            <Sun size={14} />
            Groq AI
          </div>
        </nav>
        <div className="db-sidebar-footer">
          <div className="gemini-badge"><span className="gemini-dot" />Groq AI</div>
          <Link to="/dashboard" className="db-back-link">
            <ChevronLeft size={12} />
            Back to Site
          </Link>
        </div>
      </aside>

      {/* MAIN */}
      <div className="db-main">
        <header className="db-topbar">
          <div className="db-topbar-title">{title}</div>
          <div className="db-topbar-right">
            <button className="notif-btn">
              <Bell size={16} style={{ color: '#7A7268' }} />
              <span className="notif-badge">3</span>
            </button>
            <div className="db-avatar">AT</div>
          </div>
        </header>
        <div className="db-content">
          {children}
        </div>
      </div>
    </div>
  )
}
