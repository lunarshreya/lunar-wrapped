import React, { useState, useEffect } from "react";

// Pixel-exact 14-spread flipbook for Jack Haldorsson (2026 Edition)
// Drop directly into your TV-wall Claude Artifact for Jack's channel.
// Optional props:
//   onBack?: () => void                  // return to the TV wall
//   onShareSelected?: (spreads) => void  // pass picked spreads to your X share preview drawer

export const JACK_SPREADS = [{"id":"cover","short":"Cover","title":"How I Lived This Year","isSpread":false,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/00-cover.webp"},{"id":"jan","short":"Jan","title":"January 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/01-jan.webp"},{"id":"feb","short":"Feb","title":"February 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/02-feb.webp"},{"id":"mar","short":"Mar","title":"March 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/03-mar.webp"},{"id":"apr","short":"Apr","title":"April 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/04-apr.webp"},{"id":"may","short":"May","title":"May 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/05-may.webp"},{"id":"jun","short":"Jun","title":"June 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/06-jun.webp"},{"id":"jul","short":"Jul","title":"July 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/07-jul.webp"},{"id":"aug","short":"Aug","title":"August 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/08-aug.webp"},{"id":"sep","short":"Sep","title":"September 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/09-sep.webp"},{"id":"oct","short":"Oct","title":"October 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/10-oct.webp"},{"id":"nov","short":"Nov","title":"November 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/11-nov.webp"},{"id":"dec","short":"Dec","title":"December 2026","isSpread":true,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/12-dec.webp"},{"id":"wrap","short":"Wrap","title":"and that's a wraaaaap","isSpread":false,"src":"https://raw.githubusercontent.com/lunarshreya/lunar-wrapped/main/jack-2026/13-closing-wrap.webp"}];

export default function JackFlipbook({ onBack, onShareSelected }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(["cover", "dec", "wrap"]);

  const current = JACK_SPREADS[index];
  const prev = () => setIndex((i) => (i > 0 ? i - 1 : i));
  const next = () => setIndex((i) => (i < JACK_SPREADS.length - 1 ? i + 1 : i));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleSelect = (id) => {
    setSelected((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < 4 ? [...cur, id] : cur
    );
  };

  const downloadCurrent = () => {
    const a = document.createElement("a");
    a.href = current.src;
    a.download = `jack-2026-${current.id}.webp`;
    a.click();
  };

  const isSelected = selected.includes(current.id);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f1116",
      color: "#f8f7f3",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      display: "flex",
      flexDirection: "column",
      padding: "20px 24px 28px",
      boxSizing: "border-box",
    }}>
      {/* Top editorial bar */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid rgba(248,247,243,0.14)",
        paddingBottom: 14,
        marginBottom: 18,
        gap: 12,
        flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {onBack && (
            <button
              onClick={onBack}
              style={{
                background: "transparent",
                color: "#f8f7f3",
                border: "1px solid rgba(248,247,243,0.28)",
                padding: "6px 12px",
                fontSize: 12,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              Back to TV Wall
            </button>
          )}
          <div>
            <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.65 }}>
              JACK HALDORSSON · 2026 EDITION
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em", marginTop: 2 }}>
              {current.title}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            onClick={() => toggleSelect(current.id)}
            style={{
              background: isSelected ? "#2f4596" : "transparent",
              color: "#f8f7f3",
              border: isSelected ? "1px solid #2f4596" : "1px solid rgba(248,247,243,0.28)",
              padding: "7px 12px",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {isSelected ? `Picked for X (${selected.length}/4)` : "Pick for X"}
          </button>
          <button
            onClick={downloadCurrent}
            style={{
              background: "transparent",
              color: "#f8f7f3",
              border: "1px solid rgba(248,247,243,0.28)",
              padding: "7px 12px",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            Download
          </button>
          {onShareSelected && (
            <button
              onClick={() => onShareSelected(JACK_SPREADS.filter((s) => selected.includes(s.id)))}
              style={{
                background: "#5e1326",
                color: "#f8f7f3",
                border: "1px solid #5e1326",
                padding: "7px 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Preview X Post ({selected.length})
            </button>
          )}
        </div>
      </div>

      {/* Main spread stage */}
      <div style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        minHeight: 0,
      }}>
        <button
          onClick={prev}
          disabled={index === 0}
          aria-label="Previous spread"
          style={{
            background: "transparent",
            color: "#f8f7f3",
            border: "1px solid rgba(248,247,243,0.24)",
            width: 40,
            height: 40,
            fontSize: 18,
            cursor: index === 0 ? "default" : "pointer",
            opacity: index === 0 ? 0.25 : 1,
            flexShrink: 0,
          }}
        >
          ←
        </button>

        <div style={{
          maxWidth: current.isSpread ? 1120 : 560,
          width: "100%",
          display: "flex",
          justifyContent: "center",
        }}>
          <img
            src={current.src}
            alt={current.title}
            style={{
              width: "100%",
              maxHeight: "74vh",
              objectFit: "contain",
              display: "block",
              border: "1px solid rgba(248,247,243,0.12)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.55)",
            }}
          />
        </div>

        <button
          onClick={next}
          disabled={index === JACK_SPREADS.length - 1}
          aria-label="Next spread"
          style={{
            background: "transparent",
            color: "#f8f7f3",
            border: "1px solid rgba(248,247,243,0.24)",
            width: 40,
            height: 40,
            fontSize: 18,
            cursor: index === JACK_SPREADS.length - 1 ? "default" : "pointer",
            opacity: index === JACK_SPREADS.length - 1 ? 0.25 : 1,
            flexShrink: 0,
          }}
        >
          →
        </button>
      </div>

      {/* Bottom 14-spread jump strip */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        marginTop: 18,
        paddingTop: 14,
        borderTop: "1px solid rgba(248,247,243,0.14)",
        flexWrap: "wrap",
      }}>
        {JACK_SPREADS.map((s, i) => {
          const active = i === index;
          const picked = selected.includes(s.id);
          return (
            <button
              key={s.id}
              onClick={() => setIndex(i)}
              style={{
                background: active ? "#f8f7f3" : "transparent",
                color: active ? "#0f1116" : "#f8f7f3",
                border: active
                  ? "1px solid #f8f7f3"
                  : picked
                  ? "1px solid #2f4596"
                  : "1px solid rgba(248,247,243,0.18)",
                padding: "5px 10px",
                fontSize: 11,
                fontWeight: active ? 700 : 500,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              {s.short}
            </button>
          );
        })}
      </div>
    </div>
  );
}
