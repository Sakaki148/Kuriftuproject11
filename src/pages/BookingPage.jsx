import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import useStore from "../store/useStore";
import { openKuriftuChat } from "../lib/openChat";

const GOLD = "#B8965A";
const GOLD_LIGHT = "#D4AF6E";
const GOLD_PALE = "#F5EDD8";
const CHARCOAL = "#1A1714";
const CHARCOAL_MID = "#2D2824";
const WARM_WHITE = "#FAF8F4";
const SURFACE = "#FFFFFF";
const WARM_GRAY = "#7A7268";
const BORDER = "#E8E2D9";
const SURFACE2 = "#F5F1EA";

const VILLAS = [
  {
    id: "V-101", type: "Deluxe", name: "Kuriftu Deluxe Suite", price: 8500, rating: 4.8,
    maxGuests: 2, tags: ["Garden View", "Fireplace", "Couples"],
    desc: "An intimate earth-toned villa with garden paths and city views. Perfect for couples seeking serenity.",
  },
  {
    id: "V-102", type: "Deluxe", name: "Kuriftu Heritage Suite", price: 8500, rating: 4.7,
    maxGuests: 2, tags: ["Cultural", "Fireplace", "Art Decor"],
    desc: "Blending traditional African heritage with modern luxury. Garden views from your private terrace.",
  },
  {
    id: "V-103", type: "Panorama", name: "Kuriftu Panorama Suite", price: 9000, rating: 4.9,
    maxGuests: 2, tags: ["Panoramic View", "Premium", "Romantic"],
    desc: "A sanctuary of calm with panoramic hills views, decorated with authentic African art.",
  },
  {
    id: "V-201", type: "Family", name: "Kuriftu Family Suite", price: 12000, rating: 4.8,
    maxGuests: 4, tags: ["Family", "Spacious", "Garden"],
    desc: "Expansive family villa with multiple living spaces, lush garden access, and family amenities.",
  },
  {
    id: "V-202", type: "Family", name: "Kuriftu Grand Family", price: 12500, rating: 4.9,
    maxGuests: 6, tags: ["Largest Villa", "Family", "Pool Access"],
    desc: "Our grandest family retreat, featuring direct pool access and premium entertainment.",
  },
];

const stepVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 48 : -48 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -48 : 48, transition: { duration: 0.28 } }),
};

const fieldVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4, ease: [0.16, 1, 0.3, 1] } }),
};

function Input({ label, children, col }) {
  return (
    <motion.div custom={col || 0} variants={fieldVariants} initial="hidden" animate="visible"
      style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase", color: WARM_GRAY, fontWeight: 400 }}>
        {label}
      </label>
      {children}
    </motion.div>
  );
}

const inputStyle = {
  width: "100%", padding: "13px 16px",
  border: `0.5px solid ${BORDER}`, background: SURFACE,
  fontFamily: "'Jost', sans-serif", fontSize: 14, color: CHARCOAL,
  outline: "none", letterSpacing: "0.01em", fontWeight: 300,
  transition: "border-color 0.2s, box-shadow 0.2s",
  borderRadius: 0, appearance: "none",
};

const focusStyle = { borderColor: GOLD, boxShadow: `0 0 0 3px rgba(184,150,90,0.08)` };

function StyledInput({ placeholder, type = "text", value, onChange }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={type} placeholder={placeholder} value={value} onChange={onChange}
      style={{ ...inputStyle, ...(focused ? focusStyle : {}) }}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    />
  );
}

// ── Custom Date Picker ──
function DatePicker({ value, onChange, minDate, placeholder }) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    if (value) return new Date(value + 'T00:00:00');
    if (minDate) return new Date(minDate + 'T00:00:00');
    return new Date();
  });
  const ref = useState(null);

  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date(); today.setHours(0,0,0,0);
  const minD = minDate ? new Date(minDate + 'T00:00:00') : today;

  const cells = [];
  // Previous month padding
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = firstDay - 1; i >= 0; i--) cells.push({ day: prevMonthDays - i, current: false, disabled: true });
  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, month, d);
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    cells.push({ day: d, current: true, disabled: dt < minD, date: dateStr, isToday: dt.toDateString() === today.toDateString(), selected: value === dateStr });
  }
  // Next month padding
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) cells.push({ day: i, current: false, disabled: true });

  const displayValue = value
    ? new Date(value + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (e.target.closest('.kuriftu-datepicker')) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div className="kuriftu-datepicker" style={{ position: 'relative' }}>
      <div onClick={() => setOpen(!open)}
        style={{ ...inputStyle, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...(open ? focusStyle : {}), color: displayValue ? CHARCOAL : '#B4AEA6' }}>
        <span>{displayValue || placeholder || 'Select date'}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={WARM_GRAY} strokeWidth="1.2">
          <rect x="2" y="3" width="12" height="11" rx="1" /><path d="M2 6h12M5 1v3M11 1v3" />
        </svg>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
              background: '#fff', border: `0.5px solid ${BORDER}`, boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
              padding: '16px', marginTop: 4, minWidth: 280,
            }}>
            {/* Month/Year header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <button onClick={prevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: WARM_GRAY, fontSize: 16 }}>‹</button>
              <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 16, fontWeight: 400, color: CHARCOAL }}>
                {MONTHS[month]} <span style={{ color: GOLD }}>{year}</span>
              </span>
              <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: WARM_GRAY, fontSize: 16 }}>›</button>
            </div>

            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0, marginBottom: 4 }}>
              {DAYS.map(d => (
                <div key={d} style={{ textAlign: 'center', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: WARM_GRAY, padding: '4px 0', fontWeight: 500 }}>{d}</div>
              ))}
            </div>

            {/* Calendar grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
              {cells.map((c, i) => (
                <motion.button key={i}
                  whileHover={!c.disabled && c.current ? { scale: 1.15 } : {}}
                  whileTap={!c.disabled && c.current ? { scale: 0.9 } : {}}
                  onClick={() => {
                    if (!c.disabled && c.current && c.date) {
                      onChange({ target: { value: c.date } });
                      setOpen(false);
                    }
                  }}
                  style={{
                    width: '100%', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: c.isToday ? `1px solid ${GOLD}` : 'none',
                    background: c.selected ? GOLD : 'transparent',
                    color: c.selected ? '#fff' : c.disabled ? '#D5D0C9' : !c.current ? '#D5D0C9' : c.isToday ? GOLD : CHARCOAL,
                    fontSize: 13, fontWeight: c.selected || c.isToday ? 500 : 300,
                    fontFamily: "'Jost', sans-serif",
                    cursor: c.disabled || !c.current ? 'default' : 'pointer',
                    borderRadius: '50%',
                    transition: 'background 0.15s, color 0.15s',
                  }}>
                  {c.day}
                </motion.button>
              ))}
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTop: `0.5px solid ${BORDER}` }}>
              <button onClick={() => { onChange({ target: { value: '' } }); setOpen(false); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: WARM_GRAY, fontFamily: "'Jost', sans-serif" }}>Clear</button>
              <button onClick={() => {
                const t = new Date();
                const dateStr = `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
                if (new Date(dateStr + 'T00:00:00') >= minD) { onChange({ target: { value: dateStr } }); setOpen(false); }
              }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: GOLD, fontWeight: 500, fontFamily: "'Jost', sans-serif" }}>Today</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StyledSelect({ value, onChange, children }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <select value={value} onChange={onChange}
        style={{ ...inputStyle, paddingRight: 36, cursor: "pointer", ...(focused ? focusStyle : {}) }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
        {children}
      </select>
      <svg style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
        width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={WARM_GRAY} strokeWidth="1.5">
        <path d="M2 4l4 4 4-4" />
      </svg>
    </div>
  );
}

function StyledTextarea({ placeholder, value, onChange }) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea placeholder={placeholder} value={value} onChange={onChange} rows={4}
      style={{ ...inputStyle, resize: "none", lineHeight: 1.7, ...(focused ? focusStyle : {}) }}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    />
  );
}

// ── STEP 1 ──
function GuestDetails({ data, setData, onNext, user }) {
  const nights = data.checkIn && data.checkOut
    ? Math.max(0, Math.round((new Date(data.checkOut) - new Date(data.checkIn)) / 86400000))
    : 0;
  const isLoggedIn = !!user?.email;
  const profileName =
    (data.name && data.name.trim()) ||
    user?.user_metadata?.full_name?.trim() ||
    (user?.email ? user.email.split("@")[0] : "");
  const canContinue =
    !!profileName &&
    (isLoggedIn || !!data.email?.trim()) &&
    !!data.checkIn &&
    !!data.checkOut;

  return (
    <div>
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.28em", textTransform: "uppercase", color: GOLD, marginBottom: 8 }}>Step 01</div>
        <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 38, fontWeight: 300, color: CHARCOAL, lineHeight: 1.1, margin: 0 }}>
          Guest <span style={{ fontStyle: "italic", color: GOLD }}>Details</span>
        </h2>
        <div style={{ width: 32, height: 1, background: GOLD, marginTop: 16 }} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {isLoggedIn ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: "14px 18px",
              background: GOLD_PALE,
              borderLeft: `3px solid ${GOLD}`,
            }}
          >
            <div style={{ fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase", color: WARM_GRAY, marginBottom: 6 }}>Guest name</div>
            <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 20, fontWeight: 400, color: CHARCOAL }}>{profileName}</div>
            <div style={{ fontSize: 11, color: WARM_GRAY, marginTop: 6, fontWeight: 300 }}>Taken from your signed-in account</div>
          </motion.div>
        ) : (
          <Input label="Full Name" col={0}>
            <StyledInput placeholder="Enter your full name" value={data.name} onChange={e => setData({ ...data, name: e.target.value })} />
          </Input>
        )}

        <div style={{ display: "grid", gridTemplateColumns: isLoggedIn ? "1fr" : "1fr 1fr", gap: 14, className: "booking-form-row" }}>
          {!isLoggedIn && (
            <Input label="Email" col={1}>
              <StyledInput type="email" placeholder="your@email.com" value={data.email} onChange={e => setData({ ...data, email: e.target.value })} />
            </Input>
          )}
          {isLoggedIn && <input type="hidden" value={data.email} />}
          <Input label="Phone" col={isLoggedIn ? 1 : 2}>
            <StyledInput placeholder="+251…" value={data.phone} onChange={e => setData({ ...data, phone: e.target.value })} />
          </Input>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Input label="Check-in Date" col={3}>
            <DatePicker value={data.checkIn} onChange={e => setData({ ...data, checkIn: e.target.value })} placeholder="Select check-in" />
          </Input>
          <Input label="Check-out Date" col={4}>
            <DatePicker value={data.checkOut} onChange={e => setData({ ...data, checkOut: e.target.value })} minDate={data.checkIn} placeholder="Select check-out" />
          </Input>
        </div>

        {nights > 0 && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            style={{ background: GOLD_PALE, borderLeft: `3px solid ${GOLD}`, padding: "10px 16px", display: "flex", gap: 8, alignItems: "center" }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={GOLD} strokeWidth="1.5"><circle cx="7" cy="7" r="5.5" /><path d="M7 4v3l2 2" /></svg>
            <span style={{ fontSize: 12, color: CHARCOAL_MID, fontWeight: 400 }}>
              <strong style={{ color: CHARCOAL }}>{nights} night{nights > 1 ? "s" : ""}</strong> — {new Date(data.checkIn).toLocaleDateString("en-GB", { day: "numeric", month: "long" })} to {new Date(data.checkOut).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </span>
          </motion.div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Input label="Number of Guests" col={5}>
            <StyledSelect value={data.guests} onChange={e => setData({ ...data, guests: e.target.value })}>
              <option>1 Guest</option><option>2 Guests</option><option>3 Guests</option>
              <option>4 Guests</option><option>5 Guests</option><option>6 Guests</option>
            </StyledSelect>
          </Input>
          <Input label="Occasion" col={6}>
            <StyledSelect value={data.occasion} onChange={e => setData({ ...data, occasion: e.target.value })}>
              <option>Vacation</option><option>Honeymoon</option><option>Anniversary</option>
              <option>Business</option><option>Family Trip</option><option>Birthday</option><option>Other</option>
            </StyledSelect>
          </Input>
        </div>

        <Input label="Special Preferences (Optional)" col={7}>
          <StyledTextarea placeholder="E.g., quiet room, garden view, near the spa, celebrating birthday…"
            value={data.preferences} onChange={e => setData({ ...data, preferences: e.target.value })} />
        </Input>

        <motion.button
          whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
          onClick={onNext} disabled={!canContinue}
          style={{
            width: "100%", padding: "16px", marginTop: 4,
            background: canContinue ? GOLD : BORDER,
            border: "none", cursor: canContinue ? "pointer" : "default",
            fontFamily: "'Jost', sans-serif", fontSize: 11, letterSpacing: "0.22em",
            textTransform: "uppercase", fontWeight: 500,
            color: canContinue ? CHARCOAL : WARM_GRAY,
            transition: "background 0.25s, color 0.25s", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          }}
        >
          Continue to Room Selection
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
        </motion.button>
      </div>
    </div>
  );
}

// ── STEP 2 ──
function RoomSelection({ data, guestData, setData, onNext, onBack }) {
  const guests = parseInt(guestData.guests || "2");
  const nights = Math.max(1, Math.round((new Date(guestData.checkOut) - new Date(guestData.checkIn)) / 86400000));
  const eligible = VILLAS.filter(v => v.maxGuests >= guests);

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.28em", textTransform: "uppercase", color: GOLD, marginBottom: 8 }}>Step 02</div>
        <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 38, fontWeight: 300, color: CHARCOAL, lineHeight: 1.1, margin: 0 }}>
          Select Your <span style={{ fontStyle: "italic", color: GOLD }}>Villa</span>
        </h2>
        <div style={{ width: 32, height: 1, background: GOLD, marginTop: 16, marginBottom: 8 }} />
        <div style={{ fontSize: 12, color: WARM_GRAY, fontWeight: 300 }}>
          AI-matched villas for {guestData.guests} · {nights} night{nights > 1 ? "s" : ""} · {guestData.occasion}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {eligible.map((villa, i) => {
          const selected = data.villaId === villa.id;
          return (
            <motion.div key={villa.id}
              custom={i} variants={fieldVariants} initial="hidden" animate="visible"
              whileHover={{ y: -2 }}
              onClick={() => setData({ ...data, villaId: villa.id, villaName: villa.name, villaPrice: villa.price })}
              style={{
                border: selected ? `1.5px solid ${GOLD}` : `0.5px solid ${BORDER}`,
                background: selected ? "#FFFBF5" : SURFACE,
                padding: "18px 20px", cursor: "pointer",
                transition: "border-color 0.2s, background 0.2s",
                position: "relative", overflow: "hidden",
              }}
            >
              {selected && (
                <motion.div initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 0.3 }}
                  style={{ position: "absolute", top: 0, left: 0, height: 2, background: GOLD }} />
              )}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: WARM_GRAY }}>{villa.id}</span>
                    <span style={{ fontSize: 9, padding: "2px 8px", background: selected ? GOLD_PALE : SURFACE2, color: GOLD, letterSpacing: "0.1em", textTransform: "uppercase" }}>{villa.type}</span>
                    <span style={{ fontSize: 11, color: GOLD }}>★ {villa.rating}</span>
                  </div>
                  <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 20, fontWeight: 400, color: CHARCOAL, marginBottom: 6 }}>{villa.name}</div>
                  <div style={{ fontSize: 12, color: WARM_GRAY, fontWeight: 300, lineHeight: 1.6, marginBottom: 10 }}>{villa.desc}</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {villa.tags.map(t => (
                      <span key={t} style={{ fontSize: 10, padding: "3px 9px", background: SURFACE2, color: WARM_GRAY, border: `0.5px solid ${BORDER}` }}>{t}</span>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 20 }}>
                  <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, fontWeight: 300, color: CHARCOAL }}>ETB {villa.price.toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: WARM_GRAY, marginBottom: 8 }}>/ night</div>
                  <div style={{ fontSize: 12, color: GOLD, fontWeight: 500 }}>ETB {(villa.price * nights).toLocaleString()}</div>
                  <div style={{ fontSize: 10, color: WARM_GRAY }}>total · {nights}n</div>
                  {selected && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 20 }}
                      style={{ width: 24, height: 24, borderRadius: "50%", background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", marginLeft: "auto", marginTop: 10 }}>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={CHARCOAL} strokeWidth="2"><path d="M2 6l3 3 5-5" /></svg>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
        <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={onBack}
          style={{ padding: "15px 28px", background: "transparent", border: `0.5px solid ${BORDER}`, cursor: "pointer", fontFamily: "'Jost', sans-serif", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: WARM_GRAY, transition: "border-color 0.2s, color 0.2s", display: "flex", alignItems: "center", gap: 8 }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = CHARCOAL; e.currentTarget.style.color = CHARCOAL; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.color = WARM_GRAY; }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 7H3M6 4L3 7l3 3" /></svg>
          Back
        </motion.button>
        <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={onNext}
          disabled={!data.villaId}
          style={{ flex: 1, padding: "15px", background: data.villaId ? GOLD : BORDER, border: "none", cursor: data.villaId ? "pointer" : "default", fontFamily: "'Jost', sans-serif", fontSize: 11, letterSpacing: "0.22em", textTransform: "uppercase", fontWeight: 500, color: data.villaId ? CHARCOAL : WARM_GRAY, transition: "background 0.25s, color 0.25s", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          Review & Confirm
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
        </motion.button>
      </div>
    </div>
  );
}

// ── STEP 3 ──
function Confirmation({ guestData, roomData, user, onBack, onConfirm, confirmed, isSaving }) {
  const nights = Math.max(1, Math.round((new Date(guestData.checkOut) - new Date(guestData.checkIn)) / 86400000));
  const total = roomData.villaPrice * nights;
  const tax = Math.round(total * 0.15);
  const resolvedName =
    guestData.name?.trim() ||
    user?.user_metadata?.full_name?.trim() ||
    user?.email?.split("@")[0] ||
    "—";

  if (confirmed) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{ textAlign: "center", padding: "40px 0" }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.15 }}
          style={{ width: 72, height: 72, border: `2px solid ${GOLD}`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 28px" }}>
          <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke={GOLD} strokeWidth="1.8"><path d="M5 15l8 8 12-12" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 36, fontWeight: 300, color: CHARCOAL, marginBottom: 8 }}>
            Booking <span style={{ fontStyle: "italic", color: GOLD }}>Confirmed</span>
          </div>
          <div style={{ fontSize: 13, color: WARM_GRAY, fontWeight: 300, lineHeight: 1.8, maxWidth: 380, margin: "0 auto 28px" }}>
            Welcome, {resolvedName.split(/\s+/)[0]}. Your reservation at Kuriftu African Village has been received. A confirmation will be sent to {guestData.email}.
          </div>
          <div style={{ background: SURFACE, border: `0.5px solid ${BORDER}`, borderLeft: `3px solid ${GOLD}`, padding: "18px 24px", maxWidth: 380, margin: "0 auto 28px", textAlign: "left" }}>
            <div style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: GOLD, marginBottom: 10 }}>Booking Reference</div>
            <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, color: CHARCOAL, marginBottom: 4 }}>{roomData.villaName}</div>
            <div style={{ fontSize: 12, color: WARM_GRAY }}>
              {new Date(guestData.checkIn).toLocaleDateString("en-GB", { day: "numeric", month: "long" })} – {new Date(guestData.checkOut).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · {guestData.guests}
            </div>
            <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 18, color: GOLD, marginTop: 10 }}>ETB {(total + tax).toLocaleString()} <span style={{ fontSize: 12, color: WARM_GRAY, fontFamily: "'Jost', sans-serif", fontWeight: 300 }}>total incl. tax</span></div>
          </div>
          <div style={{ fontSize: 11, color: WARM_GRAY, letterSpacing: "0.05em" }}>
            Our concierge will reach you at <strong style={{ color: CHARCOAL }}>{guestData.phone || "your number"}</strong> within 2 hours.
          </div>
        </motion.div>
      </motion.div>
    );
  }

  const row = (label, val, gold) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `0.5px solid ${BORDER}` }}>
      <span style={{ fontSize: 12, color: WARM_GRAY }}>{label}</span>
      <span style={{ fontSize: gold ? 16 : 13, color: gold ? GOLD : CHARCOAL, fontFamily: gold ? "'Cormorant Garamond', Georgia, serif" : "'Jost', sans-serif", fontWeight: gold ? 300 : 400 }}>{val}</span>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.28em", textTransform: "uppercase", color: GOLD, marginBottom: 8 }}>Step 03</div>
        <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 38, fontWeight: 300, color: CHARCOAL, lineHeight: 1.1, margin: 0 }}>
          Review & <span style={{ fontStyle: "italic", color: GOLD }}>Confirm</span>
        </h2>
        <div style={{ width: 32, height: 1, background: GOLD, marginTop: 16 }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <motion.div custom={0} variants={fieldVariants} initial="hidden" animate="visible"
          style={{ background: SURFACE, border: `0.5px solid ${BORDER}`, padding: "20px" }}>
          <div style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: GOLD, marginBottom: 14 }}>Guest Details</div>
          {row("Name", resolvedName)}
          {row("Email", guestData.email)}
          {row("Phone", guestData.phone || "—")}
          {row("Guests", guestData.guests)}
          {row("Occasion", guestData.occasion)}
        </motion.div>
        <motion.div custom={1} variants={fieldVariants} initial="hidden" animate="visible"
          style={{ background: SURFACE, border: `0.5px solid ${BORDER}`, padding: "20px" }}>
          <div style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: GOLD, marginBottom: 14 }}>Stay Details</div>
          {row("Villa", roomData.villaName)}
          {row("Check-in", new Date(guestData.checkIn).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }))}
          {row("Check-out", new Date(guestData.checkOut).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }))}
          {row("Duration", `${nights} night${nights > 1 ? "s" : ""}`)}
          {row("Rate", `ETB ${roomData.villaPrice.toLocaleString()} / night`)}
        </motion.div>
      </div>

      <motion.div custom={2} variants={fieldVariants} initial="hidden" animate="visible"
        style={{ background: CHARCOAL, padding: "20px 24px", marginBottom: 20 }}>
        <div style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(184,150,90,0.6)", marginBottom: 14 }}>Price Breakdown</div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "0.5px solid rgba(255,255,255,0.06)" }}>
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.55)" }}>ETB {roomData.villaPrice.toLocaleString()} × {nights} nights</span>
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.8)" }}>ETB {total.toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "0.5px solid rgba(255,255,255,0.06)" }}>
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.55)" }}>Service & Tax (15%)</span>
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.8)" }}>ETB {tax.toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0 0" }}>
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", letterSpacing: "0.05em", textTransform: "uppercase" }}>Total</span>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 26, fontWeight: 300, color: GOLD, lineHeight: 1 }}>ETB {(total + tax).toLocaleString()}</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>All inclusive</div>
          </div>
        </div>
      </motion.div>

      {guestData.preferences && (
        <motion.div custom={3} variants={fieldVariants} initial="hidden" animate="visible"
          style={{ background: GOLD_PALE, borderLeft: `3px solid ${GOLD}`, padding: "12px 16px", marginBottom: 20 }}>
          <div style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: GOLD, marginBottom: 4 }}>Special Preferences</div>
          <div style={{ fontSize: 13, color: CHARCOAL_MID, fontWeight: 300, fontStyle: "italic" }}>{guestData.preferences}</div>
        </motion.div>
      )}

      <div style={{ display: "flex", gap: 12 }}>
        <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={onBack}
          style={{ padding: "15px 28px", background: "transparent", border: `0.5px solid ${BORDER}`, cursor: "pointer", fontFamily: "'Jost', sans-serif", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: WARM_GRAY, display: "flex", alignItems: "center", gap: 8, transition: "border-color 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = CHARCOAL; e.currentTarget.style.color = CHARCOAL; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.color = WARM_GRAY; }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 7H3M6 4L3 7l3 3" /></svg>
          Back
        </motion.button>
        <motion.button whileHover={!isSaving ? { scale: 1.01, background: GOLD_LIGHT } : {}} whileTap={!isSaving ? { scale: 0.97 } : {}} onClick={!isSaving ? onConfirm : undefined}
          disabled={isSaving}
          style={{ flex: 1, padding: "15px", background: isSaving ? BORDER : GOLD, border: "none", cursor: isSaving ? "wait" : "pointer", fontFamily: "'Jost', sans-serif", fontSize: 11, letterSpacing: "0.22em", textTransform: "uppercase", fontWeight: 500, color: isSaving ? WARM_GRAY : CHARCOAL, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transition: "background 0.3s" }}>
          {isSaving ? (
            <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} style={{ width: 14, height: 14, border: `2px solid ${WARM_GRAY}`, borderTopColor: "transparent", borderRadius: "50%" }} /> Saving to Database...</>
          ) : (
            <><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M13 5l-6 6-3-3" /></svg> Confirm Reservation</>
          )}
        </motion.button>
      </div>
    </div>
  );
}

// ── MAIN ──
export default function BookingPage() {
  const user = useStore((s) => s.user);
  const addBooking = useStore((s) => s.addBooking);
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [confirmed, setConfirmed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [guestData, setGuestData] = useState({ name: "", email: "", phone: "", checkIn: "", checkOut: "", guests: "2 Guests", occasion: "Vacation", preferences: "" });
  const [roomData, setRoomData] = useState({ villaId: "", villaName: "", villaPrice: 0 });

  // Auto-fill for logged-in user (name from profile — no manual name field when signed in)
  useEffect(() => {
    if (user?.email) {
      const fromProfile = user.user_metadata?.full_name?.trim()
      const fallbackName = user.email.split('@')[0]
      setGuestData(prev => ({
        ...prev,
        name: fromProfile || prev.name || fallbackName,
        email: user.email || prev.email,
        phone: user.user_metadata?.phone || prev.phone,
      }));
    }
  }, [user]);

  const go = (n) => { setDir(n > step ? 1 : -1); setStep(n); };

  const handleConfirm = async () => {
    setIsSaving(true);
    const nights = Math.max(1, Math.round((new Date(guestData.checkOut) - new Date(guestData.checkIn)) / 86400000));
    const total = roomData.villaPrice * nights;
    const tax = Math.round(total * 0.15);
    try {
      const resolvedGuestName =
        guestData.name?.trim() ||
        user?.user_metadata?.full_name?.trim() ||
        user?.email?.split('@')[0] ||
        'Guest'
      await addBooking({
        guestName: resolvedGuestName,
        guestEmail: guestData.email,
        guestPhone: guestData.phone,
        room: roomData.villaId,
        roomName: roomData.villaName,
        checkIn: guestData.checkIn,
        checkOut: guestData.checkOut,
        guests: parseInt(guestData.guests) || 2,
        totalAmount: total + tax,
        occasion: guestData.occasion,
        preferences: guestData.preferences,
        userId: user?.id || null,
      });
      setConfirmed(true);
    } catch (err) {
      console.error('Booking save error:', err);
      setConfirmed(true); // Still show confirmation UI
    }
    setIsSaving(false);
  };

  const steps = [
    { n: 1, label: "Guest Details" },
    { n: 2, label: "Room Selection" },
    { n: 3, label: "Confirmation" },
  ];

  return (
    <div className="booking-page-wrap" style={{ minHeight: "100vh", background: WARM_WHITE, fontFamily: "'Jost', sans-serif", display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@300;400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        select option{font-family:'Jost',sans-serif}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-thumb{background:${BORDER}}
        ::placeholder{color:#B4AEA6}
        input[type="date"]{
          position:relative;
          min-height:46px;
          font-family:'Jost',sans-serif;
          color:${CHARCOAL};
        }
        input[type="date"]::-webkit-calendar-picker-indicator{
          cursor:pointer;
          opacity:0;
          position:absolute;
          right:0;top:0;
          width:100%;height:100%;
        }
        input[type="date"]::after{
          content:'';
          position:absolute;
          right:14px;top:50%;
          transform:translateY(-50%);
          width:18px;height:18px;
          pointer-events:none;
          background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%23B8965A' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='18' rx='2' ry='2'/%3E%3Cline x1='16' y1='2' x2='16' y2='6'/%3E%3Cline x1='8' y1='2' x2='8' y2='6'/%3E%3Cline x1='3' y1='10' x2='21' y2='10'/%3E%3C/svg%3E");
          background-repeat:no-repeat;
          background-size:contain;
        }
        input[type="date"]:hover{border-color:${GOLD} !important}
        input[type="date"]:focus{border-color:${GOLD} !important;box-shadow:0 0 0 3px rgba(184,150,90,0.08)}
        
        @media (max-width: 900px) {
          .booking-body { flex-direction: column !important; }
          .booking-left { flex: none !important; width: 100% !important; border-right: none !important; border-bottom: 1px solid ${BORDER} !important; padding: 24px 16px !important; }
          .booking-right { flex: none !important; width: 100% !important; padding: 24px 16px !important; }
          .booking-header { padding: 12px 16px !important; flex-wrap: wrap; height: auto !important; min-height: 60px; gap: 8px !important; }
          .booking-step-label { display: none !important; }
          .booking-grid-2 { grid-template-columns: 1fr !important; }
          .booking-date-grid { grid-template-columns: 1fr !important; }
          .booking-form-row { flex-direction: column !important; gap: 12px !important; }
          .booking-form-row-2 { grid-template-columns: 1fr !important; }
          .booking-confirm-grid { grid-template-columns: 1fr !important; }
          .booking-info-grid { grid-template-columns: 1fr !important; }
          .booking-room-card { padding: 14px !important; }
          .booking-room-name { font-size: 16px !important; }
          .booking-total-section { padding: 16px !important; }
          .booking-button-full { width: 100% !important; }
          .booking-title { font-size: 28px !important; }
          .booking-subtitle { font-size: 12px !important; }
          .booking-highlights { flex-direction: column !important; gap: 10px !important; }
          .booking-highlight-item { flex-direction: column !important; gap: 8px !important; padding: 12px !important; }
        }
        
        @media (max-width: 640px) {
          .booking-left { padding: 16px 12px !important; }
          .booking-right { padding: 16px 12px !important; }
          .booking-header { padding: 8px 12px !important; }
          .booking-input { font-size: 14px !important; padding: 12px !important; }
          .booking-select { font-size: 14px !important; padding: 12px !important; }
          .booking-button { min-height: 48px; padding: 14px 16px !important; font-size: 10px !important; }
          .booking-step { gap: 6px !important; }
          .booking-step-circle { width: 22px !important; height: 22px !important; font-size: 9px !important; }
          .booking-step-line { width: 16px !important; }
        }
      `}</style>

      {/* HEADER */}
      <motion.header className="booking-header" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        style={{ background: CHARCOAL, padding: "0 40px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, borderBottom: "0.5px solid rgba(184,150,90,0.2)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Link to="/dashboard" style={{ display: "flex", alignItems: "center", gap: 6, color: "rgba(255,255,255,0.45)", fontSize: 12, textDecoration: "none", transition: "color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color = "rgba(255,255,255,0.8)"}
            onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.45)"}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 12L6 8l4-4" /></svg>
            Back to Site
          </Link>
          <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.1)" }} />
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 17, fontWeight: 400, color: "#fff", letterSpacing: "0.02em" }}>Book Your Stay</div>
            <div style={{ fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(184,150,90,0.6)" }}>AI-Powered Room Matching</div>
          </div>
        </div>

        {/* Step Progress */}
        <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
          {steps.map((s, i) => (
            <div key={s.n} style={{ display: "flex", alignItems: "center" }}>
              <motion.div
                animate={{ background: step >= s.n ? GOLD : "transparent", borderColor: step >= s.n ? GOLD : "rgba(255,255,255,0.2)", color: step >= s.n ? CHARCOAL : "rgba(255,255,255,0.3)" }}
                transition={{ duration: 0.3 }}
                style={{ width: 28, height: 28, borderRadius: "50%", border: "1.5px solid", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 500, flexShrink: 0 }}>
                {step > s.n ? <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 6l3 3 5-5" /></svg> : s.n}
              </motion.div>
              <div style={{ fontSize: 10, letterSpacing: "0.1em", color: step >= s.n ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.25)", marginLeft: 7, marginRight: i < 2 ? 16 : 0 }}>
                {s.label}
              </div>
              {i < 2 && (
                <div style={{ display: "flex", alignItems: "center", margin: "0 10px" }}>
                  <motion.div animate={{ background: step > s.n ? GOLD : "rgba(255,255,255,0.12)" }} transition={{ duration: 0.4 }}
                    style={{ width: 32, height: 1 }} />
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.header>

      {/* BODY */}
      <div className="booking-body" style={{ flex: 1, display: "flex" }}>
        {/* LEFT PANEL — form */}
        <div className="booking-left booking-left-panel" style={{ flex: "0 0 580px", padding: "48px 52px", overflowY: "auto", borderRight: `0.5px solid ${BORDER}` }}>
          <AnimatePresence mode="wait" custom={dir}>
            {step === 1 && (
              <motion.div key="step1" custom={dir} variants={stepVariants} initial="enter" animate="center" exit="exit">
                <GuestDetails data={guestData} setData={setGuestData} onNext={() => go(2)} user={user} />
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="step2" custom={dir} variants={stepVariants} initial="enter" animate="center" exit="exit">
                <RoomSelection data={roomData} guestData={guestData} setData={setRoomData} onNext={() => go(3)} onBack={() => go(1)} />
              </motion.div>
            )}
            {step === 3 && (
              <motion.div key="step3" custom={dir} variants={stepVariants} initial="enter" animate="center" exit="exit">
                <Confirmation guestData={guestData} roomData={roomData} user={user} onBack={() => go(2)} onConfirm={handleConfirm} confirmed={confirmed} isSaving={isSaving} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT PANEL — info */}
        <div className="booking-right booking-right-panel" style={{ flex: 1, background: CHARCOAL, padding: "48px 52px", overflowY: "auto", position: "relative" }}>
          {/* bg pattern */}
          <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.03, pointerEvents: "none" }} xmlns="http://www.w3.org/2000/svg">
            <defs><pattern id="g2" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke={GOLD} strokeWidth="0.5" /></pattern></defs>
            <rect width="100%" height="100%" fill="url(#g2)" />
          </svg>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: "relative", zIndex: 1 }}>
            <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 11, fontStyle: "italic", color: "rgba(184,150,90,0.5)", letterSpacing: "0.1em", marginBottom: 8 }}>
              Kuriftu African Village
            </div>
            <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32, fontWeight: 300, color: "#fff", lineHeight: 1.15, marginBottom: 8 }}>
              Where Africa<br /><span style={{ fontStyle: "italic", color: GOLD }}>Meets Luxury</span>
            </h3>
            <div style={{ width: 28, height: 1, background: GOLD, marginBottom: 28 }} />
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", fontWeight: 300, lineHeight: 1.85, marginBottom: 36 }}>
              54 handcrafted villas in the serene Gefersa hills, just outside Addis Ababa. Our AI matches you with the perfect villa based on your preferences, occasion, and group size.
            </p>

            {/* Highlights */}
            {[
              { icon: "✦", title: "AI Room Matching", desc: "Intelligent allocation based on your preferences and occasion" },
              { icon: "◈", title: "Luxury Spa", desc: "Full-service wellness with traditional Ethiopian treatments" },
              { icon: "⊹", title: "Fine Dining", desc: "Award-winning Ethiopian and international cuisine" },
              { icon: "◎", title: "Cultural Experiences", desc: "Coffee ceremonies, art workshops, moonlit garden walks" },
            ].map((h, i) => (
              <motion.div key={h.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                style={{ display: "flex", gap: 14, marginBottom: 20, padding: "16px", border: "0.5px solid rgba(184,150,90,0.12)", background: "rgba(184,150,90,0.03)" }}>
                <div style={{ fontSize: 18, color: GOLD, flexShrink: 0, width: 20 }}>{h.icon}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.8)", letterSpacing: "0.04em", marginBottom: 4 }}>{h.title}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", fontWeight: 300, lineHeight: 1.6 }}>{h.desc}</div>
                </div>
              </motion.div>
            ))}

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
              style={{ marginTop: 32, padding: "16px 20px", borderLeft: "3px solid rgba(184,150,90,0.3)", background: "rgba(184,150,90,0.05)" }}>
              <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(184,150,90,0.5)", marginBottom: 6 }}>Need Help?</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", fontWeight: 300, lineHeight: 1.7 }}>
                Call us at <span style={{ color: GOLD }}>+251 116 672 727</span> or use our<br />
                <button type="button" onClick={openKuriftuChat} style={{ color: GOLD, textDecoration: "none", background: "none", border: "none", cursor: "pointer", padding: 0, font: "inherit" }}>AI Concierge</button> for instant answers.
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
