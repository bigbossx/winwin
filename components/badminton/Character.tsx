// 3D animals from Microsoft's fluentui-emoji-animated, MIT, see characters/LICENSE.
import tiger from './characters/tiger.webp'
import tigerMoving from './characters/tiger-moving.webp'
import panda from './characters/panda.webp'
import pandaMoving from './characters/panda-moving.webp'
import rabbit from './characters/rabbit.webp'
import rabbitMoving from './characters/rabbit-moving.webp'
import fox from './characters/fox.webp'
import foxMoving from './characters/fox-moving.webp'
import frog from './characters/frog.webp'
import frogMoving from './characters/frog-moving.webp'
import penguin from './characters/penguin.webp'
import penguinMoving from './characters/penguin-moving.webp'
import dog from './characters/dog.webp'
import dogMoving from './characters/dog-moving.webp'
import cat from './characters/cat.webp'
import catMoving from './characters/cat-moving.webp'
import hamster from './characters/hamster.webp'
import hamsterMoving from './characters/hamster-moving.webp'
import pig from './characters/pig.webp'
import pigMoving from './characters/pig-moving.webp'
import koala from './characters/koala.webp'
import koalaMoving from './characters/koala-moving.webp'
import dino from './characters/dino.webp'
import dinoMoving from './characters/dino-moving.webp'
import type { CharacterKey } from '@/lib/badminton/characters'

const LOOKS = {
  tiger: { still: tiger, moving: tigerMoving, tint: '#ffe7b8' },
  panda: { still: panda, moving: pandaMoving, tint: '#cfe9d6' },
  rabbit: { still: rabbit, moving: rabbitMoving, tint: '#cfe6ff' },
  fox: { still: fox, moving: foxMoving, tint: '#ffd3de' },
  frog: { still: frog, moving: frogMoving, tint: '#e2d8ff' },
  penguin: { still: penguin, moving: penguinMoving, tint: '#ffe7b8' },
  dog: { still: dog, moving: dogMoving, tint: '#c9f0e2' },
  cat: { still: cat, moving: catMoving, tint: '#cfe6ff' },
  hamster: { still: hamster, moving: hamsterMoving, tint: '#cfe9d6' },
  pig: { still: pig, moving: pigMoving, tint: '#e2d8ff' },
  koala: { still: koala, moving: koalaMoving, tint: '#ffd3de' },
  dino: { still: dino, moving: dinoMoving, tint: '#ffe7b8' },
} satisfies Record<CharacterKey, unknown>

// A round portrait that keeps still, for next to a name.
export function Portrait({ character, className }: { character: CharacterKey; className: string }) {
  const { still, tint } = LOOKS[character]
  return (
    <span aria-hidden className={`inline-flex items-center justify-center overflow-hidden ${className}`} style={{ backgroundColor: tint }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={still.src} alt="" className="size-[84%]" />
    </span>
  )
}

// Large and moving, unless the device asks for less motion. Lazy, so the ones
// in a closed dialog are not downloaded.
export function FullCharacter({ character, className }: { character: CharacterKey; className: string }) {
  const { still, moving } = LOOKS[character]
  return (
    <picture aria-hidden className={`block ${className}`}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={still.src} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" src={moving.src} alt="" width={256} height={256} className="block w-full h-auto" />
    </picture>
  )
}
