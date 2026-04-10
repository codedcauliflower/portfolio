"use client"

import { useState, useEffect, useRef } from "react"

const LINKS = [
  { label: "HOME",     href: "#hero"     },
  { label: "WORK",     href: "#projects" },
  { label: "ABOUT",    href: "#about"    },
  { label: "SERVICES", href: "#services" },
  { label: "CONTACT",  href: "#contact"  },
]

const SCRAMBLE = "!@#$%^&*()"

function runScramble(
  textRef: React.RefObject<HTMLSpanElement | null>,
  timer: React.RefObject<ReturnType<typeof setInterval> | undefined>,
  label: string
) {
  const chars = label.split("")
  let t = 0
  clearInterval(timer.current)
  timer.current = setInterval(() => {
    if (!textRef.current) return
    textRef.current.textContent = chars
      .map((ch, i) => {
        if (ch === " ") return " "
        if (i < Math.floor(t)) return ch
        return SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)]
      })
      .join("")
    t += 0.3
    if (t >= chars.length) {
      clearInterval(timer.current)
      if (textRef.current) textRef.current.textContent = label
    }
  }, 32)
}

// ─── Vertical nav item (hero mode) ───────────────────────────────────────────
function InlineItem({
  label,
  href,
  active,
}: {
  label: string
  href: string
  active: boolean
}) {
  const textRef = useRef<HTMLSpanElement>(null)
  const rowRef  = useRef<HTMLSpanElement>(null)
  const timer   = useRef<ReturnType<typeof setInterval>>()

  function onEnter() {
    if (rowRef.current) {
      rowRef.current.style.transition = "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)"
      rowRef.current.style.transform  = "translateX(8px)"
    }
    runScramble(textRef, timer, label)
  }

  function onLeave() {
    if (rowRef.current) {
      rowRef.current.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)"
      rowRef.current.style.transform  = "translateX(0)"
    }
    clearInterval(timer.current)
    if (textRef.current) textRef.current.textContent = label
  }

  return (
    <li style={{ listStyle: "none" }}>
      <a
        href={href}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        style={{ textDecoration: "none", display: "block" }}
      >
        <span
          ref={rowRef}
          style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "0.5rem" }}
        >
          <span
            ref={textRef}
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.62rem",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: active ? "#ffffff" : "rgba(255,255,255,0.45)",
            }}
          >
            {label}
          </span>
          {/* Active square — right of text */}
          <span style={{
            width: "7px",
            height: "7px",
            flexShrink: 0,
            display: "block",
            background: active ? "#7965C1" : "transparent",
          }} />
        </span>
      </a>
    </li>
  )
}

// ─── Overlay item (burger mode) ───────────────────────────────────────────────
function OverlayItem({
  label,
  href,
  active,
  closeMenu,
}: {
  label: string
  href: string
  active: boolean
  closeMenu: () => void
}) {
  const textRef = useRef<HTMLSpanElement>(null)
  const rowRef  = useRef<HTMLSpanElement>(null)
  const timer   = useRef<ReturnType<typeof setInterval>>()

  function onEnter() {
    if (rowRef.current) {
      rowRef.current.style.transition = "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)"
      rowRef.current.style.transform  = "translateX(32px)"
    }
    runScramble(textRef, timer, label)
  }

  function onLeave() {
    if (rowRef.current) {
      rowRef.current.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)"
      rowRef.current.style.transform  = "translateX(0)"
    }
    clearInterval(timer.current)
    if (textRef.current) textRef.current.textContent = label
  }

  return (
    <li style={{ listStyle: "none" }}>
      <a
        href={href}
        onClick={closeMenu}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        style={{ display: "block", textDecoration: "none", padding: "0.1rem 0" }}
      >
        <span ref={rowRef} style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
          <span style={{
            width: "9px", height: "9px", flexShrink: 0, display: "block",
            background: active ? "#7965C1" : "transparent",
          }} />
          <span
            ref={textRef}
            style={{
              display: "block",
              fontFamily: "var(--font-bebas-neue), sans-serif",
              fontSize: "clamp(2.8rem, 6vw, 6rem)",
              lineHeight: 1,
              letterSpacing: "0.04em",
              color: active ? "#7965C1" : "rgba(255,255,255,0.85)",
            }}
          >
            {label}
          </span>
        </span>
      </a>
    </li>
  )
}

// ─── Nav ─────────────────────────────────────────────────────────────────────
export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen]         = useState(false)

  useEffect(() => {
    const onScroll = () =>
      setScrolled(window.scrollY > window.innerHeight * 0.85)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <>
      {/* ── Logo — always top-left ────────────────────────────────────────── */}
      <a
        href="#hero"
        onClick={() => setOpen(false)}
        style={{
          position: "fixed",
          top: "1.6rem",
          left: "1.5rem",
          zIndex: 200,
          fontFamily: "var(--font-bebas-neue)",
          fontSize: "1.25rem",
          letterSpacing: "0.1em",
          color: "#ffffff",
          textDecoration: "none",
        }}
      >
        ADRIAN LINDEQUE
      </a>

      {/* ── Vertical inline nav — hero only, top-right ───────────────────── */}
      <ul
        style={{
          position: "fixed",
          top: "1.4rem",
          right: "1.5rem",
          zIndex: 200,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "0.3rem",
          listStyle: "none",
          margin: 0,
          padding: 0,
          opacity: scrolled ? 0 : 1,
          pointerEvents: scrolled ? "none" : "all",
          transition: "opacity 0.3s ease",
        }}
      >
        {LINKS.map((link) => (
          <InlineItem
            key={link.href}
            label={link.label}
            href={link.href}
            active={link.label === "HOME"}
          />
        ))}
      </ul>

      {/* ── Burger button — scrolled only, top-right ─────────────────────── */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close menu" : "Open menu"}
        style={{
          position: "fixed",
          top: "1.6rem",
          right: "1.5rem",
          zIndex: 200,
          background: "none",
          border: "none",
          padding: 0,
          display: "flex",
          alignItems: "center",
          gap: "0.8rem",
          color: "#ffffff",
          fontFamily: "var(--font-space-mono)",
          fontSize: "0.6rem",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          opacity: scrolled ? 1 : 0,
          pointerEvents: scrolled ? "all" : "none",
          transition: "opacity 0.3s ease",
          whiteSpace: "nowrap",
        }}
      >
        <span aria-hidden="true" style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <span style={{
            display: "block", width: "22px", height: "1px", background: "#ffffff",
            transition: "transform 0.3s ease",
            transform: open ? "translateY(3px) rotate(45deg)" : "none",
            transformOrigin: "center",
          }} />
          <span style={{
            display: "block", width: "22px", height: "1px", background: "#ffffff",
            transition: "transform 0.3s ease",
            transform: open ? "translateY(-3px) rotate(-45deg)" : "none",
            transformOrigin: "center",
          }} />
        </span>
        {open ? "CLOSE" : "MENU"}
      </button>

      {/* ── Full-screen overlay ───────────────────────────────────────────── */}
      <div
        aria-hidden={!open}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 190,
          backgroundColor: "#2C2C2C",
          display: "flex",
          alignItems: "center",
          padding: "0 3rem",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "all" : "none",
          transition: "opacity 0.35s ease",
        }}
      >
        <nav>
          <ul style={{ padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            {LINKS.map((item) => (
              <OverlayItem
                key={item.href}
                label={item.label}
                href={item.href}
                active={item.label === "HOME"}
                closeMenu={() => setOpen(false)}
              />
            ))}
          </ul>
        </nav>
      </div>
    </>
  )
}
