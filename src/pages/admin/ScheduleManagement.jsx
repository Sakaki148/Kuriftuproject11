import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Users, AlertTriangle, CheckCircle, Clock, ChevronLeft, ChevronRight, RefreshCw, UserPlus } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import useStore from '../../store/useStore'
import { DEPARTMENTS, getWeekDates } from '../../lib/schedulingService'
import { fetchStaffAccounts } from '../../lib/staffService'

const GOLD = '#B8965A'
const GOLD_LIGHT = '#D4AF6E'

const DEPT_LABELS = {
  'front-desk': 'Front Desk',
  'spa': 'Spa & Wellness',
  'restaurant': 'Restaurant',
  'housekeeping': 'Housekeeping',
  'maintenance': 'Maintenance',
  'security': 'Security',
  'recreation': 'Recreation',
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const FALLBACK_STAFF = [
  { id: 'sa-fd1', name: 'Hana Bekele', department: 'front-desk', role: 'Senior Receptionist', isAvailable: true },
  { id: 'sa-fd2', name: 'Dawit Tadesse', department: 'front-desk', role: 'Receptionist', isAvailable: true },
  { id: 'sa-sp1', name: 'Selam Alemu', department: 'spa', role: 'Lead Therapist', isAvailable: true },
  { id: 'sa-sp2', name: 'Yonas Gebre', department: 'spa', role: 'Massage Therapist', isAvailable: true },
  { id: 'sa-rs1', name: 'Tigist Haile', department: 'restaurant', role: 'Head Chef', isAvailable: true },
  { id: 'sa-rs2', name: 'Abel Mekonnen', department: 'restaurant', role: 'Waiter', isAvailable: true },
  { id: 'sa-hk1', name: 'Meron Assefa', department: 'housekeeping', role: 'Head Housekeeper', isAvailable: true },
  { id: 'sa-hk2', name: 'Kidus Wondimu', department: 'housekeeping', role: 'Housekeeper', isAvailable: true },
  { id: 'sa-mt1', name: 'Daniel Tesfaye', department: 'maintenance', role: 'Lead Technician', isAvailable: true },
  { id: 'sa-mt2', name: 'Rahel Desta', department: 'maintenance', role: 'Technician', isAvailable: true },
  { id: 'sa-sc1', name: 'Solomon Kebede', department: 'security', role: 'Security Lead', isAvailable: true },
  { id: 'sa-sc2', name: 'Bethlehem Girma', department: 'security', role: 'Security Guard', isAvailable: true },
  { id: 'sa-re1', name: 'Nathnael Yohannes', department: 'recreation', role: 'Activities Coordinator', isAvailable: true },
  { id: 'sa-re2', name: 'Lulit Bezuayehu', department: 'recreation', role: 'Tour Guide', isAvailable: true },
]

function getInitials(name) {
  return name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?'
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function ScheduleManagement() {
  const schedules = useStore(s => s.schedules)
  const loadSchedules = useStore(s => s.loadSchedules)
  const generateSchedules = useStore(s => s.generateSchedules)
  const updateSchedule = useStore(s => s.updateSchedule)
  const removeSchedule = useStore(s => s.removeSchedule)
  const clearWeekSchedule = useStore(s => s.clearWeekSchedule)
  const isGeneratingSchedule = useStore(s => s.isGeneratingSchedule)
  const scheduleWarnings = useStore(s => s.scheduleWarnings)
  
  const [selectedDept, setSelectedDept] = useState('front-desk')
  const [weekStart, setWeekStart] = useState(new Date())
  const [staffList, setStaffList] = useState([])
  const [showOverride, setShowOverride] = useState(null)
  const [loading, setLoading] = useState(false)
  
  const weekDates = getWeekDates(weekStart)
  
  useEffect(() => {
    const loadData = async () => {
      try {
        await loadSchedules(weekStart)
      } catch (e) {
        console.warn('loadSchedules error:', e)
      }
      try {
        const staff = await fetchStaffAccounts()
        if (staff && staff.length > 0) {
          setStaffList(staff)
        } else {
          setStaffList(FALLBACK_STAFF)
        }
      } catch (e) {
        console.warn('fetchStaffAccounts error:', e)
        setStaffList(FALLBACK_STAFF)
      }
    }
    loadData()
  }, [weekStart, loadSchedules])
  
  const handlePrevWeek = () => {
    const prev = new Date(weekStart)
    prev.setDate(prev.getDate() - 7)
    setWeekStart(prev)
  }
  
  const handleNextWeek = () => {
    const next = new Date(weekStart)
    next.setDate(next.getDate() + 7)
    setWeekStart(next)
  }
  
  const handleGenerate = async () => {
    if (loading || isGeneratingSchedule) return
    setLoading(true)
    console.log('Starting schedule generation...')
    try {
      await clearWeekSchedule(weekStart)
      const result = await generateSchedules(weekStart)
      console.log('Generation complete:', result)
    } catch (e) {
      console.error('Generate error:', e)
    }
    setLoading(false)
    console.log('Set loading to false')
  }
  
  const deptSchedules = schedules.filter(s => s.department === selectedDept)
  
  const getShiftForDay = (date, shiftType) => {
    return deptSchedules.find(s => s.date === date && s.shiftType === shiftType)
  }
  
  const staffForDept = staffList.filter(s => s.department === selectedDept)
  
  const handleAssignStaff = async (scheduleId, staffId) => {
    const schedule = schedules.find(s => s.id === scheduleId)
    if (schedule && staffId) {
      await updateSchedule({ ...schedule, staffId })
    }
    setShowOverride(null)
  }
  
  return (
    <AdminLayout>
      <div style={{ marginBottom: 24 }}>
        <div className="page-tag">Staff Management</div>
        <h1 className="page-title">Schedule <em>Management</em></h1>
        <div className="page-subtitle">
          {weekDates[0]} — {weekDates[6]} · Auto-generate weekly shifts
        </div>
      </div>
      
      {/* Week Navigation */}
      <div className="card" style={{ marginBottom: 16, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={handlePrevWeek} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7A7268' }}>
            <ChevronLeft size={20} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={14} style={{ color: GOLD }} />
            <span style={{ fontSize: 13, fontWeight: 500 }}>
              Week of {formatDate(weekDates[0])}
            </span>
          </div>
          <button onClick={handleNextWeek} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7A7268' }}>
            <ChevronRight size={20} />
          </button>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={isGeneratingSchedule || loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            background: isGeneratingSchedule ? '#E8E2D9' : GOLD,
            border: 'none',
            cursor: isGeneratingSchedule ? 'wait' : 'pointer',
            fontSize: 11,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            fontWeight: 500,
            color: '#1A1714',
          }}
        >
          <RefreshCw size={14} className={isGeneratingSchedule ? 'spin' : ''} />
          {isGeneratingSchedule ? 'Generating...' : 'Auto-Generate'}
        </motion.button>
      </div>
      
      {/* Warnings */}
      {scheduleWarnings.length > 0 && (
        <div className="card" style={{ marginBottom: 16, padding: '12px 16px', background: 'rgba(212,130,42,0.06)', borderLeft: '3px solid #D4822A' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <AlertTriangle size={14} style={{ color: '#D4822A' }} />
            <span style={{ fontSize: 12, fontWeight: 500, color: '#8B5A1C' }}>Scheduling Notes</span>
          </div>
          {scheduleWarnings.map((w, i) => (
            <div key={i} style={{ fontSize: 11, color: '#7A7268', marginBottom: 2 }}>
              {DEPT_LABELS[w.department] || w.department}: {w.message}
            </div>
          ))}
        </div>
      )}
      
      {/* Department Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, flexWrap: 'wrap' }}>
        {DEPARTMENTS.map(dept => (
          <button
            key={dept}
            onClick={() => setSelectedDept(dept)}
            style={{
              padding: '8px 14px',
              background: selectedDept === dept ? GOLD : '#F5F1EA',
              color: selectedDept === dept ? '#1A1714' : '#7A7268',
              border: 'none',
              cursor: 'pointer',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              fontWeight: 500,
            }}
          >
            {DEPT_LABELS[dept]}
          </button>
        ))}
      </div>
      
      {/* Weekly Schedule Grid */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(7, 1fr)',
          borderBottom: '0.5px solid #E8E2D9',
          background: '#1A1714',
        }}>
          {DAYS.map((day, i) => (
            <div key={i} style={{ padding: 12, textAlign: 'center', borderRight: i < 6 ? '0.5px solid #2E2A24' : 'none' }}>
              <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: GOLD }}>{day}</div>
              <div style={{ fontSize: 13, color: '#fff', marginTop: 2 }}>{formatDate(weekDates[i])}</div>
            </div>
          ))}
        </div>
        
        {/* Morning Shifts */}
        <div style={{ borderBottom: '0.5px solid #E8E2D9' }}>
          <div style={{ padding: '8px 12px', background: '#F5F1EA', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268' }}>
            Morning (07:00 - 15:00)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {weekDates.map((date, i) => {
              const shift = getShiftForDay(date, 'morning')
              const staff = shift?.staffId ? staffList.find(s => s.id === shift?.staffId) : null
              return (
                <div key={date} style={{ padding: 12, borderRight: i < 6 ? '0.5px solid #E8E2D9' : 'none', minHeight: 70, textAlign: 'center' }}>
                  {shift?.status === 'unstaffed' ? (
                    <div style={{ fontSize: 10, color: '#D4453A' }}>Unstaffed</div>
                  ) : staff ? (
                    <div>
                      <div style={{ 
                        width: 32, 
                        height: 32, 
                        borderRadius: 16, 
                        background: GOLD, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        margin: '0 auto 6px',
                        fontSize: 10,
                        fontWeight: 500,
                        color: '#1A1714',
                      }}>
                        {getInitials(staff.name)}
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 500, color: '#1A1714' }}>{staff.name?.split(' ')[0]}</div>
                      <div style={{ fontSize: 9, color: '#2E7D52', marginTop: 2 }}>✓ Scheduled</div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowOverride({ date, shiftType: 'morning' })}
                      style={{
                        background: 'none',
                        border: '1px dashed #E8E2D9',
                        padding: '6px 10px',
                        cursor: 'pointer',
                        fontSize: 9,
                        color: '#7A7268',
                      }}
                    >
                      + Assign
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        
        {/* Evening Shifts */}
        <div>
          <div style={{ padding: '8px 12px', background: '#F5F1EA', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#7A7268' }}>
            Evening (15:00 - 23:00)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {weekDates.map((date, i) => {
              const shift = getShiftForDay(date, 'evening')
              const staff = shift?.staffId ? staffList.find(s => s.id === shift?.staffId) : null
              return (
                <div key={date} style={{ padding: 12, borderRight: i < 6 ? '0.5px solid #E8E2D9' : 'none', minHeight: 70, textAlign: 'center' }}>
                  {shift?.status === 'unstaffed' ? (
                    <div style={{ fontSize: 10, color: '#D4453A' }}>Unstaffed</div>
                  ) : staff ? (
                    <div>
                      <div style={{ 
                        width: 32, 
                        height: 32, 
                        borderRadius: 16, 
                        background: GOLD_LIGHT, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        margin: '0 auto 6px',
                        fontSize: 10,
                        fontWeight: 500,
                        color: '#1A1714',
                      }}>
                        {getInitials(staff.name)}
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 500, color: '#1A1714' }}>{staff.name?.split(' ')[0]}</div>
                      <div style={{ fontSize: 9, color: '#2E7D52', marginTop: 2 }}>✓ Scheduled</div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowOverride({ date, shiftType: 'evening' })}
                      style={{
                        background: 'none',
                        border: '1px dashed #E8E2D9',
                        padding: '6px 10px',
                        cursor: 'pointer',
                        fontSize: 9,
                        color: '#7A7268',
                      }}
                    >
                      + Assign
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
      
      {/* Staff List for Department */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title" style={{ marginBottom: 12 }}>{DEPT_LABELS[selectedDept]} Staff</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
          {staffForDept.map(staff => (
            <div key={staff.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: '#F5F1EA' }}>
              <div style={{ 
                width: 36, 
                height: 36, 
                borderRadius: 18, 
                background: staff.isAvailable === false ? '#D4453A' : GOLD, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 500,
                color: '#fff',
              }}>
                {getInitials(staff.name)}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 500, color: '#1A1714' }}>{staff.name}</div>
                <div style={{ fontSize: 10, color: '#7A7268' }}>{staff.role}</div>
                <div style={{ fontSize: 9, color: staff.isAvailable === false ? '#D4453A' : '#2E7D52' }}>
                  {staff.isAvailable === false ? '⚠ Unavailable' : '✓ Available'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Override Modal */}
      {showOverride && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }} onClick={() => setShowOverride(null)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            onClick={e => e.stopPropagation()}
            style={{ background: '#fff', padding: 24, maxWidth: 360, width: '100%', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>
              Assign Staff for {DEPT_LABELS[selectedDept]}
            </div>
            <div style={{ fontSize: 12, color: '#7A7268', marginBottom: 16 }}>
              {formatDate(showOverride.date)} · {showOverride.shiftType === 'morning' ? 'Morning (07:00-15:00)' : 'Evening (15:00-23:00)'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {staffForDept.map(staff => (
                <button
                  key={staff.id}
                  onClick={() => {
                    const existing = getShiftForDay(showOverride.date, showOverride.shiftType)
                    if (existing) handleAssignStaff(existing.id, staff.id)
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    background: staff.isAvailable === false ? '#F5F1EA' : '#fff',
                    border: '0.5px solid #E8E2D9',
                    cursor: staff.isAvailable === false ? 'not-allowed' : 'pointer',
                    textAlign: 'left',
                    opacity: staff.isAvailable === false ? 0.5 : 1,
                  }}
                  disabled={staff.isAvailable === false}
                >
                  <div style={{ 
                    width: 32, 
                    height: 32, 
                    borderRadius: 16, 
                    background: staff.isAvailable === false ? '#7A7268' : GOLD, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: 10,
                    color: '#fff',
                  }}>
                    {getInitials(staff.name)}
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#1A1714' }}>{staff.name}</div>
                    <div style={{ fontSize: 10, color: '#7A7268' }}>{staff.role}</div>
                  </div>
                </button>
              ))}
            </div>
            <button onClick={() => setShowOverride(null)} style={{ marginTop: 16, width: '100%', padding: 10, background: '#F5F1EA', border: 'none', cursor: 'pointer', fontSize: 11 }}>
              Cancel
            </button>
          </motion.div>
        </div>
      )}
      
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </AdminLayout>
  )
}