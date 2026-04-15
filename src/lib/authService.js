import { supabase } from './supabase'

const ADMIN_EMAIL = 'samsontefera148@gmail.com'

// ─── Sign Up ───
export async function signUp(email, password, fullName) {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  })
  if (error) throw error
  return data
}

// ─── Sign In ───
export async function signIn(email, password) {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

// ─── Sign Out ───
export async function signOut() {
  if (!supabase) return
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// ─── Get Current User ───
export async function getCurrentUser() {
  if (!supabase) return null
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// ─── Listen for Auth Changes ───
export function onAuthStateChange(callback) {
  if (!supabase) return { data: { subscription: { unsubscribe: () => {} } } }
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user || null, event)
  })
}

// ─── Check if user is admin ───
export function isAdmin(user) {
  return user?.email === ADMIN_EMAIL
}

export { ADMIN_EMAIL }
