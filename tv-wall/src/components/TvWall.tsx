import { useEffect, useMemo, useRef, useState } from 'react'
import { paletteById, personaById } from '../data/catalog'
import { classifyPersona } from '../lib/classify'
import { clipWords, displayPost, fmtNum } from '../lib/format'
import type { Channel, ChannelKind, PaletteId, PersonaId } from '../types'

export function TvWall({
  channels,
  onOpen,
}: {
  channels: Channel[]
  onOpen: (channel: Channel) => void
}) {
  const [kind, setKind] = useState<'all' | ChannelKind>('all')
  const [persona, setPersona] = useState<'all' | PersonaId>('all')
  const [palette, setPalette] = useState<'all' | PaletteId>('all')
  const [query, setQuery] = useState('')
  const [tunedId, setTunedId] = useState(channels[0]?.id ?? '')
  const lastTunedId = useRef<string | null>(null)

  const filtered = useMemo(() => {
    return channels.filter((channel) => {
      const personaId = classifyPersona(channel.profile)
      if (kind !== 'all' && channel.kind !== kind) return false
      if (persona !== 'all' && personaId !== persona) return false
      if (palette !== 'all' && channel.paletteId !== palette) return false
      const hay = `${channel.profile.identity.display_name} ${channel.profile.identity.role_line} ${channel.profile.identity.location}`.toLowerCase()
      if (query && !hay.includes(query.toLowerCase())) return false
      return true
    })
  }, [channels, kind, persona, palette, query])

  const featured = filtered.filter((channel) => channel.featured)
  const rest = filtered.filter((channel) => !channel.featured)
  const pool = filtered.length ? filtered : channels
  const tuned = pool.find((channel) => channel.id === tunedId) ?? pool[0]

  const step = (delta: number) => {
    if (!pool.length) return
    const index = Math.max(0, pool.findIndex((channel) => channel.id === tuned?.id))
    const next = pool[(index + delta + pool.length) % pool.length]
    setTunedId(next.id)
  }

  const surf = () => {
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setTunedId(pick.id)
    onOpen(pick)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!pool.length) return
      const index = Math.max(0, pool.findIndex((channel) => channel.id === tuned?.id))
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        setTunedId(pool[(index + 1) % pool.length].id)
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        setTunedId(pool[(index - 1 + pool.length) % pool.length].id)
      }
      if (event.key === 'Enter' && tuned) onOpen(tuned)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pool, tuned, onOpen])

  useEffect(() => {
    if (!tuned) return
    if (lastTunedId.current === null || lastTunedId.current === tuned.id) {
      lastTunedId.current = tuned.id
      return
    }
    lastTunedId.current = tuned.id
    document.querySelector(`[data-channel="${tuned.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [tuned?.id])

  return (
    <div className="tv-wall tv-room px-4 py-6 md:px-8">
      <div className="tuner-bar tuner-bar-top">
        <button type="button" className="tuner-knob" onClick={() => step(-1)} aria-label="Previous channel" />
        <div className="tuner-led">CH {String(tuned?.number ?? 1).padStart(2, '0')}</div>
        <div className="tuner-copy min-w-0 flex-1">
          <div className="truncate text-sm">{tuned?.profile.identity.display_name}</div>
          <div className="tuner-sub truncate text-xs text-[var(--studio-muted)]">Live reel, press play to watch the year</div>
        </div>
        <button
          type="button"
          onClick={() => tuned && onOpen(tuned)}
          className="rounded-full bg-[#c4b8a5] px-4 py-2 text-sm text-[#1c1e22]"
        >
          Play
        </button>
        <button type="button" onClick={surf} className="rounded-full border border-[#3d4048] px-4 py-2 text-sm">
          Surf
        </button>
        <button type="button" className="tuner-knob" onClick={() => step(1)} aria-label="Next channel" />
      </div>
      <header className="relative z-10 mx-auto mb-8 flex max-w-7xl flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mono text-xs tracking-[0.22em] text-[var(--studio-muted)]">LUNAR STRATEGY</p>
            <h1 className="serif mt-2 text-4xl text-[var(--studio-text)] md:text-6xl">2026 year film wall</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--studio-muted)]">
              Each monitor is playing a live reel. Tune a channel, then press play to open the year as a film.
            </p>
          </div>
          <button
            type="button"
            onClick={surf}
            className="rounded-full border border-[var(--studio-line)] bg-[var(--studio-panel)] px-5 py-3 text-sm text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
          >
            Random Channel
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'company', 'creator'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setKind(value)}
              className={`rounded-full px-4 py-2 text-sm ${kind === value ? 'bg-[var(--studio-accent)] text-[#1c1e22]' : 'border border-[var(--studio-line)] text-[var(--studio-muted)]'}`}
            >
              {value === 'all' ? 'All' : value === 'company' ? 'Companies' : 'Creators'}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search channels"
            className="min-w-[220px] flex-1 rounded-xl border border-[var(--studio-line)] bg-[var(--studio-panel)] px-4 py-2 text-sm text-[var(--studio-text)] outline-none"
          />
          <select
            value={persona}
            onChange={(event) => setPersona(event.target.value as 'all' | PersonaId)}
            className="rounded-xl border border-[var(--studio-line)] bg-[var(--studio-panel)] px-3 py-2 text-sm"
          >
            <option value="all">All personas</option>
            {Object.values(personaById).map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
          <select
            value={palette}
            onChange={(event) => setPalette(event.target.value as 'all' | PaletteId)}
            className="rounded-xl border border-[var(--studio-line)] bg-[var(--studio-panel)] px-3 py-2 text-sm"
          >
            <option value="all">All palettes</option>
            {Object.values(paletteById).map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </div>
      </header>

      {featured.length > 0 ? (
        <section className="relative z-10 mx-auto mb-8 grid max-w-7xl gap-5 md:grid-cols-2">
          {featured.map((channel) => (
            <TvCard
              key={channel.id}
              channel={channel}
              tuned={tuned?.id === channel.id}
              onTune={() => setTunedId(channel.id)}
              onOpen={onOpen}
              featured
            />
          ))}
        </section>
      ) : null}

      {filtered.length === 0 ? (
        <p className="relative z-10 mx-auto max-w-7xl text-sm text-[var(--studio-muted)]">No channels match that search.</p>
      ) : null}

      <section className="relative z-10 mx-auto grid max-w-7xl grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {rest.map((channel) => (
          <TvCard
            key={channel.id}
            channel={channel}
            tuned={tuned?.id === channel.id}
            onTune={() => setTunedId(channel.id)}
            onOpen={onOpen}
          />
        ))}
      </section>
    </div>
  )
}

function TvCard({
  channel,
  tuned,
  onTune,
  onOpen,
  featured = false,
}: {
  channel: Channel
  tuned: boolean
  onTune: () => void
  onOpen: (channel: Channel) => void
  featured?: boolean
}) {
  const palette = paletteById[channel.paletteId]
  const persona = personaById[classifyPersona(channel.profile)]
  const photos = channel.profile.identity.cover_photos ?? []
  const beats = useMemo(() => {
    const month = channel.profile.months[channel.number % 12]
    return [
      { kind: 'hook', text: persona.cover_hooks[0] },
      { kind: 'name', text: channel.profile.identity.display_name },
      { kind: 'line', text: channel.profile.highlights.mantras[0] || channel.profile.highlights.signature_quote },
      { kind: 'month', text: `${month.name}: ${clipWords(displayPost(month.top_post.text), 72)}` },
      { kind: 'stats', text: `${fmtNum(channel.profile.totals.posts)} posts, ${fmtNum(channel.profile.totals.views)} views` },
    ]
  }, [channel, persona.cover_hooks])
  const [beat, setBeat] = useState(channel.number % beats.length)
  const [hover, setHover] = useState(false)

  useEffect(() => {
    const delay = hover ? 1400 : 2800 + (channel.number % 5) * 180
    const id = window.setInterval(() => {
      setBeat((value) => (value + 1) % beats.length)
    }, delay)
    return () => window.clearInterval(id)
  }, [beats.length, channel.number, hover])

  const current = beats[beat]
  const photo = photos[beat % Math.max(photos.length, 1)]

  return (
    <button
      type="button"
      onMouseEnter={() => {
        setHover(true)
        onTune()
      }}
      onMouseLeave={() => setHover(false)}
      onFocus={onTune}
      onClick={() => onOpen(channel)}
      data-channel={channel.id}
      className={`tv-bezel text-left ${tuned ? 'tuned' : ''}`}
      style={{ ['--phosphor' as string]: `${palette.primary}55` }}
    >
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="mono text-[11px] tracking-[0.16em] text-[var(--studio-accent)]">
          CH {String(channel.number).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-2">
          <span className="mono text-[10px] uppercase tracking-[0.14em] text-[var(--studio-muted)]">
            {channel.kind}
          </span>
          <span className="tv-power" />
          <span className="tv-dial" />
        </div>
      </div>
      <div className={`tv-screen ${featured ? 'featured' : ''}`} style={{ background: palette.primary }}>
        {photo ? (
          <img
            src={photo}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        ) : null}
        <div className="tv-phosphor" />
        <div className="tv-scrim" />
        <div className="absolute inset-0 p-4" style={{ color: palette.on_primary }}>
          <div className="flex items-start justify-between gap-2">
            <p key={current.text} className="tv-beat serif text-2xl leading-none md:text-3xl">{current.text}</p>
            {channel.profile.is_example ? (
              <span className="mono max-w-[46%] rounded-full bg-black/40 px-2 py-1 text-[10px] uppercase tracking-wider">
                Example Profile
              </span>
            ) : null}
          </div>
          <p className="mt-4 text-sm opacity-85">{channel.profile.identity.display_name}</p>
          <p className="mt-1 text-xs opacity-70">{channel.profile.identity.role_line}</p>
          <div className="absolute bottom-4 left-4 right-4 flex justify-between text-[11px] opacity-80">
            <span className="mono">LIVE</span>
            <span>{fmtNum(channel.profile.totals.views)} views</span>
          </div>
        </div>
        <div className="tv-static" />
        <div className="tv-glass" />
      </div>
      <div className="mt-3 flex items-center justify-between px-1">
        <span className="text-sm text-[var(--studio-text)]">{channel.profile.identity.display_name}</span>
        <span className="text-xs text-[var(--studio-muted)]">{palette.name}</span>
      </div>
      {featured ? (
        <p className="mt-1 px-1 text-xs text-[var(--studio-muted)]">Featured channel</p>
      ) : null}
      <div className="tv-grille" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>
    </button>
  )
}
