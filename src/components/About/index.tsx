"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"

// ─── Suits cycling per card ────────────────────────────────────────────────────
const SUITS   = ["♦", "★", "◆", "✦", "♠"]
const TILTS   = [-4, 3, -2, 5, -3]   // slight random-feeling rotations
const ACCENTS = ["#7965C1", "#E3D095", "#483AA0", "#E3D095", "#7965C1"]

// Drift is driven by accent colour — purple flies left, gold flies right
function driftForAccent(accent: string) {
  return accent === "#E3D095" ? 1 : -1
}

// ─── Playing-card bio card ─────────────────────────────────────────────────────
function BioCard({ text, index }: { text: string; index: number }) {
  const wrapRef  = useRef<HTMLDivElement>(null)   // outer — handles scroll drift
  const cardRef  = useRef<HTMLDivElement>(null)   // inner — handles hover tilt
  const rafRef   = useRef<number>(0)
  const suit     = SUITS[index % SUITS.length]
  const baseTilt = TILTS[index % TILTS.length]
  const accent   = ACCENTS[index % ACCENTS.length]
  const drift    = driftForAccent(accent)
  const num      = String(index + 1).padStart(2, "0")

  // ── Entrance animation ──────────────────────────────────────────────────────
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    el.style.opacity   = "0"
    el.style.transform = `translateX(${drift * -200}px) rotate(${baseTilt}deg)`

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.transition = `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.1}s, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.1}s`
          el.style.opacity   = "1"
          el.style.transform = `translateX(0px) rotate(${baseTilt}deg)`
          observer.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [drift, index, baseTilt])

  // ── Scroll drift ────────────────────────────────────────────────────────────
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    let revealed = false

    const onScroll = () => {
      const rect = el.getBoundingClientRect()
      const mid  = rect.top + rect.height / 2
      const progress = (window.innerHeight / 2 - mid) / window.innerHeight
      if (!revealed && el.style.opacity !== "1") return
      revealed = true
      const dx = progress * drift * 420
      el.style.transition = "transform 0.05s linear"
      el.style.transform  = `translateX(${dx}px) rotate(${baseTilt}deg)`
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [drift, baseTilt])

  // ── Hover 3-D tilt ──────────────────────────────────────────────────────────
  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    let targetRX = 0, targetRY = 0
    let currentRX = 0, currentRY = 0

    const onMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width  - 0.5   // -0.5 → 0.5
      const y = (e.clientY - rect.top)  / rect.height - 0.5
      targetRY =  x * 22
      targetRX = -y * 16
    }

    const onLeave = () => { targetRX = 0; targetRY = 0 }

    const tick = () => {
      currentRX += (targetRX - currentRX) * 0.1
      currentRY += (targetRY - currentRY) * 0.1
      card.style.transform = `perspective(700px) rotateX(${currentRX}deg) rotateY(${currentRY}deg)`
      rafRef.current = requestAnimationFrame(tick)
    }

    card.addEventListener("mousemove", onMove)
    card.addEventListener("mouseleave", onLeave)
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      card.removeEventListener("mousemove", onMove)
      card.removeEventListener("mouseleave", onLeave)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    // Outer wrapper — handles scroll drift + entrance
    <div
      ref={wrapRef}
      style={{
        width: "260px",
        flexShrink: 0,
        willChange: "transform, opacity",
      }}
    >
    {/* Inner card — handles hover tilt */}
    <div
      ref={cardRef}
      style={{
        width: "260px",
        minHeight: "364px",
        position: "relative",
        willChange: "transform",
        transformStyle: "preserve-3d",
        // Outer card body
        backgroundColor: "#1C1C1C",
        border: `2px solid ${accent}`,
        borderRadius: "12px",
        padding: "1.2rem",
        boxShadow: `0 8px 40px rgba(0,0,0,0.6), inset 0 0 0 4px rgba(255,255,255,0.03)`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* ── Inner decorative border ── */}
      <div style={{
        position: "absolute",
        inset: "8px",
        border: `1px solid ${accent}44`,
        borderRadius: "7px",
        pointerEvents: "none",
      }} />

      {/* ── Corner — top left ── */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1 }}>
        <span style={{
          fontFamily: "var(--font-bebas-neue), sans-serif",
          fontSize: "1.6rem",
          color: accent,
          letterSpacing: "0.05em",
        }}>{num}</span>
        <span style={{ fontSize: "1rem", color: accent, marginTop: "-4px" }}>{suit}</span>
      </div>

      {/* ── Centre ornament ── */}
      <div style={{ textAlign: "center", padding: "0.5rem 0" }}>
        <div style={{
          fontSize: "2.8rem",
          color: `${accent}33`,
          lineHeight: 1,
          marginBottom: "1rem",
        }}>{suit}</div>

        {/* Decorative divider top */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "0.9rem",
        }}>
          <div style={{ flex: 1, height: "1px", background: `${accent}55` }} />
          <span style={{ fontSize: "0.5rem", color: accent }}>{suit}</span>
          <div style={{ flex: 1, height: "1px", background: `${accent}55` }} />
        </div>

        <p style={{
          fontFamily: "var(--font-barlow-condensed), sans-serif",
          fontSize: "0.95rem",
          fontWeight: 400,
          lineHeight: 1.6,
          letterSpacing: "0.04em",
          color: "rgba(255,255,255,0.78)",
          margin: 0,
          textAlign: "left",
        }}>
          {text}
        </p>

        {/* Decorative divider bottom */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginTop: "0.9rem",
        }}>
          <div style={{ flex: 1, height: "1px", background: `${accent}55` }} />
          <span style={{ fontSize: "0.5rem", color: accent }}>{suit}</span>
          <div style={{ flex: 1, height: "1px", background: `${accent}55` }} />
        </div>
      </div>

      {/* ── Corner — bottom right (flipped) ── */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        lineHeight: 1,
        transform: "rotate(180deg)",
      }}>
        <span style={{
          fontFamily: "var(--font-bebas-neue), sans-serif",
          fontSize: "1.6rem",
          color: accent,
          letterSpacing: "0.05em",
        }}>{num}</span>
        <span style={{ fontSize: "1rem", color: accent, marginTop: "-4px" }}>{suit}</span>
      </div>
    </div>
    </div>
  )
}

// ─── Floating particle ────────────────────────────────────────────────────────
function Particle({ x, y, size, duration, delay, color }: {
  x: number; y: number; size: number; duration: number; delay: number; color: string
}) {
  return (
    <div style={{
      position: "absolute",
      left: `${x}%`,
      top:  `${y}%`,
      width:  `${size}px`,
      height: `${size}px`,
      borderRadius: "50%",
      backgroundColor: color,
      opacity: 0,
      animation: `particle-float ${duration}s ease-in-out ${delay}s infinite`,
      pointerEvents: "none",
    }} />
  )
}

const PARTICLES = [
  { x: 10,  y: 20,  size: 4,  duration: 3.2, delay: 0,    color: "#7965C1" },
  { x: 85,  y: 15,  size: 3,  duration: 4.1, delay: 0.5,  color: "#E3D095" },
  { x: 70,  y: 70,  size: 5,  duration: 3.7, delay: 1.1,  color: "#483AA0" },
  { x: 20,  y: 75,  size: 3,  duration: 4.5, delay: 0.8,  color: "#7965C1" },
  { x: 50,  y: 5,   size: 4,  duration: 3.9, delay: 1.6,  color: "#E3D095" },
  { x: 90,  y: 50,  size: 3,  duration: 3.3, delay: 2.1,  color: "#483AA0" },
  { x: 5,   y: 50,  size: 5,  duration: 4.8, delay: 0.3,  color: "#7965C1" },
  { x: 60,  y: 90,  size: 3,  duration: 3.6, delay: 1.4,  color: "#E3D095" },
]

// ─── Avatar — aura + particles + tilt + glitch ────────────────────────────────
function Avatar({ src, alt }: { src: string; alt: string }) {
  const outerRef = useRef<HTMLDivElement>(null)  // scroll parallax
  const innerRef = useRef<HTMLDivElement>(null)  // cursor tilt
  const auraRef  = useRef<HTMLDivElement>(null)  // spotlight aura
  const imgRef   = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const outer = outerRef.current
    const inner = innerRef.current
    const aura  = auraRef.current
    if (!outer || !inner || !aura) return

    let raf: number
    let targetTX = 0, targetTY = 0
    let currentTX = 0, currentTY = 0
    // Aura position
    let targetAX = 50, targetAY = 50
    let currentAX = 50, currentAY = 50
    // Glitch state
    let glitching = false
    let glitchTimer: ReturnType<typeof setTimeout>

    const INSET = 250
    const onMouseMove = (e: MouseEvent) => {
      const mx = (e.clientX / window.innerWidth  - 0.5) * 2
      const my = (e.clientY / window.innerHeight - 0.5) * 2
      targetTY = mx * 12
      targetTX = -my * 7

      // Aura div is expanded by INSET on all sides, so correct the % accordingly
      const rect = outer.getBoundingClientRect()
      const auraW = rect.width  + INSET * 2
      const auraH = rect.height + INSET * 2
      targetAX = ((e.clientX - rect.left + INSET) / auraW) * 100
      targetAY = ((e.clientY - rect.top  + INSET) / auraH) * 100
    }

    const onScroll = () => {
      const rect = outer.getBoundingClientRect()
      const progress = (window.innerHeight - rect.top) / window.innerHeight
      outer.style.setProperty("--parallax", `${-Math.max(0, progress) * 50}px`)
    }

    // Random glitch pulse every few seconds
    const scheduleGlitch = () => {
      glitchTimer = setTimeout(() => {
        if (!imgRef.current) return
        glitching = true
        imgRef.current.style.filter =
          "drop-shadow(0 0 18px #7965C1) saturate(1.8) hue-rotate(15deg)"
        setTimeout(() => {
          if (!imgRef.current) return
          imgRef.current.style.filter =
            "drop-shadow(0 0 0px transparent) saturate(1)"
          setTimeout(() => {
            if (!imgRef.current) return
            imgRef.current.style.filter =
              "drop-shadow(0 0 12px #483AA0) saturate(1.4)"
            setTimeout(() => {
              if (!imgRef.current) return
              imgRef.current.style.filter =
                "drop-shadow(0 32px 48px rgba(0,0,0,0.7))"
              glitching = false
              scheduleGlitch()
            }, 80)
          }, 60)
        }, 100)
      }, 2500 + Math.random() * 3000)
    }
    scheduleGlitch()

    const tick = () => {
      // Tilt lerp
      currentTX += (targetTX - currentTX) * 0.06
      currentTY += (targetTY - currentTY) * 0.06
      inner.style.transform =
        `perspective(800px) rotateX(${currentTX}deg) rotateY(${currentTY}deg)`

      // Aura lerp
      currentAX += (targetAX - currentAX) * 0.05
      currentAY += (targetAY - currentAY) * 0.05
      aura.style.background = `radial-gradient(ellipse 30% 25% at ${currentAX}% ${currentAY}%,
        rgba(121,101,193,0.28) 0%,
        rgba(121,101,193,0.08) 45%,
        transparent            70%)`

      raf = requestAnimationFrame(tick)
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true })
    window.addEventListener("scroll",    onScroll,    { passive: true })
    raf = requestAnimationFrame(tick)
    onScroll()

    return () => {
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("scroll",    onScroll)
      cancelAnimationFrame(raf)
      clearTimeout(glitchTimer)
    }
  }, [])

  return (
    <div
      ref={outerRef}
      style={{
        position: "relative",
        width: "340px",
        height: "500px",
        transform: "translateY(var(--parallax, 0px))",
        willChange: "transform",
      }}
    >
      {/* ── Pulsing aura behind character ── */}
      <div
        ref={auraRef}
        style={{
          position: "absolute",
          inset: "-250px",
          background: "radial-gradient(ellipse 35% 30% at 50% 50%, rgba(121,101,193,0.28) 0%, rgba(121,101,193,0.08) 45%, transparent 70%)",
          animation: "aura-pulse 3s ease-in-out infinite",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* ── Ring accent ── */}
      <div style={{
        position: "absolute",
        bottom: "-20px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "200px",
        height: "28px",
        borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(121,101,193,0.55) 0%, transparent 70%)",
        filter: "blur(8px)",
        animation: "aura-pulse 3s ease-in-out 0.5s infinite",
        pointerEvents: "none",
        zIndex: 0,
      }} />

      {/* ── Floating particles ── */}
      {PARTICLES.map((p, i) => <Particle key={i} {...p} />)}

      {/* ── Character image — tilt on cursor ── */}
      <div
        ref={innerRef}
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "bottom center",
            display: "block",
            filter: "drop-shadow(0 32px 48px rgba(0,0,0,0.7))",
            transition: "filter 0.08s ease",
            animation: "avatar-float 4s ease-in-out infinite",
          }}
        />
      </div>
    </div>
  )
}

// ─── Values ────────────────────────────────────────────────────────────────────
const VALUES = [
  { id: "01", name: "Respect",     icon: "◈", desc: "For you, your time, and your goals." },
  { id: "02", name: "Honesty",     icon: "◉", desc: "I'd rather have an uncomfortable conversation early than a costly one later." },
  { id: "03", name: "Craft",       icon: "✦", desc: "Good isn't enough. Every project gets my full attention." },
  { id: "04", name: "Reliability", icon: "⬡", desc: "I show up, I deliver, and I communicate when something changes." },
]

function ValueRow({ v, index }: { v: typeof VALUES[0]; index: number }) {
  const rowRef    = useRef<HTMLDivElement>(null)
  const labelRef  = useRef<HTMLDivElement>(null)
  const iconRef   = useRef<HTMLDivElement>(null)
  const cursorRef = useRef({ x: 0, y: 0 })
  const hovering  = useRef(false)

  // Entrance
  useEffect(() => {
    const el = rowRef.current
    if (!el) return
    el.style.opacity = "0"
    el.style.transform = "translateX(-40px)"
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s cubic-bezier(0.16,1,0.3,1) ${index * 0.1}s`
          el.style.opacity = "1"
          el.style.transform = "translateX(0)"
          observer.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [index])

  // Cursor label follow
  useEffect(() => {
    const row   = rowRef.current
    const label = labelRef.current
    if (!row || !label) return
    let raf: number
    let lx = 0, ly = 0

    const onMove = (e: MouseEvent) => {
      cursorRef.current = { x: e.clientX, y: e.clientY }
    }

    const tick = () => {
      if (hovering.current && label) {
        const rect = row.getBoundingClientRect()
        const tx = cursorRef.current.x - rect.left + 18
        const ty = cursorRef.current.y - rect.top  - 14
        lx += (tx - lx) * 0.12
        ly += (ty - ly) * 0.12
        label.style.transform = `translate(${lx}px, ${ly}px)`
      }
      raf = requestAnimationFrame(tick)
    }

    const onEnter = () => {
      hovering.current = true
      if (label) label.style.opacity = "1"
      if (iconRef.current) {
        iconRef.current.style.borderColor = "#7965C1"
        iconRef.current.style.boxShadow   = "0 0 18px rgba(121,101,193,0.45)"
        iconRef.current.style.color        = "#7965C1"
      }
      if (rowRef.current) {
        rowRef.current.style.transition = "background 0.25s ease"
        rowRef.current.style.background = "rgba(121,101,193,0.05)"
      }
    }

    const onLeave = () => {
      hovering.current = false
      if (label) label.style.opacity = "0"
      if (iconRef.current) {
        iconRef.current.style.borderColor = "rgba(255,255,255,0.1)"
        iconRef.current.style.boxShadow   = "none"
        iconRef.current.style.color        = "rgba(255,255,255,0.3)"
      }
      if (rowRef.current) {
        rowRef.current.style.background = "transparent"
      }
    }

    window.addEventListener("mousemove", onMove, { passive: true })
    row.addEventListener("mouseenter", onEnter)
    row.addEventListener("mouseleave", onLeave)
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener("mousemove", onMove)
      row.removeEventListener("mouseenter", onEnter)
      row.removeEventListener("mouseleave", onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={rowRef} style={{ willChange: "transform, opacity", position: "relative" }}>
      <div style={{ width: "100%", height: "1px", background: "rgba(255,255,255,0.07)" }} />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "64px 1fr 1fr",
          gap: "2.5rem",
          alignItems: "center",
          padding: "2.2rem 1rem",
          borderRadius: "4px",
          transition: "background 0.25s ease",
        }}
      >
        {/* Icon box */}
        <div
          ref={iconRef}
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "10px",
            border: "1px solid rgba(255,255,255,0.1)",
            backgroundColor: "#141414",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.4rem",
            color: "rgba(255,255,255,0.3)",
            transition: "border-color 0.25s ease, box-shadow 0.25s ease, color 0.25s ease",
            flexShrink: 0,
          }}
        >
          {v.icon}
        </div>

        {/* Title */}
        <span style={{
          fontFamily: "var(--font-bebas-neue), sans-serif",
          fontSize: "clamp(1.6rem, 2.4vw, 2.4rem)",
          letterSpacing: "0.04em",
          color: "#ffffff",
          lineHeight: 1,
        }}>
          {v.name}
        </span>

        {/* Description */}
        <span style={{
          fontFamily: "var(--font-barlow-condensed), sans-serif",
          fontSize: "1rem",
          fontWeight: 400,
          letterSpacing: "0.04em",
          color: "rgba(255,255,255,0.38)",
          lineHeight: 1.55,
        }}>
          {v.desc}
        </span>
      </div>

      {/* Cursor label */}
      <div
        ref={labelRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          pointerEvents: "none",
          opacity: 0,
          transition: "opacity 0.2s ease",
          zIndex: 10,
          backgroundColor: "#ffffff",
          color: "#2C2C2C",
          fontFamily: "var(--font-space-mono), monospace",
          fontSize: "0.6rem",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          padding: "0.35rem 0.7rem",
          borderRadius: "3px",
          whiteSpace: "nowrap",
        }}
      >
        {v.name}
      </div>
    </div>
  )
}

// ─── Bio paragraphs ────────────────────────────────────────────────────────────
const BIO = [
  "Full-stack web developer and automation engineer, based in Cape Town, South Africa. I build solutions that solve real problems — and automate the ones that shouldn't exist in the first place.",
  "Started at 16, still going. The stack has changed. The curiosity hasn't.",
  "Over the years I've shipped products, broken things, fixed them, and learnt more from my mistakes than I ever did from tutorials.",
  "That journey taught me three things: persistence, patience, and just enough humility to ask ChatGPT about the error message before assuming I know the answer.",
  "I value respect above everything else — in code, in collaboration, and in how I show up to work.",
]

// ─── Section ───────────────────────────────────────────────────────────────────
export default function About() {
  return (
    <section
      id="about"
      style={{
        backgroundColor: "#2C2C2C",
        padding: "10rem 3.5rem 8rem",
        overflow: "hidden",
      }}
    >
      {/* Section label */}
      <p style={{
        fontFamily: "var(--font-space-mono), monospace",
        fontSize: "0.6rem",
        letterSpacing: "0.28em",
        color: "#7965C1",
        textTransform: "uppercase",
        marginBottom: "5rem",
      }}>
        02 — Beyond the Portfolio
      </p>

      {/* Heading + Avatar row */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 340px",
        gap: "4rem",
        alignItems: "end",
        marginBottom: "6rem",
      }}>
        {/* Left — heading */}
        <div>
          <h2 style={{
            fontFamily: "var(--font-bebas-neue), sans-serif",
            fontSize: "clamp(3rem, 6.5vw, 6.5rem)",
            lineHeight: 0.88,
            marginBottom: "0",
          }}>
            <span style={{ color: "#ffffff" }}>THE PERSON</span>
            <br />
            <span style={{ WebkitTextStroke: "2px #7965C1", color: "transparent" }}>
              BEHIND THE CODE
            </span>
          </h2>
        </div>

        {/* Right — avatar */}
        <div style={{ alignSelf: "flex-end" }}>
          <Avatar src="/avatars/casual.png" alt="Adrian Lindeque" />
        </div>
      </div>

      {/* Bio cards — centred column, drift left/right on scroll */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "2.5rem",
        marginBottom: "8rem",
      }}>
        {BIO.map((text, i) => (
          <BioCard key={i} text={text} index={i} />
        ))}
      </div>

      {/* Values */}
      <h2 style={{
        fontFamily: "var(--font-bebas-neue), sans-serif",
        fontSize: "clamp(3.5rem, 8vw, 8rem)",
        lineHeight: 0.88,
        letterSpacing: "0.02em",
        marginBottom: "3.5rem",
      }}>
        <span style={{ color: "#ffffff" }}>MY </span>
        <span style={{ WebkitTextStroke: "2px rgba(255,255,255,0.25)", color: "transparent" }}>
          VALUES
        </span>
      </h2>

      <div>
        {VALUES.map((v, i) => (
          <ValueRow key={v.id} v={v} index={i} />
        ))}
        <div style={{ width: "100%", height: "1px", background: "rgba(255,255,255,0.07)" }} />
      </div>
    </section>
  )
}
