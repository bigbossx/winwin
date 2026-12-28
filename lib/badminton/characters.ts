// The characters people can pick; their pictures are in components/badminton/Character.tsx.
export const CHARACTERS = {
  tiger: '小虎', panda: '熊猫', rabbit: '兔子', fox: '狐狸', frog: '青蛙', penguin: '企鹅',
  dog: '小狗', cat: '小猫', hamster: '仓鼠', pig: '小猪', koala: '考拉', dino: '恐龙',
} as const
export type CharacterKey = keyof typeof CHARACTERS

export const CHARACTER_KEYS = Object.keys(CHARACTERS) as CharacterKey[]
export const isCharacter = (key: unknown): key is CharacterKey => typeof key === 'string' && Object.hasOwn(CHARACTERS, key)

// Someone who hasn't picked gets one from their id, always the same.
export function characterOf(id: string, picked?: string | null): CharacterKey {
  if (isCharacter(picked)) return picked
  let hash = 0
  for (const c of id) hash = (hash * 31 + c.charCodeAt(0)) >>> 0
  return CHARACTER_KEYS[hash % CHARACTER_KEYS.length]
}
