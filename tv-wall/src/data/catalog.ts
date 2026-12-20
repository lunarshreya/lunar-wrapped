import palettesJson from './palettes.json'
import personasJson from './personas.json'
import type { Palette, PaletteId, Persona, PersonaId } from '../types'

export const palettes = palettesJson.palettes as Palette[]
export const personas = personasJson.personas as Persona[]

export const paletteById = Object.fromEntries(
  palettes.map((palette) => [palette.id, palette]),
) as Record<PaletteId, Palette>

export const personaById = Object.fromEntries(
  personas.map((persona) => [persona.id, persona]),
) as Record<PersonaId, Persona>

export const COVER_OPTIONS = [
  { id: 'portrait-wireframe', label: 'Portrait Wireframe' },
  { id: 'editorial-type', label: 'Editorial Type' },
  { id: 'archive-folder', label: 'Archive Folder' },
  { id: 'photo-collage', label: 'Photo Collage' },
  { id: 'split-spotlight', label: 'Split Spotlight' },
  { id: 'scrapbook-pinned', label: 'Scrapbook Pinned' },
] as const

export const CALENDAR_OPTIONS = [
  { id: 'photo-dense', label: 'Photo Dense' },
  { id: 'hybrid-stickies', label: 'Hybrid Stickies' },
  { id: 'type-only', label: 'Type Only' },
  { id: 'torn-paper-reveal', label: 'Torn Paper Reveal' },
  { id: 'timeline-strip', label: 'Timeline Strip' },
] as const

export const ENDING_OPTIONS = [
  { id: 'wrap-collage', label: 'Wrap Collage' },
  { id: 'receipt-ledger', label: 'Receipt Ledger' },
  { id: 'postcard-signoff', label: 'Postcard Signoff' },
  { id: 'typographic-poster', label: 'Typographic Poster' },
] as const

export const PHOTO_POOL = [
  '/photos/desk.jpg',
  '/photos/office.jpg',
  '/photos/tennis.jpg',
  '/photos/japan.jpg',
  '/photos/kyoto.jpg',
  '/photos/lisbon.jpg',
  '/photos/coast.jpg',
  '/photos/coffee.jpg',
  '/photos/gym.jpg',
  '/photos/travel.jpg',
  '/photos/city.jpg',
  '/photos/notes.jpg',
  '/photos/books.jpg',
  '/photos/studio.jpg',
  '/photos/meeting.jpg',
  '/photos/food.jpg',
  '/photos/street.jpg',
  '/photos/laptop.jpg',
  '/photos/hands.jpg',
  '/photos/train.jpg',
  '/photos/garden.jpg',
  '/photos/night.jpg',
  '/photos/market.jpg',
]
