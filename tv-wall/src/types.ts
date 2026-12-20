export type PaletteId =
  | 'indigo-white'
  | 'burgundy-cream'
  | 'charcoal-stone'
  | 'olive-paper'
  | 'terracotta-linen'
  | 'plum-mist'

export type PersonaId =
  | 'builder'
  | 'writer'
  | 'visual'
  | 'connector'
  | 'quiet'
  | 'operator'

export type CoverVariant =
  | 'portrait-wireframe'
  | 'editorial-type'
  | 'archive-folder'
  | 'photo-collage'
  | 'split-spotlight'
  | 'scrapbook-pinned'

export type CalendarVariant =
  | 'photo-dense'
  | 'hybrid-stickies'
  | 'type-only'
  | 'torn-paper-reveal'
  | 'timeline-strip'

export type EndingVariant =
  | 'wrap-collage'
  | 'receipt-ledger'
  | 'postcard-signoff'
  | 'typographic-poster'

export type ModuleId =
  | 'meet_intro'
  | 'narratives_backed'
  | 'viral_spike'
  | 'mantras_oneliners'
  | 'tribe_vouched'
  | 'silent_supporters'
  | 'offscreen_grass'
  | 'travel_route'
  | 'reasons_follow'
  | 'jigsaw_quote'
  | 'opinionated_month'
  | 'brand_collabs'
  | 'letter_matrix'

export type ChannelKind = 'company' | 'creator'

export interface Palette {
  id: PaletteId
  name: string
  tagline: string
  primary: string
  primary_deep: string
  primary_soft: string
  paper: string
  paper_alt: string
  ink: string
  ink_muted: string
  sticky_a: string
  sticky_b: string
  sticky_c: string
  accent_alt: string
  border: string
  on_primary: string
  calendar_bg: string
}

export interface Persona {
  id: PersonaId
  name: string
  subtitle: string
  description: string
  preferred_cover: CoverVariant
  preferred_calendar: CalendarVariant
  recommended_palette: PaletteId
  cover_hooks: string[]
  monthly_modules: ModuleId[]
  preferred_ending: EndingVariant
}

export interface MonthPhoto {
  day: number
  path: string
  caption?: string
}

export interface MonthSnippet {
  day: number
  text: string
  accent?: boolean
}

export interface MonthData {
  month_num: number
  name: string
  posts: number
  active_days: number
  media_days: number
  views: number
  likes: number
  is_viral?: boolean
  is_quiet?: boolean
  milestone?: string
  top_post: {
    text: string
    views?: number
    likes?: number
    day?: number
  }
  snippets?: MonthSnippet[]
  photos?: MonthPhoto[]
}

export interface Profile {
  is_example?: boolean
  example_label?: string
  year: number
  identity: {
    display_name: string
    first_name?: string
    role_line: string
    location: string
    bio_short: string
    portrait_path?: string | null
    cover_photos?: string[]
    wireframe_tags?: string[]
  }
  totals: {
    posts: number
    views: number
    likes: number
    replies: number
    bookmarks: number
    active_days: number
    media_days: number
    photos_count?: number
  }
  signals: {
    media_ratio: number
    reply_ratio: number
    avg_active_days_per_month: number
    max_viral_multiplier: number
    launch_mentions?: number
    collab_mentions?: number
    travel_cities_count?: number
    quiet_months_count?: number
  }
  highlights: {
    narratives: { title: string; detail: string; posts_count?: number }[]
    mantras: string[]
    tribe: { name: string; note: string }[]
    silent_supporters: { label: string; detail: string }[]
    brands_collabs?: { name: string; moment: string }[]
    travel_stops?: { place: string; month: string; note?: string }[]
    reasons_to_follow: string[]
    hot_takes?: string[]
    signature_quote: string
    offscreen_note?: {
      month?: string
      headline?: string
      detail?: string
      screen_time_label?: string
    }
  }
  matrix: {
    words: string[]
    numbers: string[]
  }
  months: MonthData[]
}

export interface Channel {
  id: string
  number: number
  kind: ChannelKind
  featured: boolean
  paletteId: PaletteId
  profile: Profile
}

export interface MagazineSettings {
  personaId: PersonaId
  paletteId: PaletteId
  cover: CoverVariant
  calendar: CalendarVariant
  ending: EndingVariant
  hook: string
}

export type SpreadId = 'cover' | 'ending' | number

export interface EditState {
  text: Record<string, string>
  images: Record<string, string>
}
