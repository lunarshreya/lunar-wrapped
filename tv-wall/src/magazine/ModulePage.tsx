import type { ReactNode } from 'react'
import { displayPost, fmtNum } from '../lib/format'
import { buildLetterMatrix } from '../lib/matrix'
import type { ModuleId, MonthData, Palette, Persona, Profile } from '../types'
import { T } from './Editable'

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
    ['--accent-alt' as string]: palette.accent_alt,
    ['--sticky-a' as string]: palette.sticky_a,
  }
}

export function ModulePage({
  profile,
  month,
  persona,
  palette,
  moduleId,
}: {
  profile: Profile
  month: MonthData
  persona: Persona
  palette: Palette
  moduleId: ModuleId
}) {
  const ident = profile.identity
  const hi = profile.highlights
  const totals = profile.totals
  const year = profile.year
  const style = styleFrom(palette)
  const badge = profile.is_example ? (
    <div className="example-ribbon">{profile.example_label || 'Example Profile'}</div>
  ) : null
  const prefix = `mod.${month.month_num}`

  const shell = (surface: string, title: string, lead: string | null, body: ReactNode) => (
    <section className={`mag-page mod-page ${surface}`} style={style} data-page={`mod-${month.month_num}`}>
      {badge}
      <div>
        <div className="mod-top">
          <div className="eyebrow">{month.name.toUpperCase()} {year}</div>
          <div className="eyebrow">{persona.name.toUpperCase()}</div>
        </div>
        <T as="h2" id={`${prefix}.title`} text={title} className="mod-title" />
        {lead ? <T as="p" id={`${prefix}.lead`} text={lead} className="mod-lead" /> : null}
      </div>
      <div className="mod-body">{body}</div>
    </section>
  )

  if (moduleId === 'meet_intro') {
    return shell('', `meet ${(ident.first_name || ident.display_name).toLowerCase()}`, ident.bio_short, (
      <>
        <div className="mod-card">
          <div className="eyebrow" style={{ marginBottom: 10 }}>THE VOICE IN ONE LINE</div>
          <T as="div" id={`${prefix}.quote`} text={`"${hi.signature_quote}"`} className="mod-card-title" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <div className="mod-card">
            <div className="eyebrow">BASE</div>
            <T as="div" id={`${prefix}.loc`} text={ident.location} className="mod-card-title" />
            <T as="div" id={`${prefix}.role`} text={ident.role_line} className="mod-card-text" />
          </div>
          <div className="mod-card">
            <div className="eyebrow">2026 RHYTHM</div>
            <div className="mod-card-title">{totals.active_days} active days</div>
            <div className="mod-card-text">{fmtNum(totals.posts)} posts and {fmtNum(totals.views)} views across the year.</div>
          </div>
        </div>
      </>
    ))
  }

  if (moduleId === 'narratives_backed') {
    return shell('', 'narratives you backed', `The recurring ideas you kept returning to across the timeline in ${year}.`, (
      <>
        {hi.narratives.slice(0, 3).map((item, index) => (
          <div key={item.title} className="mod-card">
            <div className="eyebrow" style={{ marginBottom: 8 }}>NARRATIVE 0{index + 1} / {item.posts_count ?? index + 1} posts</div>
            <T as="div" id={`${prefix}.n.${index}.t`} text={item.title} className="mod-card-title" />
            <T as="div" id={`${prefix}.n.${index}.d`} text={item.detail} className="mod-card-text" />
          </div>
        ))}
      </>
    ))
  }

  if (moduleId === 'viral_spike') {
    const viral = [...profile.months].sort((a, b) => b.views - a.views)[0]
    return shell('surface-primary', 'the month the feed lit up', `${viral.name} hit ${fmtNum(viral.views)} views, your biggest spike of ${year}.`, (
      <>
        <div className="mod-card" style={{ padding: 38 }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>TOP POST ({viral.name.toUpperCase()} {viral.top_post.day ?? ''})</div>
          <T as="div" id={`${prefix}.viral`} text={`"${displayPost(viral.top_post.text)}"`} className="serif" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
          <div className="mod-card"><div className="wt-num">{fmtNum(viral.views)}</div><div className="wt-lbl">Month views</div></div>
          <div className="mod-card"><div className="wt-num">{fmtNum(viral.likes)}</div><div className="wt-lbl">Month likes</div></div>
          <div className="mod-card"><div className="wt-num">{profile.signals.max_viral_multiplier}x</div><div className="wt-lbl">Above median</div></div>
        </div>
      </>
    ))
  }

  if (moduleId === 'mantras_oneliners') {
    return shell('', 'mantras and one-liners', `Short lines from your ${year} posts that summed up how you operate.`, (
      <>
        {hi.mantras.slice(0, 5).map((line, index) => (
          <div key={line} className="mod-card" style={{ padding: '20px 26px', display: 'flex', gap: 18, alignItems: 'baseline' }}>
            <div className="mono" style={{ fontSize: 15, opacity: 0.6 }}>0{index + 1}</div>
            <T as="div" id={`${prefix}.m.${index}`} text={`"${line}"`} className="serif" />
          </div>
        ))}
      </>
    ))
  }

  if (moduleId === 'tribe_vouched') {
    return shell('', 'your tribe and people who stayed', 'The rooms, teams, and collaborators you vouched for all year.', (
      <>
        {hi.tribe.slice(0, 4).map((item, index) => (
          <div key={item.name} className="mod-card">
            <T as="div" id={`${prefix}.tr.${index}.n`} text={item.name} className="mod-card-title" />
            <T as="div" id={`${prefix}.tr.${index}.d`} text={item.note} className="mod-card-text" />
          </div>
        ))}
      </>
    ))
  }

  if (moduleId === 'silent_supporters') {
    return shell('surface-alt', 'silent supporters', 'The readers who bookmarked, forwarded, and built with your notes without always replying.', (
      <>
        {hi.silent_supporters.slice(0, 3).map((item, index) => (
          <div key={item.label} className="mod-card">
            <T as="div" id={`${prefix}.ss.${index}.l`} text={item.label} className="mod-card-title" />
            <T as="div" id={`${prefix}.ss.${index}.d`} text={item.detail} className="mod-card-text" />
          </div>
        ))}
      </>
    ))
  }

  if (moduleId === 'offscreen_grass') {
    const off = hi.offscreen_note || {
      month: month.name,
      headline: 'Time to step outside',
      detail: 'Stepped back from the timeline to recharge and live offline.',
      screen_time_label: `${month.active_days} active days`,
    }
    return shell('surface-alt', 'month you touched grass', off.headline || '', (
      <div className="mod-card" style={{ width: '100%', maxWidth: 780, padding: 42, transform: 'rotate(-1.2deg)', position: 'relative', margin: '0 auto' }}>
        <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', width: 150, height: 28, background: 'rgba(59,75,140,0.22)' }} />
        <div className="eyebrow" style={{ marginBottom: 14 }}>SCREEN TIME NOTE / {(off.month || month.name).toUpperCase()}</div>
        <T as="div" id={`${prefix}.off.label`} text={off.screen_time_label || ''} className="serif" />
        <T as="div" id={`${prefix}.off.detail`} text={off.detail || ''} className="mod-card-text" />
        <div className="hand" style={{ fontSize: 32, marginTop: 24 }}>best ideas happened away from the feed</div>
      </div>
    ))
  }

  if (moduleId === 'travel_route') {
    const stops = hi.travel_stops ?? []
    return shell('', 'places to go...', `Cities and chapters stamped across your ${year} posts.`, (
      <>
        {stops.slice(0, 5).map((stop, index) => (
          <div key={stop.place} style={{ display: 'flex', gap: 22, padding: '18px 0', borderBottom: '1px solid var(--border)' }}>
            <div className="mono" style={{ fontSize: 15, padding: '6px 12px', background: 'var(--primary)', color: 'var(--on-primary)', borderRadius: 999 }}>0{index + 1}</div>
            <div style={{ flex: 1 }}>
              <T as="div" id={`${prefix}.tv.${index}.p`} text={stop.place} className="serif" />
              <T as="div" id={`${prefix}.tv.${index}.n`} text={stop.note || ''} />
            </div>
            <div className="eyebrow">{stop.month}</div>
          </div>
        ))}
      </>
    ))
  }

  if (moduleId === 'reasons_follow') {
    return shell('', 'reasons to follow', `What people actually showed up on your timeline for in ${year}.`, (
      <>
        {hi.reasons_to_follow.slice(0, 4).map((reason, index) => (
          <div key={reason} className="mod-card" style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <div className="serif" style={{ fontSize: 48, color: 'var(--primary)' }}>0{index + 1}</div>
            <T as="div" id={`${prefix}.rf.${index}`} text={reason} className="mod-card-text" />
          </div>
        ))}
      </>
    ))
  }

  if (moduleId === 'jigsaw_quote') {
    const words = hi.signature_quote.split(' ')
    const mid = Math.floor(words.length / 2)
    return shell('surface-primary', 'words to keep', null, (
      <>
        <div className="mod-card" style={{ transform: 'rotate(-1.5deg)', padding: 38, background: 'var(--paper)', color: 'var(--ink)' }}>
          <T as="div" id={`${prefix}.j1`} text={`"${words.slice(0, mid).join(' ')}`} className="serif" />
        </div>
        <div className="mod-card" style={{ transform: 'rotate(1.3deg)', padding: 38, background: 'var(--paper-alt)', color: 'var(--ink)', marginLeft: 52 }}>
          <T as="div" id={`${prefix}.j2`} text={`${words.slice(mid).join(' ')}"`} className="serif" />
        </div>
      </>
    ))
  }

  if (moduleId === 'opinionated_month') {
    return shell('', 'strong opinions, plainly said', 'The month your replies sparked the sharpest debates.', (
      <>
        {(hi.hot_takes ?? []).slice(0, 3).map((take, index) => (
          <div key={take} className="mod-card">
            <div className="eyebrow" style={{ marginBottom: 8 }}>TAKE 0{index + 1}</div>
            <T as="div" id={`${prefix}.ht.${index}`} text={`"${take}"`} className="serif" />
          </div>
        ))}
      </>
    ))
  }

  if (moduleId === 'brand_collabs') {
    return shell('', 'projects and brands', `Launches, teams, and collaborations that shaped your ${year}.`, (
      <>
        {(hi.brands_collabs ?? []).slice(0, 4).map((item, index) => (
          <div key={item.name} className="mod-card">
            <T as="div" id={`${prefix}.bc.${index}.n`} text={item.name} className="mod-card-title" />
            <T as="div" id={`${prefix}.bc.${index}.m`} text={item.moment} className="mod-card-text" />
          </div>
        ))}
      </>
    ))
  }

  const { grid, highlight } = buildLetterMatrix(profile.matrix.words, profile.matrix.numbers)
  return shell('surface-alt', 'your year in letters', `Your most-used ${year} words and milestone numbers highlighted inside the full grid.`, (
    <>
      <div className="matrix-grid">
        {grid.flatMap((row, r) =>
          row.map((cell, c) => (
            <div key={`${r}-${c}`} className={`mx-cell ${highlight[r][c]}`}>{cell}</div>
          )),
        )}
      </div>
      <div className="matrix-legend">
        {profile.matrix.words.slice(0, 7).map((word) => <span key={word} className="mx-chip">{word}</span>)}
        {profile.matrix.numbers.slice(0, 6).map((num) => <span key={num} className="mx-chip num">{num}</span>)}
      </div>
    </>
  ))
}
