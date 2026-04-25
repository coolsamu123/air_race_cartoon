import type { Participant } from '../data/participants'

const EXT = 'webp'
// Vite injects BASE_URL — '/' in dev, '/musclerace/' under odara.rs.
// Trailing slash is preserved by Vite, so the concat below stays clean.
const BASE = import.meta.env.BASE_URL
// Bump this whenever an avatar PNG changes — the query string forces
// browsers and CDN edge caches to revalidate without us renaming files.
const ASSET_VERSION = '3'

export function avatarUrl(folder: string, level: number): string {
  const clamped = Math.max(1, Math.min(5, level))
  return `${BASE}avatars/${folder}/level-${clamped}.${EXT}?v=${ASSET_VERSION}`
}

export function getAllAvatarUrls(list: Participant[]): string[] {
  const folders = new Set(list.map(p => p.avatarFolder))
  folders.add('placeholder')
  const urls: string[] = []
  for (const folder of folders) {
    for (let level = 1; level <= 5; level++) {
      urls.push(avatarUrl(folder, level))
    }
  }
  return urls
}
