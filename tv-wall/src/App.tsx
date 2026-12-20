import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CrtTransition } from './components/CrtTransition'
import { MagazineStudio } from './components/MagazineStudio'
import { TvWall } from './components/TvWall'
import { channels as seedChannels } from './data/channels'
import { paletteById, personaById } from './data/catalog'
import { classifyPersona, defaultSettings, withRelativeMonths } from './lib/classify'
import type { Channel, MagazineSettings, Profile } from './types'

function hashFor(channel: Channel | null) {
  return channel ? `#/ch/${channel.id}` : '#/'
}

function channelFromHash(roster: Channel[]) {
  const hash = window.location.hash.replace(/^#\/?/, '')
  if (!hash.startsWith('ch/')) return null
  return roster.find((channel) => channel.id === hash.slice(3)) ?? null
}

export default function App() {
  const [roster] = useState<Channel[]>(seedChannels)
  const [active, setActive] = useState<Channel | null>(() => channelFromHash(seedChannels))
  const [pending, setPending] = useState<Channel | null>(null)
  const [profile, setProfile] = useState<Profile | null>(() => channelFromHash(seedChannels)?.profile ?? null)
  const [settings, setSettings] = useState<MagazineSettings | null>(() => {
    const channel = channelFromHash(seedChannels)
    return channel ? defaultSettings(channel.profile, channel.paletteId) : null
  })
  const pendingRef = useRef<Channel | null>(null)
  const activeRef = useRef<Channel | null>(null)
  pendingRef.current = pending
  activeRef.current = active

  const showChannel = (channel: Channel) => {
    setActive(channel)
    setProfile(channel.profile)
    setSettings(defaultSettings(channel.profile, channel.paletteId))
  }

  const openChannel = (channel: Channel) => {
    setPending(channel)
  }

  const land = useCallback(() => {
    const next = pendingRef.current
    if (!next) return
    setActive(next)
    setProfile(next.profile)
    setSettings(defaultSettings(next.profile, next.paletteId))
    setPending(null)
  }, [])

  useEffect(() => {
    const applyHash = () => {
      if (pendingRef.current) return
      const hash = window.location.hash.replace(/^#\/?/, '')
      if (!hash.startsWith('ch/')) {
        setActive(null)
        setProfile(null)
        setSettings(null)
        return
      }
      const match = roster.find((channel) => channel.id === hash.slice(3))
      if (!match || activeRef.current?.id === match.id) return
      showChannel(match)
    }
    applyHash()
    window.addEventListener('hashchange', applyHash)
    return () => window.removeEventListener('hashchange', applyHash)
  }, [roster])

  useEffect(() => {
    if (pending) return
    const next = hashFor(active)
    if (window.location.hash !== next) window.location.hash = next
  }, [active, pending])

  const studioChannel = useMemo(() => active, [active])

  if (pending) {
    const persona = personaById[classifyPersona(pending.profile)]
    return (
      <CrtTransition
        channelNumber={pending.number}
        name={pending.profile.identity.display_name}
        hook={persona.cover_hooks[0]}
        phosphor={paletteById[pending.paletteId].primary}
        onDone={land}
      />
    )
  }

  if (studioChannel && profile && settings) {
    return (
      <MagazineStudio
        channel={studioChannel}
        channels={roster}
        settings={settings}
        profile={profile}
        onSettings={setSettings}
        onProfile={(next) => {
          const cleaned = withRelativeMonths(next)
          setProfile(cleaned)
          setSettings(defaultSettings(cleaned, settings.paletteId))
        }}
        onBack={() => {
          setActive(null)
          setProfile(null)
          setSettings(null)
        }}
        onChannel={(next) => {
          setPending(next)
          setActive(null)
        }}
      />
    )
  }

  return (
    <TvWall
      channels={roster}
      onOpen={openChannel}
    />
  )
}
