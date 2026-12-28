'use client'

import { createContext, useContext } from 'react'
import { FullCharacter, Portrait } from './Character'
import { characterOf } from '@/lib/badminton/characters'

// What everyone picked, by player id. Provided once by the layout, so a name
// and an id are enough to draw someone anywhere.
const Picked = createContext<Record<string, string | null>>({})
export const PickedProvider = Picked.Provider
export const usePicked = () => useContext(Picked)

const SIZES = { sm: 'size-8', md: 'size-10', lg: 'size-16' }

// The name itself is always written next to it.
export default function Avatar({ id, size = 'md' }: { id: string; size?: keyof typeof SIZES }) {
  return <Portrait character={characterOf(id, usePicked()[id])} className={`shrink-0 rounded-full ring-2 ring-white ${SIZES[size]}`} />
}

export function FullAvatar({ id, className }: { id: string; className: string }) {
  return <FullCharacter character={characterOf(id, usePicked()[id])} className={className} />
}
