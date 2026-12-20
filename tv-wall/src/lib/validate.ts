import type { Profile } from '../types'
import { cleanCopy } from './format'

const REQUIRED = [
  'identity',
  'year',
  'totals',
  'signals',
  'months',
  'highlights',
  'matrix',
] as const

export function parseProfileJson(raw: string): Profile {
  const parsed = JSON.parse(raw) as Partial<Profile>
  for (const key of REQUIRED) {
    if (parsed[key] == null) {
      throw new Error(`Missing required field: ${key}`)
    }
  }
  if (!Array.isArray(parsed.months) || parsed.months.length !== 12) {
    throw new Error('Profile needs exactly 12 months of data.')
  }
  if (!parsed.identity?.display_name) {
    throw new Error('Profile needs identity.display_name.')
  }
  return sanitizeProfile(parsed as Profile)
}

export function sanitizeProfile(profile: Profile): Profile {
  const walk = (value: unknown): unknown => {
    if (typeof value === 'string') return cleanCopy(value)
    if (Array.isArray(value)) return value.map(walk)
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, nested]) => [key, walk(nested)]),
      )
    }
    return value
  }
  return walk(profile) as Profile
}
