import { fmtNum } from '../lib/format'
import type { EndingVariant, Palette, Profile } from '../types'
import { Img, T } from './Editable'

function styleFrom(palette: Palette) {
  return {
    ['--primary' as string]: palette.primary,
    ['--primary-deep' as string]: palette.primary_deep,
    ['--paper' as string]: palette.paper,
    ['--paper-alt' as string]: palette.paper_alt,
    ['--ink' as string]: palette.ink,
    ['--ink-muted' as string]: palette.ink_muted,
    ['--border' as string]: palette.border,
    ['--on-primary' as string]: palette.on_primary,
  }
}

export function EndingPage({
  profile,
  palette,
  ending,
}: {
  profile: Profile
  palette: Palette
  ending: EndingVariant
}) {
  const ident = profile.identity
  const totals = profile.totals
  const year = profile.year
  const style = styleFrom(palette)
  const badge = profile.is_example ? (
    <div className="example-ribbon">{profile.example_label || 'Example Profile'}</div>
  ) : null

  if (ending === 'receipt-ledger') {
    const words = profile.matrix.words.slice(0, 5).join(' / ')
    return (
      <section className="mag-page ending-receipt" style={style} data-page="ending">
        {badge}
        <div className="receipt-sheet">
          <div style={{ textAlign: 'center', borderBottom: '2px solid var(--ink)', paddingBottom: 22, marginBottom: 22 }}>
            <div className="eyebrow">{year} YEAR-END LEDGER</div>
            <T as="div" id="end.hook" text="and that's a wraaaaap" className="serif" />
            <div className="mono" style={{ marginTop: 8 }}>{ident.display_name.toUpperCase()}</div>
          </div>
          <div className="receipt-row"><span>ORIGINAL POSTS</span><strong>{fmtNum(totals.posts)}</strong></div>
          <div className="receipt-row"><span>TOTAL FEED VIEWS</span><strong>{fmtNum(totals.views)}</strong></div>
          <div className="receipt-row"><span>LIKES RECEIVED</span><strong>{fmtNum(totals.likes)}</strong></div>
          <div className="receipt-row"><span>BOOKMARKS SAVED</span><strong>{fmtNum(totals.bookmarks)}</strong></div>
          <div className="receipt-row"><span>ACTIVE DAYS LOGGED</span><strong>{totals.active_days} / 365</strong></div>
          <div className="receipt-row"><span>TOP WORDS</span><strong>{words}</strong></div>
          <div style={{ marginTop: 34, textAlign: 'center' }}>
            <T as="div" id="end.sign" text={`see you on the feed in ${year + 1}.`} className="serif" />
            <div className="eyebrow" style={{ marginTop: 10 }}>PAID IN FULL / {year}</div>
          </div>
        </div>
      </section>
    )
  }

  if (ending === 'postcard-signoff') {
    const mantra = profile.highlights.mantras[0] || profile.highlights.signature_quote
    return (
      <section className="mag-page ending-postcard" style={style} data-page="ending">
        {badge}
        <div className="postcard-frame">
          <div className="postcard-left">
            <div className="eyebrow">POSTCARD FROM {year}</div>
            <div>
              <T as="div" id="end.hook" text="and that's a wraaaaap" className="serif" />
              <T as="div" id="end.mantra" text={`"${mantra}"`} className="serif" />
            </div>
            <T as="div" id="end.sign" text={`see you on the feed in ${year + 1}, ${ident.first_name || ident.display_name}`} className="hand" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div className="postcard-stamp"><div>{year}</div><div style={{ fontSize: 12, marginTop: 4 }}>AIR MAIL</div></div>
            <div>
              <div className="receipt-row" style={{ fontSize: 16 }}><span>POSTS</span><strong>{fmtNum(totals.posts)}</strong></div>
              <div className="receipt-row" style={{ fontSize: 16 }}><span>VIEWS</span><strong>{fmtNum(totals.views)}</strong></div>
              <div className="receipt-row" style={{ fontSize: 16 }}><span>LIKES</span><strong>{fmtNum(totals.likes)}</strong></div>
              <div className="receipt-row" style={{ fontSize: 16 }}><span>DAYS</span><strong>{totals.active_days}</strong></div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (ending === 'typographic-poster') {
    const top3 = profile.matrix.words.slice(0, 3)
    return (
      <section className="mag-page ending-poster" style={style} data-page="ending">
        {badge}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1.5px solid var(--ink)', paddingBottom: 16 }}>
          <div className="eyebrow">{ident.display_name.toUpperCase()}</div>
          <div className="eyebrow">{year} TOTALS</div>
        </div>
        <div>
          <T as="h2" id="end.hook" text="and that's a wraaaaap" className="serif" />
          <div className="poster-words" style={{ marginTop: 34 }}>
            {top3.map((word) => <div key={word} className="poster-word-pill">{word}</div>)}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '34px 0' }}>
          <div><div className="serif" style={{ fontSize: 86, color: 'var(--primary)' }}>{fmtNum(totals.views)}</div><div className="eyebrow">TOTAL VIEWS</div></div>
          <div><div className="serif" style={{ fontSize: 86, color: 'var(--primary)' }}>{fmtNum(totals.posts)}</div><div className="eyebrow">ORIGINAL POSTS</div></div>
          <div><div className="serif" style={{ fontSize: 86 }}>{fmtNum(totals.bookmarks)}</div><div className="eyebrow">BOOKMARKS</div></div>
          <div><div className="serif" style={{ fontSize: 86 }}>{totals.active_days}</div><div className="eyebrow">ACTIVE DAYS</div></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <T as="div" id="end.sign" text={`see you on the feed in ${year + 1}.`} className="serif" />
          <div className="eyebrow">{year} to {year + 1}</div>
        </div>
      </section>
    )
  }

  const photos = ident.cover_photos ?? []
  return (
    <section className="mag-page surface-primary mod-page" style={style} data-page="ending">
      {badge}
      <div>
        <div className="mod-top"><div className="eyebrow">{ident.display_name.toUpperCase()}</div><div className="eyebrow">{year}</div></div>
        <T as="h2" id="end.hook" text="and that's a wraaaaap" className="mod-title" />
      </div>
      <div className="mod-body">
        <div className="wrap-collage-5">
          {[0, 1, 2, 3, 4].map((index) => (
            <div key={index} className={`wc-item ${index === 0 ? 'tall' : ''}`}>
              {photos[index] ? (
                <Img id={`end.photo.${index}`} src={photos[index]} alt={`Memory ${index + 1}`} />
              ) : (
                <div style={{ padding: 24, display: 'flex', alignItems: 'center', height: '100%' }}>
                  <T id={`end.note.${index}`} text={`"${profile.highlights.mantras[index % profile.highlights.mantras.length]}"`} className="serif" />
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="wrap-totals">
          <div><div className="wt-num">{fmtNum(totals.posts)}</div><div className="wt-lbl">Posts</div></div>
          <div><div className="wt-num">{fmtNum(totals.views)}</div><div className="wt-lbl">Views</div></div>
          <div><div className="wt-num">{fmtNum(totals.likes)}</div><div className="wt-lbl">Likes</div></div>
          <div><div className="wt-num">{totals.active_days}</div><div className="wt-lbl">Active days</div></div>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <T as="div" id="end.sign" text={`see you on the feed in ${year + 1}.`} className="serif" />
        <div className="eyebrow">{year} to {year + 1}</div>
      </div>
    </section>
  )
}
