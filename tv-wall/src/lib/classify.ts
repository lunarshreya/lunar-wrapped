import { personaById } from '../data/catalog'
import type {
  CalendarVariant,
  CoverVariant,
  EndingVariant,
  MonthData,
  PaletteId,
  PersonaId,
  Profile,
} from '../types'
import { median } from './format'

export function withRelativeMonths(profile: Profile): Profile {
  const viewMedian = median(profile.months.map((month) => month.views))
  const postMedian = median(profile.months.map((month) => month.posts))
  const months: MonthData[] = profile.months.map((month) => ({
    ...month,
    is_viral: viewMedian > 0 ? month.views >= viewMedian * 1.8 : false,
    is_quiet: postMedian > 0 ? month.posts <= postMedian * 0.45 : false,
  }))
  return { ...profile, months }
}

export function classifyPersona(profile: Profile): PersonaId {
  const signals = profile.signals
  const bookmarkRatio =
    profile.totals.likes > 0 ? profile.totals.bookmarks / profile.totals.likes : 0
  const scores: Record<PersonaId, number> = {
    builder: 0,
    writer: 0,
    visual: 0,
    connector: 0,
    quiet: 0,
    operator: 0,
  }

  if (signals.media_ratio <= 0.18) scores.writer += 3
  if (bookmarkRatio >= 0.12) scores.writer += 1
  if (signals.media_ratio >= 0.62) scores.visual += 3
  if ((signals.travel_cities_count ?? 0) >= 3) scores.visual += 1
  if (signals.reply_ratio >= 0.45) scores.connector += 4
  if (signals.avg_active_days_per_month <= 12) scores.quiet += 3
  if ((signals.quiet_months_count ?? 0) >= 3) scores.quiet += 2
  if (
    (signals.collab_mentions ?? 0) >= 6 &&
    signals.avg_active_days_per_month >= 14
  ) {
    scores.operator += 3
  }
  if (
    (signals.launch_mentions ?? 0) >= 8 &&
    signals.avg_active_days_per_month >= 18 &&
    signals.media_ratio >= 0.35 &&
    signals.media_ratio <= 0.85
  ) {
    scores.builder += 3
  }
  if ((signals.launch_mentions ?? 0) > (signals.collab_mentions ?? 0)) {
    scores.builder += 1
  }

  const ranked = (Object.keys(scores) as PersonaId[]).sort(
    (a, b) => scores[b] - scores[a],
  )
  if (scores[ranked[0]] === 0) {
    if (signals.media_ratio >= 0.55) return 'visual'
    if (signals.media_ratio < 0.18) return 'writer'
    return 'builder'
  }
  return ranked[0]
}

export function routeCalendar(profile: Profile): CalendarVariant {
  const density = profile.signals.media_ratio
  const days = profile.signals.avg_active_days_per_month
  const hasHero = profile.months.some((month) => (month.photos?.length ?? 0) > 0)
  if (days < 12) return 'timeline-strip'
  if (density >= 0.55) return 'photo-dense'
  if (density >= 0.25 && density <= 0.65 && hasHero) return 'torn-paper-reveal'
  if (density >= 0.18) return 'hybrid-stickies'
  return 'type-only'
}

export function defaultSettings(
  profile: Profile,
  paletteId?: PaletteId,
): {
  personaId: PersonaId
  paletteId: PaletteId
  cover: CoverVariant
  calendar: CalendarVariant
  ending: EndingVariant
  hook: string
} {
  const personaId = classifyPersona(profile)
  const persona = personaById[personaId]
  return {
    personaId,
    paletteId: paletteId ?? persona.recommended_palette,
    cover: persona.preferred_cover,
    calendar: routeCalendar(profile),
    ending: persona.preferred_ending,
    hook: persona.cover_hooks[0],
  }
}

export function moduleForMonth(personaId: PersonaId, monthNum: number) {
  if (monthNum === 12) return 'letter_matrix' as const
  const modules = personaById[personaId].monthly_modules.filter(
    (id) => id !== 'letter_matrix',
  )
  return modules[(monthNum - 1) % modules.length]
}
