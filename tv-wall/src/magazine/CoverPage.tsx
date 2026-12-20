import { fmtNum, initials } from '../lib/format'
import type { CoverVariant, Palette, Profile } from '../types'
import { Img, T } from './Editable'

function Badge({ profile }: { profile: Profile }) {
  if (!profile.is_example) return null
  return <div className="example-ribbon">{profile.example_label || 'Example Profile'}</div>
}

export function CoverPage({
  profile,
  palette,
  cover,
  hook,
}: {
  profile: Profile
  palette: Palette
  cover: CoverVariant
  hook: string
}) {
  const ident = profile.identity
  const totals = profile.totals
  const year = profile.year
  const photos = ident.cover_photos ?? []
  const portrait = ident.portrait_path || photos[0] || ''
  const tags = ident.wireframe_tags?.length
    ? ident.wireframe_tags
    : [
        `${fmtNum(totals.posts)} posts`,
        `${fmtNum(totals.views)} views`,
        `${totals.active_days} active days`,
        ident.location,
      ]

  const style = {
    ['--primary' as string]: palette.primary,
    ['--primary-deep' as string]: palette.primary_deep,
    ['--paper' as string]: palette.paper,
    ['--paper-alt' as string]: palette.paper_alt,
    ['--ink' as string]: palette.ink,
    ['--ink-muted' as string]: palette.ink_muted,
    ['--border' as string]: palette.border,
    ['--on-primary' as string]: palette.on_primary,
    ['--sticky-a' as string]: palette.sticky_a,
    ['--sticky-b' as string]: palette.sticky_b,
  }

  if (cover === 'portrait-wireframe') {
    return (
      <section className="mag-page surface-primary cover-portrait" style={style} data-page="cover">
        <Badge profile={profile} />
        <div>
          <T as="h1" id="cover.hook" text={hook} className="hook-title" />
          <div className="hook-sub">{year}</div>
        </div>
        <div className="wireframe-stage">
          <div className="wireframe-grid-bg" />
          <div className="portrait-frame">
            {portrait ? (
              <Img id="cover.portrait" src={portrait} alt={ident.display_name} />
            ) : (
              <div className="portrait-monogram">{initials(ident.display_name)}</div>
            )}
          </div>
          {tags.slice(0, 5).map((tag, index) => (
            <div key={tag} className={`wf-tag t${index}`}>
              <T id={`cover.tag.${index}`} text={tag} />
            </div>
          ))}
        </div>
        <div className="cover-bottom-bar">
          <div>
            <T as="div" id="cover.name" text={ident.display_name} className="cover-name" />
            <T as="div" id="cover.role" text={ident.role_line} className="cover-role" />
          </div>
          <T id="cover.location" text={ident.location} className="eyebrow" />
        </div>
      </section>
    )
  }

  if (cover === 'editorial-type') {
    return (
      <section className="mag-page cover-type" style={style} data-page="cover">
        <Badge profile={profile} />
        <div>
          <div className="type-rule-top">
            <T id="cover.name" text={ident.display_name} className="eyebrow" />
            <span className="eyebrow">{year}</span>
          </div>
          <T as="h1" id="cover.hook" text={hook} className="big-headline" />
          <div className="quote-card">
            <T id="cover.quote" text={`"${profile.highlights.signature_quote}"`} />
          </div>
        </div>
        <div>
          <div className="type-stats">
            <div><div className="ts-num">{fmtNum(totals.posts)}</div><div className="ts-lbl">Original posts</div></div>
            <div><div className="ts-num">{fmtNum(totals.views)}</div><div className="ts-lbl">Total views</div></div>
            <div><div className="ts-num">{fmtNum(totals.bookmarks)}</div><div className="ts-lbl">Bookmarks saved</div></div>
          </div>
          <div className="cover-bottom-bar" style={{ borderColor: 'var(--border)', marginTop: 24 }}>
            <div>
              <T as="div" id="cover.name2" text={ident.display_name} className="cover-name" />
              <T as="div" id="cover.role2" text={ident.role_line} className="cover-role" />
            </div>
            <T id="cover.location" text={ident.location} className="eyebrow" />
          </div>
        </div>
      </section>
    )
  }

  if (cover === 'archive-folder') {
    const mantras = profile.highlights.mantras
    return (
      <section className="mag-page cover-folder" style={style} data-page="cover">
        <Badge profile={profile} />
        <div className="folder-peek-row">
          {['left', 'mid', 'right'].map((pos, index) => (
            <div key={pos} className={`peek-card ${pos}`}>
              {photos[index] ? (
                <Img id={`cover.peek.${index}`} src={photos[index]} alt={`Frame ${index + 1}`} />
              ) : (
                <div className="peek-text-body">
                  <T id={`cover.peeknote.${index}`} text={`"${mantras[index % mantras.length]}"`} />
                </div>
              )}
              <T as="div" id={`cover.peekcap.${index}`} text={`frame 0${index + 1}`} className="peek-cap" />
            </div>
          ))}
        </div>
        <div className="folder-body">
          <div className="folder-tab">{year} ARCHIVE / {ident.display_name}</div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 18 }}>{year}</div>
            <T as="h1" id="cover.hook" text={hook} className="folder-hook" />
          </div>
          <div className="folder-meta-grid">
            <div><div className="wt-num">{fmtNum(totals.posts)}</div><div className="wt-lbl">Posts logged</div></div>
            <div><div className="wt-num">{fmtNum(totals.views)}</div><div className="wt-lbl">Feed views</div></div>
            <div><div className="wt-num">{totals.active_days}</div><div className="wt-lbl">Active days</div></div>
          </div>
        </div>
      </section>
    )
  }

  if (cover === 'split-spotlight') {
    const words = hook.split(' ')
    const half = Math.max(1, Math.floor(words.length / 2))
    const hero = photos[1] || photos[0] || portrait
    return (
      <section className="mag-page cover-split" style={style} data-page="cover">
        <Badge profile={profile} />
        <div className="split-left">
          <div className="eyebrow">{year}</div>
          <h1 className="split-hook">
            <T id="cover.hook.a" text={words.slice(0, half).join(' ')} />
            <span className="indent">
              <T id="cover.hook.b" text={words.slice(half).join(' ')} />
            </span>
          </h1>
          <div>
            <T as="div" id="cover.name" text={ident.display_name} className="cover-name" />
            <T as="div" id="cover.role" text={ident.role_line} className="cover-role" />
            <T as="div" id="cover.location" text={ident.location} className="eyebrow" />
          </div>
        </div>
        <div className="split-right">
          {hero ? (
            <Img id="cover.hero" src={hero} alt={ident.display_name} />
          ) : (
            <div style={{ padding: 58, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div className="eyebrow">{year} NOTES</div>
              <T as="div" id="cover.quote" text={`"${profile.highlights.signature_quote}"`} className="serif" />
              <div className="eyebrow">{fmtNum(totals.posts)} POSTS / {fmtNum(totals.views)} VIEWS</div>
            </div>
          )}
        </div>
      </section>
    )
  }

  if (cover === 'scrapbook-pinned') {
    const hero = photos[2] || photos[0] || portrait
    const mantra = profile.highlights.mantras[0] || profile.highlights.signature_quote
    return (
      <section className="mag-page cover-scrapbook" style={style} data-page="cover">
        <Badge profile={profile} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <T id="cover.name" text={ident.display_name} className="eyebrow" />
          <span className="eyebrow">{year}</span>
        </div>
        <div className="scrap-stage">
          <div className="polaroid-main">
            <div className="polaroid-tape" />
            {hero ? (
              <Img id="cover.polaroid" src={hero} alt={ident.display_name} />
            ) : (
              <div style={{ height: 540, background: 'var(--primary)', color: 'var(--on-primary)', padding: 42, display: 'flex', alignItems: 'center' }}>
                <T id="cover.mantra" text={`"${mantra}"`} className="serif" />
              </div>
            )}
            <T as="div" id="cover.hook" text={hook} className="hand" />
          </div>
          <div className="scrap-pin-note">
            <div className="scrap-pin-dot" />
            <T as="div" id="cover.pin" text={`"${mantra}"`} className="hand" />
            <div className="eyebrow" style={{ marginTop: 12 }}>{fmtNum(totals.posts)} POSTS</div>
          </div>
        </div>
        <div className="cover-bottom-bar" style={{ borderColor: 'var(--border)' }}>
          <div>
            <T as="div" id="cover.name2" text={ident.display_name} className="cover-name" />
            <T as="div" id="cover.role" text={ident.role_line} className="cover-role" />
          </div>
          <T id="cover.location" text={ident.location} className="eyebrow" />
        </div>
      </section>
    )
  }

  return (
    <section className="mag-page cover-collage" style={style} data-page="cover">
      <Badge profile={profile} />
      <div className="collage-grid">
        {[0, 1, 2, 3].map((index) =>
          photos[index] ? (
            <div key={index} className="collage-cell">
              <Img id={`cover.collage.${index}`} src={photos[index]} alt={`Collage ${index + 1}`} />
            </div>
          ) : (
            <div key={index} className="collage-cell text-tile">
              <div className="eyebrow">NOTE 0{index + 1}</div>
              <T as="div" id={`cover.note.${index}`} text={`"${profile.highlights.mantras[index % profile.highlights.mantras.length]}"`} className="serif" />
              <div className="eyebrow">{year}</div>
            </div>
          ),
        )}
        <div className="collage-placard">
          <T as="h1" id="cover.hook" text={hook} />
          <div className="pl-sub eyebrow" style={{ marginTop: 16 }}>{ident.display_name} / {year}</div>
        </div>
      </div>
    </section>
  )
}
