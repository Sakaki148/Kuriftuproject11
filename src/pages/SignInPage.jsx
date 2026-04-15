import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { signIn, isAdmin } from "../lib/authService"
import { supabase } from "../lib/supabase"
import useStore from "../store/useStore"
import { openKuriftuChat } from "../lib/openChat"

const GOLD = "#B8965A"
const GOLD_LIGHT = "#D4AF6E"
const GOLD_PALE = "#F5EDD8"
const CHARCOAL = "#1A1714"
const CHARCOAL_MID = "#2D2824"
const WARM_WHITE = "#FAF8F4"
const SURFACE = "#FFFFFF"
const WARM_GRAY = "#7A7268"
const BORDER = "#E8E2D9"

// Staff emails hardcoded as fallback in case DB table doesn't exist yet
const STAFF_EMAILS = [
  'sakakitube4@gmail.com',
  'sakakitube0@gmail.com',
  'sakaki861@gmail.com',
]

const inputStyle = {
  width: "100%", padding: "14px 16px",
  border: `0.5px solid ${BORDER}`, background: SURFACE,
  fontFamily: "'Jost', sans-serif", fontSize: 14, color: CHARCOAL,
  outline: "none", letterSpacing: "0.01em", fontWeight: 300,
  transition: "border-color 0.2s, box-shadow 0.2s",
  borderRadius: 0, appearance: "none", boxSizing: "border-box",
}
const focusStyle = { borderColor: GOLD, boxShadow: `0 0 0 3px rgba(184,150,90,0.08)` }

function StyledInput({ label, placeholder, type = "text", value, onChange }) {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase", color: WARM_GRAY, fontWeight: 400 }}>{label}</label>
      <input type={type} placeholder={placeholder} value={value} onChange={onChange}
        style={{ ...inputStyle, ...(focused ? focusStyle : {}) }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
    </div>
  )
}

export default function SignInPage() {
  const navigate = useNavigate()
  const setUser = useStore(s => s.setUser)
  const setUserRole = useStore(s => s.setUserRole)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const data = await signIn(email, password)
      const user = data.user
      setUser(user)

      // 1. Admin check
      if (isAdmin(user)) {
        setUserRole("admin")
        setLoading(false)
        navigate("/admin", { replace: true })
        return
      }

      // 2. Staff check — try DB first, fallback to hardcoded list
      let isStaff = false
      try {
        const { data: staffRows, error: staffErr } = await supabase.from('staff_accounts').select('email').eq('email', email).limit(1)
        if (!staffErr && staffRows && staffRows.length > 0) {
          isStaff = true
        }
      } catch (e) { /* DB not ready */ }

      // Fallback: check hardcoded staff emails
      if (!isStaff && STAFF_EMAILS.includes(email.toLowerCase())) {
        isStaff = true
      }

      if (isStaff) {
        setUserRole("staff")
        setLoading(false)
        navigate("/staff", { replace: true })
        return
      }

      // 3. Regular guest
      setUserRole("guest")
      setLoading(false)
      navigate("/dashboard", { replace: true })
    } catch (err) {
      setError(err.message || "Invalid email or password")
      setLoading(false)
    }
  }

  const valid = email && password

  return (
    <div className="auth-page" style={{ minHeight: "100vh", display: "flex", fontFamily: "'Jost', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@300;400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::placeholder{color:#B4AEA6}
        @media (max-width: 900px) {
          .auth-page { flex-direction: column !important; }
          .auth-brand-panel { 
            flex: none !important; 
            width: 100% !important; 
            padding: 32px 20px !important; 
            min-height: auto !important;
          }
          .auth-form-panel { 
            flex: none !important; 
            width: 100% !important; 
            padding: 32px 20px !important; 
          }
          .auth-brand-title { font-size: 28px !important; }
          .auth-brand-desc { font-size: 12px !important; }
          .auth-features { display: none !important; }
          .auth-title { font-size: 28px !important; }
          .auth-form-container { maxWidth: "100%" !important; }
        }
        @media (max-width: 640px) {
          .auth-brand-panel { padding: 24px 16px !important; }
          .auth-form-panel { padding: 24px 16px !important; }
          .auth-title { font-size: 24px !important; }
          .auth-subtitle { font-size: 11px !important; }
        }
      `}</style>

      {/* LEFT — Charcoal brand panel */}
      <div className="auth-brand-panel" style={{ flex: "0 0 440px", background: CHARCOAL, padding: "60px 52px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.03, pointerEvents: "none" }} xmlns="http://www.w3.org/2000/svg">
          <defs><pattern id="gp" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke={GOLD} strokeWidth="0.5" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#gp)" />
        </svg>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} style={{ position: "relative", zIndex: 1 }}>
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 12, marginBottom: 60 }}>
            <div style={{ width: 40, height: 40, border: `1px solid rgba(184,150,90,0.4)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, color: GOLD, fontWeight: 600 }}>K</span>
            </div>
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 18, color: "#fff" }}>Kuriftu</div>
              <div style={{ fontSize: 8, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(184,150,90,0.5)" }}>African Village</div>
            </div>
          </Link>

          <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 11, fontStyle: "italic", color: "rgba(184,150,90,0.4)", letterSpacing: "0.1em", marginBottom: 12 }}>Welcome back</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 40, fontWeight: 300, color: "#fff", lineHeight: 1.1, marginBottom: 12 }}>
            Where Africa<br /><span style={{ fontStyle: "italic", color: GOLD }}>Meets Luxury</span>
          </h2>
          <div style={{ width: 28, height: 1, background: GOLD, marginBottom: 28 }} />
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", fontWeight: 300, lineHeight: 1.85 }}>
            Sign in to access your reservations, staff portal, or admin dashboard.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} style={{ position: "relative", zIndex: 1 }}>
          {[
            { icon: "✦", text: "Manage your reservations" },
            { icon: "◈", text: "Staff portal" },
            { icon: "◎", text: "Admin management dashboard" },
          ].map((h, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontSize: 14, color: GOLD }}>{h.icon}</span>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", fontWeight: 300 }}>{h.text}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* RIGHT — Sign In form */}
      <div className="auth-form-panel" style={{ flex: 1, background: WARM_WHITE, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px" }}>
        <motion.div className="auth-form-container" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
          style={{ width: "100%", maxWidth: 420 }}>
          <div style={{ marginBottom: 40 }}>
            <div className="auth-subtitle" style={{ fontSize: 10, letterSpacing: "0.28em", textTransform: "uppercase", color: GOLD, marginBottom: 8 }}>Account</div>
            <h2 className="auth-title" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 38, fontWeight: 300, color: CHARCOAL, lineHeight: 1.1, margin: 0 }}>
              Sign <span style={{ fontStyle: "italic", color: GOLD }}>In</span>
            </h2>
            <div style={{ width: 32, height: 1, background: GOLD, marginTop: 16 }} />
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{ background: "#FFF0F0", borderLeft: `3px solid #D4453A`, padding: "10px 16px", marginBottom: 20, fontSize: 12, color: "#8B2920" }}>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <StyledInput label="Email Address" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} />
            <StyledInput label="Password" type="password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} />

            <motion.button type="submit" disabled={!valid || loading}
              whileHover={valid && !loading ? { scale: 1.01 } : {}} whileTap={valid && !loading ? { scale: 0.98 } : {}}
              style={{
                width: "100%", padding: "16px", marginTop: 8,
                background: valid && !loading ? GOLD : BORDER, border: "none",
                cursor: valid && !loading ? "pointer" : "default",
                fontFamily: "'Jost', sans-serif", fontSize: 11, letterSpacing: "0.22em",
                textTransform: "uppercase", fontWeight: 500,
                color: valid && !loading ? CHARCOAL : WARM_GRAY,
                transition: "background 0.25s, color 0.25s",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              }}>
              {loading ? (
                <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} style={{ width: 14, height: 14, border: `2px solid ${WARM_GRAY}`, borderTopColor: "transparent", borderRadius: "50%" }} /> Signing in...</>
              ) : (
                <>Sign In <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 8h10M9 4l4 4-4 4" /></svg></>
              )}
            </motion.button>
          </form>

          <div style={{ marginTop: 28, textAlign: "center" }}>
            <span style={{ fontSize: 12, color: WARM_GRAY }}>Don't have an account? </span>
            <Link to="/signup" style={{ fontSize: 12, color: GOLD, textDecoration: "none", fontWeight: 500, letterSpacing: "0.02em" }}>Create Account</Link>
          </div>

          <div style={{ marginTop: 40, padding: "16px 20px", borderLeft: `3px solid rgba(184,150,90,0.2)`, background: "rgba(184,150,90,0.04)" }}>
            <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(184,150,90,0.5)", marginBottom: 4 }}>Guest Access</div>
            <div style={{ fontSize: 12, color: WARM_GRAY, fontWeight: 300, lineHeight: 1.7 }}>
              You can browse the resort and use the <button type="button" onClick={openKuriftuChat} style={{ color: GOLD, textDecoration: "none", background: "none", border: "none", cursor: "pointer", padding: 0, font: "inherit" }}>AI chat</button> (bottom-left) without an account.
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
