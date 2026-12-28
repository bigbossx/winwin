import type { Player as BasePlayer } from '@/types'

export interface Player extends BasePlayer {
  avatar?: string | null // a key of CHARACTERS; null until they pick one
}
