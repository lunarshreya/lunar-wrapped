import { useEffect, useRef, useState, type ReactNode } from 'react'

export function PageScaler({
  children,
  maxWidth,
}: {
  children: ReactNode
  maxWidth?: number
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)

  useEffect(() => {
    const node = wrapRef.current
    if (!node) return
    const update = () => {
      const width = Math.min(node.clientWidth, maxWidth ?? node.clientWidth)
      setScale(width / 1080)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [maxWidth])

  return (
    <div ref={wrapRef} className="page-scaler w-full" style={{ height: 1350 * scale }}>
      <div className="page-scaler-inner" style={{ width: 1080, height: 1350, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}
