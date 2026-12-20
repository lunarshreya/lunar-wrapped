import { useMemo, useState } from 'react'
import { clipWords, fmtNum } from '../lib/format'
import type { Profile } from '../types'

export function Composer({
  profile,
  pageLabel,
  previewSrc,
  pages,
  selectedPages,
  previewPages,
  onTogglePage,
  onClose,
  onDownload,
}: {
  profile: Profile
  pageLabel: string
  previewSrc?: string
  pages: { id: string; label: string }[]
  selectedPages: string[]
  previewPages: { id: string; label: string; src: string }[]
  onTogglePage: (id: string) => void
  onClose: () => void
  onDownload: () => Promise<void>
}) {
  const suggestions = useMemo(() => {
    const viral = [...profile.months].sort((a, b) => b.views - a.views)[0]
    return [
      `${profile.identity.display_name} in 2026: ${fmtNum(profile.totals.posts)} posts, ${fmtNum(profile.totals.views)} views, and a year that still feels specific.`,
      `${viral.name} was the loud month. ${clipWords(viral.top_post.text, 140)}`,
      profile.highlights.signature_quote,
      `and that's a wraaaaap on 2026. See you on the feed in 2027.`,
    ]
  }, [profile])

  const [mode, setMode] = useState<'single' | 'thread'>('single')
  const [posts, setPosts] = useState<string[]>([suggestions[0]])
  const [copied, setCopied] = useState(false)

  const updatePost = (index: number, value: string) => {
    setPosts((prev) => prev.map((post, i) => (i === index ? value : post)))
  }

  const shareText = posts.join('\n\n')
  const intent = `https://x.com/intent/post?text=${encodeURIComponent(posts[0] ?? '')}`

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black/70 p-4">
      <div className="mx-auto grid max-w-6xl gap-4 rounded-2xl border border-[#2c2f36] bg-[#17181c] p-4 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <h2 className="serif text-3xl">Compose and Share</h2>
            <button type="button" onClick={onClose} className="rounded-full border border-[#2c2f36] px-3 py-1 text-sm">Close</button>
          </div>
          <p className="mt-2 text-sm text-[#9a958c]">Attached pages stay clean, with no handles or watermarks. Current view: {pageLabel}.</p>
          <div className="mt-3 flex max-h-28 flex-wrap gap-1 overflow-auto">
            {pages.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onTogglePage(item.id)}
                className={`rounded-full px-2 py-1 text-[11px] ${selectedPages.includes(item.id) ? 'bg-[#c4b8a5] text-[#1c1e22]' : 'border border-[#2c2f36] text-[#9a958c]'}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={() => { setMode('single'); setPosts([posts[0] ?? suggestions[0]]) }} className={`rounded-full px-3 py-1 text-sm ${mode === 'single' ? 'bg-[#c4b8a5] text-[#1c1e22]' : 'border border-[#2c2f36]'}`}>Single post</button>
            <button type="button" onClick={() => { setMode('thread'); setPosts((prev) => (prev.length > 1 ? prev : [prev[0] ?? suggestions[0], suggestions[1] || suggestions[0]])) }} className={`rounded-full px-3 py-1 text-sm ${mode === 'thread' ? 'bg-[#c4b8a5] text-[#1c1e22]' : 'border border-[#2c2f36]'}`}>Thread</button>
          </div>
          <div className="mt-4 space-y-3">
            {posts.map((post, index) => (
              <div key={index}>
                <textarea
                  value={post}
                  onChange={(event) => updatePost(index, event.target.value)}
                  className="h-28 w-full rounded-xl border border-[#2c2f36] bg-[#141518] p-3 text-sm"
                />
                <div className={`mt-1 text-right text-xs ${post.length > 280 ? 'text-[#c98874]' : 'text-[#9a958c]'}`}>{post.length} / 280</div>
              </div>
            ))}
          </div>
          {mode === 'thread' ? (
            <button type="button" onClick={() => setPosts((prev) => [...prev, ''])} className="mt-2 rounded-full border border-[#2c2f36] px-3 py-1 text-sm">Add post</button>
          ) : null}
          <div className="mt-4">
            <p className="text-xs uppercase tracking-[0.14em] text-[#9a958c]">Starter lines</p>
            <div className="mt-2 flex flex-col gap-2">
              {suggestions.map((line) => (
                <button key={line} type="button" onClick={() => updatePost(0, line)} className="rounded-xl border border-[#2c2f36] px-3 py-2 text-left text-sm text-[#eceae4]">
                  {line}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-full border border-[#2c2f36] px-4 py-2 text-sm"
              onClick={async () => {
                await navigator.clipboard.writeText(shareText)
                setCopied(true)
              }}
            >
              {copied ? 'Copied' : 'Copy text'}
            </button>
            <a href={intent} target="_blank" rel="noreferrer" className="rounded-full border border-[#2c2f36] px-4 py-2 text-sm">Open in X</a>
            <button type="button" onClick={() => void onDownload()} className="rounded-full bg-[#c4b8a5] px-4 py-2 text-sm text-[#1c1e22]">Download 4:5 PNG</button>
          </div>
        </div>
        <div className="rounded-2xl border border-[#2c2f36] bg-[#101114] p-4">
          <p className="mono text-xs tracking-[0.16em] text-[#9a958c]">FEED PREVIEW</p>
          <div className="mt-4 space-y-4">
            {posts.map((post, index) => (
              <article key={index} className="rounded-2xl border border-[#2c2f36] bg-[#1c1e22] p-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#2c2f36] text-sm">{profile.identity.display_name.slice(0, 1)}</div>
                  <div>
                    <div className="text-sm">{profile.identity.display_name}</div>
                    <div className="text-xs text-[#9a958c]">{profile.identity.role_line}</div>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{post}</p>
                <div className="mt-3 space-y-3">
                  {(previewPages.length ? previewPages : [{ id: 'current', label: pageLabel, src: previewSrc ?? '' }]).map((item) => (
                    <div key={item.id} className="aspect-[4/5] overflow-hidden rounded-xl border border-[#2c2f36] bg-[#141518]">
                      {item.src ? (
                        <img src={item.src} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="p-4">
                          <p className="serif text-3xl">2026 Wrapped</p>
                          <p className="mt-2 text-sm text-[#9a958c]">{item.label}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
