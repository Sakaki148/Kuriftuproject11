// ─── Scheduling Service ───
// Auto-scheduling algorithm for weekly shifts
import { supabase } from './supabase'
import { fetchStaffAccounts } from './staffService'

const DEPARTMENTS = [
  'front-desk', 'spa', 'restaurant', 'housekeeping',
  'maintenance', 'security', 'recreation'
]

const SHIFT_TIMES = {
  morning: { start: '07:00', end: '15:00' },
  evening: { start: '15:00', end: '23:00' },
  full: { start: '08:00', end: '16:00' }
}

const FALLBACK_STAFF = [
  { id: 'sa-fd1', name: 'Hana Bekele', department: 'front-desk', isAvailable: true },
  { id: 'sa-fd2', name: 'Dawit Tadesse', department: 'front-desk', isAvailable: true },
  { id: 'sa-sp1', name: 'Selam Alemu', department: 'spa', isAvailable: true },
  { id: 'sa-sp2', name: 'Yonas Gebre', department: 'spa', isAvailable: true },
  { id: 'sa-rs1', name: 'Tigist Haile', department: 'restaurant', isAvailable: true },
  { id: 'sa-rs2', name: 'Abel Mekonnen', department: 'restaurant', isAvailable: true },
  { id: 'sa-hk1', name: 'Meron Assefa', department: 'housekeeping', isAvailable: true },
  { id: 'sa-hk2', name: 'Kidus Wondimu', department: 'housekeeping', isAvailable: true },
  { id: 'sa-mt1', name: 'Daniel Tesfaye', department: 'maintenance', isAvailable: true },
  { id: 'sa-mt2', name: 'Rahel Desta', department: 'maintenance', isAvailable: true },
  { id: 'sa-sc1', name: 'Solomon Kebede', department: 'security', isAvailable: true },
  { id: 'sa-sc2', name: 'Bethlehem Girma', department: 'security', isAvailable: true },
  { id: 'sa-re1', name: 'Nathnael Yohannes', department: 'recreation', isAvailable: true },
  { id: 'sa-re2', name: 'Lulit Bezuayehu', department: 'recreation', isAvailable: true },
]

async function getStaffForScheduling() {
  console.log('getStaffForScheduling called')
  try {
    const staff = await fetchStaffAccounts()
    console.log('fetchStaffAccounts returned:', staff?.length || 0)
    if (staff && staff.length > 0) return staff
  } catch (e) {
    console.warn('fetchStaffAccounts failed:', e.message)
  }
  console.warn('Using fallback staff data for scheduling')
  return FALLBACK_STAFF
}

function getWeekDates(startDate = new Date()) {
  const dates = []
  const start = new Date(startDate)
  const day = start.getDay()
  const diff = start.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(start.setDate(diff))
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    dates.push(d.toISOString().split('T')[0])
  }
  return dates
}

export async function fetchSchedules(department, startDate) {
  if (!supabase) return []
  
  const dates = startDate ? getWeekDates(startDate) : getWeekDates()
  const start = dates[0]
  const end = dates[6]
  
  let query = supabase.from('schedules').select('*').gte('date', start).lte('date', end).order('date')
  
  if (department) {
    query = query.eq('department', department)
  }
  
  const { data, error } = await query
  if (error) { console.warn('DB schedules error:', error.message); return [] }
  
  return data.map(s => ({
    id: s.id,
    staffId: s.staff_id,
    department: s.department,
    date: s.date,
    shiftStart: s.shift_start,
    shiftEnd: s.shift_end,
    shiftType: s.shift_type,
    status: s.status,
    createdAt: s.created_at,
  }))
}

export async function fetchAllSchedules(startDate) {
  const weekDates = getWeekDates(startDate)
  
  if (!supabase) {
    return generateMockSchedules(startDate)
  }
  return fetchSchedules(null, startDate)
}

function generateMockSchedules(startDate) {
  const weekDates = getWeekDates(startDate)
  const schedules = []
  
  for (const dept of DEPARTMENTS) {
    const deptStaff = FALLBACK_STAFF.filter(s => s.department === dept)
    if (deptStaff.length < 2) continue
    
    for (const date of weekDates) {
      const available = deptStaff.filter(s => s.isAvailable !== false)
      
      if (available.length >= 2) {
        schedules.push({
          id: `sch-${dept}-${date}-morning`,
          staffId: available[0].id,
          department: dept,
          date: date,
          shiftStart: '07:00',
          shiftEnd: '15:00',
          shiftType: 'morning',
          status: 'scheduled',
        })
        schedules.push({
          id: `sch-${dept}-${date}-evening`,
          staffId: available[1].id,
          department: dept,
          date: date,
          shiftStart: '15:00',
          shiftEnd: '23:00',
          shiftType: 'evening',
          status: 'scheduled',
        })
      } else if (available.length === 1) {
        schedules.push({
          id: `sch-${dept}-${date}-full`,
          staffId: available[0].id,
          department: dept,
          date: date,
          shiftStart: '08:00',
          shiftEnd: '16:00',
          shiftType: 'full',
          status: 'scheduled',
        })
      } else {
        schedules.push({
          id: `sch-${dept}-${date}-unstaffed`,
          staffId: null,
          department: dept,
          date: date,
          shiftStart: null,
          shiftEnd: null,
          shiftType: 'unstaffed',
          status: 'unstaffed',
        })
      }
    }
  }
  
  console.log('Generated mock schedules:', schedules.length)
  return schedules
}

export async function saveSchedule(schedule) {
  console.log('saveSchedule called:', schedule.department, schedule.date, schedule.shiftType)
  if (!supabase) {
    const mockId = 'sch-' + Date.now() + '-' + Math.random().toString(36).slice(2)
    console.log('Mock schedule saved:', schedule)
    return { id: mockId, ...schedule }
  }
  
  try {
    const insertData = {
      staff_id: schedule.staffId,
      department: schedule.department,
      date: schedule.date,
      shift_start: schedule.shiftStart,
      shift_end: schedule.shiftEnd,
      shift_type: schedule.shiftType || 'full',
      status: schedule.status || 'scheduled',
    }
    
    const { data, error } = await supabase.from('schedules')
      .upsert(insertData, { onConflict: 'department,date,shift_type' })
      .select()
      .single()
    
    if (error) { 
      console.log('Upsert error:', error.code, error.message)
      return null
    }
    return data
  } catch (e) {
    console.error('Save schedule exception:', e)
    return null
  }
}

export async function deleteSchedule(id) {
  if (!supabase) return
  const { error } = await supabase.from('schedules').delete().eq('id', id)
  if (error) console.error('Delete schedule error:', error.message)
}

export async function clearWeekSchedules(startDate, endDate) {
  console.log('clearWeekSchedules called:', startDate, endDate, 'supabase:', !!supabase)
  if (!supabase) return
  const { data, error } = await supabase.from('schedules')
    .delete()
    .gte('date', startDate)
    .lte('date', endDate)
  console.log('Clear result:', data, error)
  if (error) console.error('Clear week schedules error:', error.message)
}

export async function clearDepartmentSchedule(department, date) {
  if (!supabase) return
  const { error } = await supabase.from('schedules')
    .delete()
    .eq('department', department)
    .eq('date', date)
  if (error) console.error('Clear schedule error:', error.message)
}

function calculateShiftHours(start, end) {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  let hrs = eh - sh
  if (em > sm) hrs += em / 60
  if (sm > em) hrs -= (60 - sm + em) / 60
  return Math.abs(hrs)
}

function hasExistingShift(schedules, staffId, date) {
  return schedules.some(s => s.staffId === staffId && s.date === date)
}

export async function autoGenerateSchedules(startDate = new Date()) {
  console.log('autoGenerateSchedules started')
  const weekDates = getWeekDates(startDate)
  console.log('Week dates:', weekDates)
  const staff = await getStaffForScheduling()
  console.log('Staff loaded:', staff?.length || 0)
  const results = { generated: [], warnings: [], errors: [] }
  
  for (const dept of DEPARTMENTS) {
    console.log('Processing department:', dept)
    const deptStaff = staff.filter(s => s.department === dept)
    
    if (deptStaff.length < 2) {
      results.errors.push({ department: dept, message: 'Not enough staff for department' })
      continue
    }
    
    for (const date of weekDates) {
    const available = deptStaff.filter(s => s.isAvailable !== false)
      
    if (available.length >= 2) {
      const shift1 = {
        staffId: available[0].id,
        department: dept,
        date: date,
        shiftStart: SHIFT_TIMES.morning.start,
        shiftEnd: SHIFT_TIMES.morning.end,
        shiftType: 'morning',
        status: 'scheduled',
      }
      const shift2 = {
        staffId: available[1].id,
        department: dept,
        date: date,
        shiftStart: SHIFT_TIMES.evening.start,
        shiftEnd: SHIFT_TIMES.evening.end,
        shiftType: 'evening',
        status: 'scheduled',
      }
      
      await saveSchedule(shift1)
      await saveSchedule(shift2)
      results.generated.push({ department: dept, date, shifts: 2, type: 'split' })
    } else if (available.length === 1) {
      const shift = {
        staffId: available[0].id,
        department: dept,
        date: date,
        shiftStart: SHIFT_TIMES.full.start,
        shiftEnd: SHIFT_TIMES.full.end,
        shiftType: 'full',
        status: 'scheduled',
      }
      await saveSchedule(shift)
      results.generated.push({ department: dept, date, shifts: 1, type: 'single' })
      results.warnings.push({
        department: dept,
        date,
        message: `Only ${available[0].name} available - single 8hr shift`,
      })
    } else if (available.length === 0) {
      const shift1 = {
        staffId: null,
        department: dept,
        date: date,
        shiftStart: SHIFT_TIMES.morning.start,
        shiftEnd: SHIFT_TIMES.morning.end,
        shiftType: 'morning',
        status: 'unavailable',
      }
      const shift2 = {
        staffId: null,
        department: dept,
        date: date,
        shiftStart: SHIFT_TIMES.evening.start,
        shiftEnd: SHIFT_TIMES.evening.end,
        shiftType: 'evening',
        status: 'unavailable',
      }
      await saveSchedule(shift1)
      await saveSchedule(shift2)
      results.warnings.push({
        department: dept,
        date,
        message: 'No staff available - marked unavailable',
      })
    }
    }
  }
  
  console.log('Schedule generation complete:', results)
  return results
}

export async function overrideSchedule(schedule) {
  return await saveSchedule({
    ...schedule,
    status: 'override',
    createdBy: 'manual',
  })
}

export { DEPARTMENTS, SHIFT_TIMES, getWeekDates }