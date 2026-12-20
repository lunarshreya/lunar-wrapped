import { useEffect, useMemo, useRef, useState } from 'react'
import { CALENDAR_OPTIONS, COVER_OPTIONS, ENDING_OPTIONS, paletteById, palettes, personaById, personas } from '../data/catalog'
import { moduleForMonth } from '../lib/classify'
import { downloadPagePng, pageToDataUrl } from '../lib/exportPage'
import { parseProfileJson } from '../lib/validate'
import { CalendarPage } from '../magazine/CalendarPage'
import { CoverPage } from '../magazine/CoverPage'
import { EditProvider } from '../magazine/EditContext'
import { EndingPage } from '../magazine/EndingPage'
import { ModulePage } from '../magazine/ModulePage'
import { PageScaler } from '../magazine/PageScaler'
import type {
  CalendarVariant,
  Channel,
  CoverVariant,
  EditState,
  EndingVariant,
  MagazineSettings,
  PaletteId,
  PersonaId,
  Profile,
  SpreadId,
} from '../types'
import { Composer } from './Composer'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function MagazineStudio({
  channel,
  channels,
  settings,
  profile,
  onSettings,
  onProfile,
  onBack,
  onChannel,
}: {
  channel: Channel
  channels: Channel[]
  settings: MagazineSettings
  profile: Profile
  onSettings: (next: MagazineSettings) => void
  onProfile: (profile: Profile) => void
  onBack: () => void
  onChannel: (channel: Channel) => void
}) {
  const [spread, setSpread] = useState<SpreadId>('cover')
  const [side, setSide] = useState<'left' | 'right'>('left')
  const [view, setView] = useState<'spread' | 'single'>(() => (typeof window !== 'undefined' && window.innerWidth < 720 ? 'single' : 'spread'))
  const [studioOpen, setStudioOpen] = useState(false)
  const [imageError, setImageError] = useState('')
  const [editMode, setEditMode] = useState(false)
  const [edits, setEdits] = useState<EditState>({ text: {}, images: {} })
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState('')
  const [imageTarget, setImageTarget] = useState<string | null>(null)
  const [imageUrl, setImageUrl] = useState('')
  const [composerOpen, setComposerOpen] = useState(false)
  const [filmMode, setFilmMode] = useState(false)
  const [filmPlaying, setFilmPlaying] = useState(false)
  const [filmDone, setFilmDone] = useState(false)
  const [previewSrc, setPreviewSrc] = useState('')
  const [previewPages, setPreviewPages] = useState<{ id: string; label: string; src: string }[]>([])
  const [selectedPages, setSelectedPages] = useState<string[]>(['cover'])
  const [captureKey, setCaptureKey] = useState<string | null>(null)
  const exportRef = useRef<HTMLDivElement>(null)

  const chapters = useMemo<SpreadId[]>(
    () => ['cover', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 'ending'],
    [],
  )
  const chapterIndex = chapters.findIndex((item) => item === spread)

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 720) setView('single')
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const palette = paletteById[settings.paletteId]
  const persona = personaById[settings.personaId]
  const month = typeof spread === 'number' ? profile.months[spread - 1] : null

  const pageLabel = useMemo(() => {
    if (spread === 'cover') return 'Cover'
    if (spread === 'ending') return 'Closing Wrap'
    return `${profile.months[spread - 1].name} spread`
  }, [spread, profile.months])

  const goChannel = (delta: number) => {
    const index = channels.findIndex((item) => item.id === channel.id)
    const next = channels[(index + delta + channels.length) % channels.length]
    onChannel(next)
  }

  const renderCover = () => (
    <CoverPage profile={profile} palette={palette} cover={settings.cover} hook={settings.hook} />
  )
  const renderLeft = () =>
    month ? (
      <ModulePage
        profile={profile}
        month={month}
        persona={persona}
        palette={palette}
        moduleId={moduleForMonth(settings.personaId, month.month_num)}
      />
    ) : null
  const renderRight = () =>
    month ? (
      <CalendarPage profile={profile} month={month} palette={palette} mode={settings.calendar} />
    ) : null
  const renderEnding = () => (
    <EndingPage profile={profile} palette={palette} ending={settings.ending} />
  )

  const pageOptions = useMemo(() => {
    const options = [{ id: 'cover', label: 'Cover' }]
    profile.months.forEach((item) => {
      options.push({ id: `${item.month_num}-left`, label: `${item.name} left` })
      options.push({ id: `${item.month_num}-right`, label: `${item.name} calendar` })
    })
    options.push({ id: 'ending', label: 'Closing Wrap' })
    return options
  }, [profile.months])

  const currentPageIds = () => {
    if (spread === 'cover') return ['cover']
    if (spread === 'ending') return ['ending']
    if (view === 'single') return [`${spread}-${side}`]
    return [`${spread}-left`, `${spread}-right`]
  }

  const renderPageById = (id: string) => {
    if (id === 'cover') return renderCover()
    if (id === 'ending') return renderEnding()
    const [monthNum, pageSide] = id.split('-')
    const monthData = profile.months[Number(monthNum) - 1]
    if (!monthData) return renderCover()
    if (pageSide === 'right') {
      return <CalendarPage profile={profile} month={monthData} palette={palette} mode={settings.calendar} />
    }
    return (
      <ModulePage
        profile={profile}
        month={monthData}
        persona={persona}
        palette={palette}
        moduleId={moduleForMonth(settings.personaId, monthData.month_num)}
      />
    )
  }

  const activePage = () => {
    if (spread === 'cover') return renderCover()
    if (spread === 'ending') return renderEnding()
    return side === 'left' ? renderLeft() : renderRight()
  }

  const waitForPaint = () => new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
  })

  const captureSelected = async (ids: string[]) => {
    const shots: { id: string; label: string; src: string }[] = []
    for (const id of ids) {
      setCaptureKey(id)
      await waitForPaint()
      await new Promise((resolve) => window.setTimeout(resolve, 80))
      const node = exportRef.current?.querySelector('.mag-page') as HTMLElement | null
      const label = pageOptions.find((item) => item.id === id)?.label ?? id
      if (!node) continue
      try {
        shots.push({ id, label, src: await pageToDataUrl(node) })
      } catch {
        shots.push({ id, label, src: '' })
      }
    }
    setCaptureKey(null)
    setPreviewPages(shots)
    setPreviewSrc(shots[0]?.src ?? '')
  }

  const exportActive = async () => {
    const node = exportRef.current?.querySelector('.mag-page') as HTMLElement | null
    if (!node) return
    await downloadPagePng(node, `${profile.identity.display_name.replaceAll(' ', '-').toLowerCase()}-2026.png`)
  }

  const startFilm = () => {
    setEditMode(false)
    setComposerOpen(false)
    setStudioOpen(false)
    setFilmMode(true)
    setFilmPlaying(true)
    setFilmDone(false)
    setSpread('cover')
    setView(window.innerWidth < 720 ? 'single' : 'spread')
  }

  const stopFilm = () => {
    setFilmMode(false)
    setFilmPlaying(false)
    setFilmDone(false)
  }

  const openComposer = () => {
    stopFilm()
    const ids = currentPageIds()
    setSelectedPages(ids)
    setComposerOpen(true)
    void captureSelected(ids)
  }

  useEffect(() => {
    if (!filmMode || !filmPlaying) return
    const timer = window.setTimeout(() => {
      const next = chapters[chapterIndex + 1]
      if (!next) {
        setFilmPlaying(false)
        setFilmDone(true)
        return
      }
      setSpread(next)
    }, 3200)
    return () => window.clearTimeout(timer)
  }, [filmMode, filmPlaying, chapterIndex, chapters])

  useEffect(() => {
    if (!filmMode) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'k') {
        event.preventDefault()
        setFilmPlaying((value) => !value)
        setFilmDone(false)
      }
      if (event.key === 'Escape') stopFilm()
      if (event.key === 'ArrowRight') {
        const next = chapters[Math.min(chapterIndex + 1, chapters.length - 1)]
        setSpread(next)
        setFilmPlaying(false)
      }
      if (event.key === 'ArrowLeft') {
        const prev = chapters[Math.max(chapterIndex - 1, 0)]
        setSpread(prev)
        setFilmPlaying(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [filmMode, chapterIndex, chapters])

  return (
    <EditProvider
      value={{
        editMode,
        edits,
        setText: (id, value) => setEdits((prev) => ({ ...prev, text: { ...prev.text, [id]: value } })),
        setImage: (id, value) => setEdits((prev) => ({ ...prev, images: { ...prev.images, [id]: value } })),
        requestImage: (id) => setImageTarget(id),
      }}
    >
      <div className={`min-h-screen text-[#eceae4] ${filmMode ? 'film-cinema' : 'bg-[#121316]'}`}>
        <div className="mag-header sticky top-0 z-40 border-b border-[#2c2f36] bg-[#17181c]/95 px-3 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2">
            <button type="button" onClick={onBack} className="rounded-full border border-[#2c2f36] px-3 py-2 text-sm">TV Wall</button>
            <button type="button" onClick={() => goChannel(-1)} className="rounded-full border border-[#2c2f36] px-3 py-2 text-sm">Prev CH</button>
            <button type="button" onClick={() => goChannel(1)} className="rounded-full border border-[#2c2f36] px-3 py-2 text-sm">Next CH</button>
            <span className="mono text-xs tracking-[0.16em] text-[#c4b8a5]">CH {String(channel.number).padStart(2, '0')}</span>
            <span className="mag-name text-sm">{profile.identity.display_name}</span>
            {profile.is_example ? <span className="mono rounded-full bg-[#2c2f36] px-2 py-1 text-[10px] uppercase">Example Profile</span> : null}
            <div className={`ml-auto flex flex-wrap gap-2 ${filmMode ? 'hidden' : ''}`}>
              <button type="button" onClick={startFilm} className="rounded-full bg-[#c4b8a5] px-3 py-2 text-sm text-[#1c1e22]">Play Film</button>
              <button type="button" onClick={() => { stopFilm(); setEditMode((value) => !value) }} className="rounded-full border border-[#2c2f36] px-3 py-2 text-sm">{editMode ? 'Done editing' : 'Edit Mode'}</button>
              <button type="button" onClick={() => setEdits({ text: {}, images: {} })} className="rounded-full border border-[#2c2f36] px-3 py-2 text-sm">Reset Edits</button>
              <button type="button" onClick={() => { setImportOpen(true); setImportError(''); setImportText('') }} className="rounded-full border border-[#2c2f36] px-3 py-2 text-sm">Import JSON</button>
              <button
                type="button"
                onClick={openComposer}
                className="rounded-full border border-[#2c2f36] px-3 py-2 text-sm"
              >
                Compose and Share
              </button>
            </div>
          </div>
          {filmMode ? (
            <div className="mx-auto mt-3 max-w-[1600px]">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => { setFilmPlaying((value) => !value); setFilmDone(false) }} className="rounded-full border border-[#2c2f36] px-3 py-1 text-sm">
                  {filmPlaying ? 'Pause' : 'Resume'}
                </button>
                <button type="button" onClick={stopFilm} className="rounded-full border border-[#2c2f36] px-3 py-1 text-sm">Exit film</button>
                <button type="button" onClick={() => { stopFilm(); setEditMode(true) }} className="rounded-full border border-[#2c2f36] px-3 py-1 text-sm">Edit Mode</button>
                <button
                  type="button"
                  onClick={openComposer}
                  className="rounded-full border border-[#2c2f36] px-3 py-1 text-sm"
                >
                  Compose and Share
                </button>
                <span className="mono text-xs tracking-[0.14em] text-[#c4b8a5]">
                  {filmDone ? 'FILM COMPLETE' : filmPlaying ? 'PLAYING' : 'PAUSED'} · {pageLabel}
                </span>
              </div>
              <div className="film-progress mb-2">
                <span style={{ width: `${((chapterIndex + 1) / chapters.length) * 100}%` }} />
              </div>
              <input
                className="film-scrub mb-2"
                type="range"
                min={0}
                max={chapters.length - 1}
                value={Math.max(chapterIndex, 0)}
                aria-label="Film chapter"
                onChange={(event) => {
                  setSpread(chapters[Number(event.target.value)])
                  setFilmDone(false)
                }}
              />
              <div className="flex flex-wrap gap-1">
                {chapters.map((chapter, index) => (
                  <button
                    key={String(chapter)}
                    type="button"
                    onClick={() => {
                      setSpread(chapter)
                      setFilmDone(false)
                    }}
                    className={`rounded-full px-2 py-1 text-[11px] ${index === chapterIndex ? 'bg-[#c4b8a5] text-[#1c1e22]' : 'border border-[#2c2f36] text-[#9a958c]'}`}
                  >
                    {chapter === 'cover' ? 'Cover' : chapter === 'ending' ? 'Wrap' : MONTHS[chapter - 1]}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <div className={`mx-auto mt-3 max-w-[1600px] ${filmMode ? 'hidden' : ''}`}>
            <button type="button" onClick={() => setStudioOpen((value) => !value)} className="studio-toggle rounded-full border border-[#2c2f36] px-3 py-2 text-sm">
              {studioOpen ? 'Hide studio' : 'Studio'}
            </button>
          </div>
          <div className={`studio-panel mx-auto mt-3 max-w-[1600px] flex-wrap gap-2 ${filmMode ? 'hidden' : ''} ${studioOpen ? 'open' : ''}`}>
            <Select label="Palette" value={settings.paletteId} onChange={(value) => onSettings({ ...settings, paletteId: value as PaletteId })} options={palettes.map((item) => ({ id: item.id, label: item.name }))} />
            <Select label="Persona" value={settings.personaId} onChange={(value) => onSettings({ ...settings, personaId: value as PersonaId })} options={personas.map((item) => ({ id: item.id, label: item.name }))} />
            <Select label="Cover" value={settings.cover} onChange={(value) => onSettings({ ...settings, cover: value as CoverVariant })} options={[...COVER_OPTIONS]} />
            <Select label="Calendar" value={settings.calendar} onChange={(value) => onSettings({ ...settings, calendar: value as CalendarVariant })} options={[...CALENDAR_OPTIONS]} />
            <Select label="Ending" value={settings.ending} onChange={(value) => onSettings({ ...settings, ending: value as EndingVariant })} options={[...ENDING_OPTIONS]} />
            <button type="button" onClick={() => setView(view === 'spread' ? 'single' : 'spread')} className="rounded-lg border border-[#2c2f36] px-3 py-2 text-xs">
              {view === 'spread' ? 'Single page' : 'Two-page spread'}
            </button>
          </div>
          <div className={`month-nav mx-auto mt-3 flex max-w-[1600px] flex-wrap gap-1 ${filmMode ? 'hidden' : ''}`}>
            <NavChip active={spread === 'cover'} onClick={() => setSpread('cover')} label="Cover" />
            {MONTHS.map((label, index) => (
              <NavChip key={label} active={spread === index + 1} onClick={() => setSpread(index + 1)} label={label} />
            ))}
            <NavChip active={spread === 'ending'} onClick={() => setSpread('ending')} label="Closing" />
          </div>
        </div>

        <div className="mx-auto max-w-[1600px] px-3 py-6">
          <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#9a958c] ${filmMode ? 'hidden' : ''}`}>
            <span>{pageLabel}</span>
            {typeof spread === 'number' && view === 'single' ? (
              <div className="flex gap-2">
                <button type="button" onClick={() => setSide('left')} className={`rounded-full px-3 py-1 ${side === 'left' ? 'bg-[#c4b8a5] text-[#1c1e22]' : 'border border-[#2c2f36]'}`}>Left page</button>
                <button type="button" onClick={() => setSide('right')} className={`rounded-full px-3 py-1 ${side === 'right' ? 'bg-[#c4b8a5] text-[#1c1e22]' : 'border border-[#2c2f36]'}`}>Calendar</button>
              </div>
            ) : null}
            <button type="button" onClick={exportActive} className="rounded-full border border-[#2c2f36] px-3 py-1">Download 4:5 PNG</button>
          </div>

          <div key={String(spread)} className={filmMode ? 'film-stage' : ''}>
            {spread === 'cover' || spread === 'ending' || (view === 'single' && !filmMode) ? (
              <div className="mx-auto max-w-[540px]">
                <PageScaler>{activePage()}</PageScaler>
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                <PageScaler>{renderLeft()}</PageScaler>
                <PageScaler>{renderRight()}</PageScaler>
              </div>
            )}
          </div>
        </div>

        <div ref={exportRef} style={{ position: 'fixed', left: -4000, top: 0, width: 1080, height: 1350 }}>
          {captureKey ? renderPageById(captureKey) : activePage()}
        </div>
      </div>

      {importOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-[#2c2f36] bg-[#1c1e22] p-5">
            <h2 className="serif text-3xl">Import a profile JSON</h2>
            <p className="mt-2 text-sm text-[#9a958c]">Paste a profile that follows schema.json. The magazine rebuilds from that data.</p>
            <textarea value={importText} onChange={(event) => setImportText(event.target.value)} className="mt-4 h-64 w-full rounded-xl border border-[#2c2f36] bg-[#141518] p-3 text-sm" />
            {importError ? <p className="mt-2 text-sm text-[#c98874]">{importError}</p> : null}
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setImportOpen(false)} className="rounded-full border border-[#2c2f36] px-4 py-2 text-sm">Close</button>
              <button
                type="button"
                className="rounded-full bg-[#c4b8a5] px-4 py-2 text-sm text-[#1c1e22]"
                onClick={() => {
                  try {
                    const next = parseProfileJson(importText)
                    onProfile(next)
                    setImportError('')
                    setImportOpen(false)
                    setEdits({ text: {}, images: {} })
                  } catch (error) {
                    setImportError(error instanceof Error ? error.message : 'Could not read that JSON.')
                  }
                }}
              >
                Load profile
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {imageTarget ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#2c2f36] bg-[#1c1e22] p-5">
            <h2 className="serif text-3xl">Replace image</h2>
            <input
              type="file"
              accept="image/*"
              className="mt-4 block w-full text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) return
                const reader = new FileReader()
                reader.onload = () => {
                  const result = reader.result
                  if (typeof result === 'string') {
                    setEdits((prev) => ({ ...prev, images: { ...prev.images, [imageTarget]: result } }))
                    setImageTarget(null)
                  }
                }
                reader.readAsDataURL(file)
              }}
            />
            <input
              value={imageUrl}
              onChange={(event) => { setImageUrl(event.target.value); setImageError('') }}
              placeholder="Or paste an image URL"
              className="mt-3 w-full rounded-xl border border-[#2c2f36] bg-[#141518] px-3 py-2 text-sm"
            />
            {imageError ? <p className="mt-2 text-sm text-[#c98874]">{imageError}</p> : null}
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => { setImageTarget(null); setImageError('') }} className="rounded-full border border-[#2c2f36] px-4 py-2 text-sm">Cancel</button>
              <button
                type="button"
                className="rounded-full bg-[#c4b8a5] px-4 py-2 text-sm text-[#1c1e22]"
                onClick={() => {
                  try {
                    const url = new URL(imageUrl)
                    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('bad')
                    setEdits((prev) => ({ ...prev, images: { ...prev.images, [imageTarget]: imageUrl } }))
                    setImageTarget(null)
                    setImageUrl('')
                  } catch {
                    setImageError('Use a full http or https image URL.')
                  }
                }}
              >
                Use URL
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {composerOpen ? (
        <Composer
          profile={profile}
          pageLabel={pageLabel}
          previewSrc={previewSrc}
          pages={pageOptions}
          selectedPages={selectedPages}
          previewPages={previewPages}
          onTogglePage={(id) => {
            const next = selectedPages.includes(id)
              ? selectedPages.filter((item) => item !== id)
              : [...selectedPages, id]
            const safe = next.length ? next : [id]
            setSelectedPages(safe)
            void captureSelected(safe)
          }}
          onClose={() => setComposerOpen(false)}
          onDownload={exportActive}
        />
      ) : null}
    </EditProvider>
  )
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { id: string; label: string }[]
}) {
  return (
    <label className="flex items-center gap-2 text-xs text-[#9a958c]">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="rounded-lg border border-[#2c2f36] bg-[#1c1e22] px-2 py-2 text-xs text-[#eceae4]">
        {options.map((option) => (
          <option key={option.id} value={option.id}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}

function NavChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className={`rounded-full px-3 py-1 text-xs ${active ? 'bg-[#c4b8a5] text-[#1c1e22]' : 'border border-[#2c2f36] text-[#9a958c]'}`}>
      {label}
    </button>
  )
}
