import type { Destination } from './data'
import credits from '../public/photos/credits.json'

export type Credit = { author: string; license: string; licenseUrl: string; page: string }
export const CREDITS = credits as Record<string, Credit>

/** Photo libre de la ville, stockée dans l’app pour marcher hors ligne. */
export function Art({ dest, className = '' }: { dest: Destination; className?: string }) {
  return <img className={'art ' + className} src={`./photos/${dest.id}.jpg`} alt="" loading="lazy" />
}
