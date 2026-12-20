import { useEffect, useRef } from 'react'

export function CrtTransition({
  channelNumber,
  name,
  hook,
  phosphor,
  onDone,
}: {
  channelNumber: number
  name: string
  hook: string
  phosphor: string
  onDone: () => void
}) {
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const finish = () => doneRef.current()
    const timer = window.setTimeout(finish, 640)
    window.addEventListener('keydown', finish)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', finish)
    }
  }, [])

  return (
    <button
      type="button"
      className="crt-overlay"
      onClick={onDone}
      aria-label="Skip channel change"
      style={{ ['--phosphor' as string]: phosphor }}
    >
      <div
        className="crt-tube"
        style={{ background: `radial-gradient(circle at 50% 38%, ${phosphor} 0%, #16181d 78%)` }}
      >
        <div className="crt-static-burst" />
        <div className="crt-sync" />
        <div className="crt-osd">
          CH {String(channelNumber).padStart(2, '0')} · PLAY
        </div>
        <div className="crt-title">
          <div>
            <div className="serif" style={{ fontSize: 56, lineHeight: 0.94 }}>{hook}</div>
            <div className="mono" style={{ marginTop: 16, letterSpacing: '0.14em', fontSize: 13 }}>{name}</div>
          </div>
        </div>
      </div>
    </button>
  )
}
