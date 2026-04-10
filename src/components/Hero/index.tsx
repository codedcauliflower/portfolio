"use client"

import { useRef } from "react"

// ─── Single animated letter ───────────────────────────────────────────────────
function Letter({
  char,
  baseColor,
  hoverColor,
}: {
  char: string
  baseColor: string
  hoverColor: string
}) {
  const ref = useRef<HTMLSpanElement>(null)

  function onEnter() {
    if (!ref.current) return
    // Instant snap to random offset + instant color on mouse-enter
    ref.current.style.transition = "transform 0.08s ease, color 0s"
    ref.current.style.color = hoverColor
    const x = (Math.random() - 0.5) * 36
    const y = (Math.random() - 0.5) * 22
    ref.current.style.transform = `translate(${x}px, ${y}px)`
  }

  function onLeave() {
    if (!ref.current) return
    // Slow elastic return + slow color fade on mouse-leave
    ref.current.style.transition =
      "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), color 0.7s ease"
    ref.current.style.color = baseColor
    ref.current.style.transform = "translate(0, 0)"
  }

  return (
    <span
      ref={ref}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        display: "inline-block",
        color: baseColor,
        cursor: "none",
      }}
    >
      {char}
    </span>
  )
}

// ─── Label style ─────────────────────────────────────────────────────────────
const mono: React.CSSProperties = {
  fontFamily: "var(--font-space-mono), monospace",
  fontSize: "0.6rem",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: "#7965C1",
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
export default function Hero() {
  return (
    <section
      id="hero"
      style={{
        position: "relative",
        height: "100svh",
        width: "100%",
        backgroundColor: "#2C2C2C",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* ── Heading — grows to fill available space, anchored to bottom ── */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "flex-end",
          padding: "0 2.5rem 1rem",
        }}
      >
        <h1
          aria-label="Adrian Lindeque"
          style={{
            fontFamily: "var(--font-bebas-neue), sans-serif",
            fontSize: "clamp(5rem, 21vw, 22rem)",
            lineHeight: 0.87,
            letterSpacing: "0.01em",
            userSelect: "none",
          }}
        >
          {/* First name — mid-purple; hover turns deep purple */}
          <div>
            {"ADRIAN".split("").map((char, i) => (
              <Letter key={i} char={char} baseColor="#7965C1" hoverColor="#483AA0" />
            ))}
          </div>
          {/* Last name — white; hover turns mid-purple */}
          <div>
            {"LINDEQUE".split("").map((char, i) => (
              <Letter key={i} char={char} baseColor="#ffffff" hoverColor="#7965C1" />
            ))}
          </div>
        </h1>
      </div>

      {/* ── Bottom bar ── */}
      <div style={{ padding: "0 2.5rem 2.5rem" }}>
        {/* Accent rule */}
        <div
          style={{
            width: "100%",
            height: "1px",
            backgroundColor: "#7965C1",
            marginBottom: "1rem",
          }}
        />
        {/* Labels */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <span style={mono}>P. 001</span>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "0.3rem",
            }}
          >
            <span style={mono}>/ Creative Developer &amp; Designer</span>
            <span style={mono}>↓ Scroll to tune in</span>
          </div>
        </div>
      </div>

      {/* ── Grain ── */}
      <div className="grain" aria-hidden="true" />
    </section>
  )
}
