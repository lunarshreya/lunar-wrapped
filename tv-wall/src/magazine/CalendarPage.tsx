import { clipWords, displayPost, excerptCopy, firstWeekdayMonday, fmtNum, monthDays } from '../lib/format'
import type { CalendarVariant, MonthData, Palette, Profile } from '../types'
import { Img, T } from './Editable'

function paletteStyle(palette: Palette) {
  return {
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
    ['--sticky-c' as string]: palette.sticky_c,
    ['--calendar-bg' as string]: palette.calendar_bg,
    ['--accent-alt' as string]: palette.accent_alt,
  }
}

export function CalendarPage({
  profile,
  month,
  palette,
  mode,
}: {
  profile: Profile
  month: MonthData
  palette: Palette
  mode: CalendarVariant
}) {
  const year = profile.year
  const first = firstWeekdayMonday(year, month.month_num)
  const days = monthDays(year, month.month_num)
  const totalSlots = first + days
  const rows6 = totalSlots > 35
  const totalCells = rows6 ? 42 : 35
  const photoMap = new Map((month.photos ?? []).map((photo) => [photo.day, photo.path]))
  const snipMap = new Map((month.snippets ?? []).map((snip) => [snip.day, { ...snip, text: displayPost(snip.text) }]))
  const topPost = displayPost(month.top_post.text)
  const style = paletteStyle(palette)
  const badge = profile.is_example ? (
    <div className="example-ribbon">{profile.example_label || 'Example Profile'}</div>
  ) : null

  const header = (
    <div className="cal-header">
      <T as="h2" id={`cal.${month.month_num}.title`} text={month.name} className="cal-month-title" />
      <div className="cal-month-stats">
        <div>{month.posts} POSTS / {month.active_days} ACTIVE DAYS</div>
        <div>{fmtNum(month.views)} VIEWS / {fmtNum(month.likes)} LIKES</div>
      </div>
    </div>
  )

  if (mode === 'torn-paper-reveal') {
    const hero = [...photoMap.values()][0] || profile.identity.cover_photos?.[0] || ''
    return (
      <section className="mag-page cal-page" style={style} data-page={`cal-${month.month_num}`}>
        {badge}
        {header}
        <div className="torn-wrap">
          <div className="torn-mini-grid">
            {Array.from({ length: 35 }, (_, slot) => {
              const day = slot - first + 1
              if (day < 1 || day > days) return <div key={slot} className="torn-mini-cell" style={{ opacity: 0.25 }} />
              const hl = day === month.top_post.day || photoMap.has(day)
              const snip = snipMap.get(day)
              return (
                <div key={slot} className={`torn-mini-cell ${hl ? 'hl' : ''}`}>
                  <div className="mono" style={{ fontWeight: 600 }}>{day}</div>
                  {snip ? <T id={`cal.${month.month_num}.mini.${day}`} text={excerptCopy(snip.text, 22)} /> : null}
                </div>
              )
            })}
          </div>
          <div className="torn-peel-band">
            <svg className="torn-edge-svg" viewBox="0 0 1000 36" preserveAspectRatio="none">
              <polygon points="0,0 1000,0 1000,14 950,28 890,10 830,30 760,12 700,26 630,8 560,32 490,14 420,28 350,10 280,30 210,12 140,26 70,9 0,24" fill="var(--calendar-bg)" />
            </svg>
            {hero ? (
              <Img id={`cal.${month.month_num}.hero`} src={hero} alt={`${month.name} hero`} />
            ) : (
              <div style={{ padding: 72, color: 'var(--on-primary)' }}>
                <T id={`cal.${month.month_num}.heroquote`} text={`"${topPost}"`} className="serif" />
              </div>
            )}
            <div className="torn-caption-card">
              <div className="eyebrow" style={{ color: 'var(--primary)', marginBottom: 6 }}>HERO MOMENT / {month.name.toUpperCase()}</div>
              <T id={`cal.${month.month_num}.top`} text={clipWords(topPost, 120)} />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (mode === 'timeline-strip') {
    const weeks: [number, number][] = [[1, 7], [8, 14], [15, 21], [22, days]]
    return (
      <section className="mag-page cal-page" style={style} data-page={`cal-${month.month_num}`}>
        {badge}
        {header}
        <div className="timeline-list">
          {weeks.map(([d1, d2], index) => {
            const weekSnips = [...snipMap.entries()].filter(([day]) => day >= d1 && day <= d2).map(([, snip]) => snip.text)
            const weekPhoto = [...photoMap.entries()].find(([day]) => day >= d1 && day <= d2)?.[1]
            const headline = weekSnips[0] || (index === 1 ? clipWords(topPost, 64) : 'Quiet week off the timeline.')
            const sub = weekSnips[1] || `Days ${d1} to ${d2} in ${month.name}`
            return (
              <div key={d1} className={`tl-week ${index % 2 === 1 ? 'alt' : ''}`}>
                <div className="tl-week-label">WEEK 0{index + 1}<br /><span style={{ color: 'var(--ink-muted)', fontSize: 12 }}>{month.name.slice(0, 3).toUpperCase()} {d1}-{d2}</span></div>
                <div>
                  <T as="div" id={`cal.${month.month_num}.week.${index}.h`} text={headline} className="serif" />
                  <T as="div" id={`cal.${month.month_num}.week.${index}.s`} text={sub} />
                </div>
                {weekPhoto ? (
                  <div className="tl-thumb" style={{ padding: 0 }}>
                    <Img id={`cal.${month.month_num}.week.${index}.img`} src={weekPhoto} alt={`Week ${index + 1}`} />
                  </div>
                ) : (
                  <div className="tl-thumb"><div className="hand">week 0{index + 1}</div></div>
                )}
              </div>
            )
          })}
        </div>
        <div className="cal-footer-strip">
          <div className="cal-top-post"><strong>Top post</strong><T id={`cal.${month.month_num}.top`} text={clipWords(topPost, 120)} /></div>
        </div>
      </section>
    )
  }

  const fallback = [month.milestone, ...profile.highlights.mantras].filter(Boolean).map((line) => displayPost(line as string))
  const tones = ['tone-a', 'tone-b', 'tone-c']

  return (
    <section className="mag-page cal-page" style={style} data-page={`cal-${month.month_num}`}>
      {badge}
      {header}
      <div className="cal-dow">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label) => <div key={label}>{label}</div>)}
      </div>
      <div className={`cal-grid ${rows6 ? 'rows-6' : ''}`}>
        {Array.from({ length: totalCells }, (_, slot) => {
          const day = slot - first + 1
          if (day < 1 || day > days) return <div key={slot} className="cal-cell empty" />
          const photo = mode !== 'type-only' ? photoMap.get(day) : undefined
          const snip = snipMap.get(day)
          const top = month.top_post.day === day
          if (photo) {
            return (
              <div key={slot} className="cal-cell photo-cell">
                <Img id={`cal.${month.month_num}.photo.${day}`} src={photo} alt={`${month.name} ${day}`} />
                <div className="cal-day-num">{day}</div>
              </div>
            )
          }
          if (mode === 'photo-dense') {
            if (snip) {
              return (
                <div key={slot} className={`cal-cell ${top ? 'accent-cell' : 'filled-tint'}`}>
                  <div className="cal-day-num">{day}</div>
                  <div className="cal-snippet-box"><T id={`cal.${month.month_num}.snip.${day}`} text={excerptCopy(snip.text, 54)} /></div>
                </div>
              )
            }
            return <div key={slot} className="cal-cell"><div className="cal-day-num">{day}</div></div>
          }
          if (mode === 'hybrid-stickies') {
            if (snip) {
              if (top) {
                return (
                  <div key={slot} className="cal-cell accent-cell">
                    <div className="cal-day-num">{day}</div>
                    <div className="type-star">*</div>
                    <div className="cal-snippet-box"><T id={`cal.${month.month_num}.snip.${day}`} text={excerptCopy(snip.text, 50)} /></div>
                  </div>
                )
              }
              return (
                <div key={slot} className="cal-cell">
                  <div className="cal-day-num">{day}</div>
                  <div className={`sticky-note ${tones[day % 3]}`}>
                    <T id={`cal.${month.month_num}.snip.${day}`} text={excerptCopy(snip.text, 50)} className="sticky-hand" />
                  </div>
                </div>
              )
            }
            if (day % 6 === 0 && fallback.length) {
              const line = fallback[Math.floor(day / 6) % fallback.length]
              return (
                <div key={slot} className="cal-cell">
                  <div className="cal-day-num">{day}</div>
                  <div className={`sticky-note ${tones[(day + 1) % 3]}`}>
                    <T id={`cal.${month.month_num}.fb.${day}`} text={clipWords(line, 42)} className="sticky-hand" />
                  </div>
                </div>
              )
            }
            return <div key={slot} className="cal-cell"><div className="cal-day-num">{day}</div></div>
          }
          if (top) {
            return (
              <div key={slot} className="cal-cell accent-cell">
                <div className="cal-day-num">{day}</div>
                <div className="type-star">*</div>
                <div className="cal-snippet-box"><T id={`cal.${month.month_num}.snip.${day}`} text={excerptCopy(snip?.text || topPost, 54)} /></div>
              </div>
            )
          }
          if (snip) {
            if (snip.accent) {
              return (
                <div key={slot} className="cal-cell">
                  <div className="cal-day-num">{day}</div>
                  <div className={`sticky-note ${tones[day % 3]}`}>
                    <T id={`cal.${month.month_num}.snip.${day}`} text={excerptCopy(snip.text, 52)} className="sticky-hand" />
                  </div>
                </div>
              )
            }
            return (
              <div key={slot} className="cal-cell filled-tint">
                <div className="cal-day-num">{day}</div>
                <div className="cal-snippet-box"><T id={`cal.${month.month_num}.snip.${day}`} text={excerptCopy(snip.text, 52)} /></div>
              </div>
            )
          }
          return <div key={slot} className="cal-cell"><div className="cal-day-num">{day}</div></div>
        })}
      </div>
      <div className="cal-footer-strip">
        <div className="cal-top-post"><strong>Top post</strong><T id={`cal.${month.month_num}.top`} text={clipWords(topPost, 120)} /></div>
      </div>
    </section>
  )
}
