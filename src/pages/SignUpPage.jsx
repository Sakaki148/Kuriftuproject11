import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { signUp } from "../lib/authService"
import useStore from "../store/useStore"

const GOLD = "#B8965A"
const GOLD_LIGHT = "#D4AF6E"
const GOLD_PALE = "#F5EDD8"
const CHARCOAL = "#1A1714"
const WARM_WHITE = "#FAF8F4"
const SURFACE = "#FFFFFF"
const WARM_GRAY = "#7A7268"
const BORDER = "#E8E2D9"

const inputStyle = {
  width: "100%", padding: "14px 16px",
  border: `0.5px solid ${BORDER}`, background: SURFACE,
  fontFamily: "'Jost', sans-serif", fontSize: 14, color: CHARCOAL,
  outline: "none", letterSpacing: "0.01em", fontWeight: 300,
  transition: "border-color 0.2s, box-shadow 0.2s",
  borderRadius: 0, appearance: "none",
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

export default function SignUpPage() {
  const navigate = useNavigate()
  const setUser = useStore(s => s.setUser)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (password.length < 6) { setError("Password must be at least 6 characters"); return }
    if (password !== confirmPassword) { setError("Passwords do not match"); return }

    setLoading(true)
    try {
      const data = await signUp(email, password, name)
      setSuccess(true)
      if (data.user) {
        setUser(data.user)
        setTimeout(() => navigate("/dashboard"), 2000)
      }
    } catch (err) {
      setError(err.message || "Something went wrong")
    }
    setLoading(false)
  }

  const valid = name && email && password && confirmPassword

  if (success) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: WARM_WHITE, fontFamily: "'Jost', sans-serif" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@300;400;500&display=swap');`}</style>
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: "center", maxWidth: 400 }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }}
            style={{ width: 72, height: 72, border: `2px solid ${GOLD}`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke={GOLD} strokeWidth="1.8"><path d="M5 15l8 8 12-12" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </motion.div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32, fontWeight: 300, color: CHARCOAL, marginBottom: 8 }}>
            Account <span style={{ fontStyle: "italic", color: GOLD }}>Created</span>
          </h2>
          <p style={{ fontSize: 13, color: WARM_GRAY, fontWeight: 300, lineHeight: 1.8 }}>
            Welcome to Kuriftu, {name.split(" ")[0]}! Check your email to confirm your account. Redirecting you shortly...
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Jost', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@300;400;500&display=swap');*{box-sizing:border-box;margin:0;padding:0}::placeholder{color:#B4AEA6}`}</style>

      {/* LEFT — Charcoal brand panel */}
      <div style={{ flex: "0 0 440px", background: CHARCOAL, padding: "60px 52px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.03, pointerEvents: "none" }} xmlns="http://www.w3.org/2000/svg">
          <defs><pattern id="gp2" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke={GOLD} strokeWidth="0.5" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#gp2)" />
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

          <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 11, fontStyle: "italic", color: "rgba(184,150,90,0.4)", letterSpacing: "0.1em", marginBottom: 12 }}>Begin your journey</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 40, fontWeight: 300, color: "#fff", lineHeight: 1.1, marginBottom: 12 }}>
            Join the <span style={{ fontStyle: "italic", color: GOLD }}>Kuriftu</span><br />Experience
          </h2>
          <div style={{ width: 28, height: 1, background: GOLD, marginBottom: 28 }} />
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", fontWeight: 300, lineHeight: 1.85 }}>
            Create an account to book villas, schedule spa treatments, and enjoy personalized recommendations from our AI concierge.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} style={{ position: "relative", zIndex: 1 }}>
          {[
            { icon: "✦", text: "Book & manage reservations" },
            { icon: "◈", text: "Personalized AI recommendations" },
            { icon: "⊹", text: "Exclusive member offers" },
            { icon: "◎", text: "Spa & dining pre-booking" },
          ].map((h, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontSize: 14, color: GOLD }}>{h.icon}</span>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", fontWeight: 300 }}>{h.text}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* RIGHT — Sign Up form */}
      <div style={{ flex: 1, background: WARM_WHITE, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px" }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
          style={{ width: "100%", maxWidth: 420 }}>
          <div style={{ marginBottom: 36 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.28em", textTransform: "uppercase", color: GOLD, marginBottom: 8 }}>Create Account</div>
            <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 38, fontWeight: 300, color: CHARCOAL, lineHeight: 1.1, margin: 0 }}>
              Sign <span style={{ fontStyle: "italic", color: GOLD }}>Up</span>
            </h2>
            <div style={{ width: 32, height: 1, background: GOLD, marginTop: 16 }} />
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{ background: "#FFF0F0", borderLeft: `3px solid #D4453A`, padding: "10px 16px", marginBottom: 20, fontSize: 12, color: "#8B2920" }}>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <StyledInput label="Full Name" placeholder="Enter your full name" value={name} onChange={e => setName(e.target.value)} />
            <StyledInput label="Email Address" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <StyledInput label="Password" type="password" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} />
              <StyledInput label="Confirm Password" type="password" placeholder="Confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
            </div>

            <motion.button type="submit" disabled={!valid || loading}
              whileHover={valid && !loading ? { scale: 1.01 } : {}} whileTap={valid && !loading ? { scale: 0.98 } : {}}
              style={{
                width: "100%", padding: "16px", marginTop: 4,
                background: valid && !loading ? GOLD : BORDER, border: "none",
                cursor: valid && !loading ? "pointer" : "default",
                fontFamily: "'Jost', sans-serif", fontSize: 11, letterSpacing: "0.22em",
                textTransform: "uppercase", fontWeight: 500,
                color: valid && !loading ? CHARCOAL : WARM_GRAY,
                transition: "background 0.25s, color 0.25s",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              }}>
              {loading ? (
                <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} style={{ width: 14, height: 14, border: `2px solid ${WARM_GRAY}`, borderTopColor: "transparent", borderRadius: "50%" }} /> Creating account...</>
              ) : (
                <>Create Account <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 8h10M9 4l4 4-4 4" /></svg></>
              )}
            </motion.button>
          </form>

          <div style={{ marginTop: 28, textAlign: "center" }}>
            <span style={{ fontSize: 12, color: WARM_GRAY }}>Already have an account? </span>
            <Link to="/signin" style={{ fontSize: 12, color: GOLD, textDecoration: "none", fontWeight: 500, letterSpacing: "0.02em" }}>Sign In</Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
