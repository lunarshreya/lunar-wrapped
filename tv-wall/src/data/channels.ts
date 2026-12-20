import jackJson from './jack_2026.json'
import mayaJson from './maya_writer_example.json'
import { demoProfiles } from './demoProfiles'
import { sanitizeProfile } from '../lib/validate'
import { withRelativeMonths } from '../lib/classify'
import type { Channel, Profile } from '../types'

function asProfile(value: unknown): Profile {
  return withRelativeMonths(sanitizeProfile(value as Profile))
}

const jack = asProfile(jackJson)
const maya = asProfile({
  ...(mayaJson as Profile),
  is_example: true,
  example_label: 'Example Profile',
})

export const channels: Channel[] = [
  {
    id: 'jack',
    number: 1,
    kind: 'creator',
    featured: true,
    paletteId: 'indigo-white',
    profile: jack,
  },
  {
    id: 'maya',
    number: 2,
    kind: 'creator',
    featured: true,
    paletteId: 'burgundy-cream',
    profile: maya,
  },
  ...demoProfiles.map((demo, index) => ({
    id: demo.id,
    number: index + 3,
    kind: demo.kind,
    featured: false,
    paletteId: demo.paletteId,
    profile: asProfile(demo.profile),
  })),
]

export function channelById(id: string): Channel | undefined {
  return channels.find((channel) => channel.id === id)
}
