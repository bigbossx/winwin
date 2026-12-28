// Splits pasted names such as "阿伟 小林、Mia，老陈" and drops repeats.
export function splitNames(text: string): string[] {
  const names = new Map<string, string>()
  for (const name of text.split(/[\s,，、;；]+/)) {
    if (name && !names.has(name.toLowerCase())) names.set(name.toLowerCase(), name)
  }
  return [...names.values()]
}

// New people first; those already in the list stay where they are.
export function addMissing<P extends { id: string }>(players: P[], added: P[]): P[] {
  return [...added.filter(a => !players.some(p => p.id === a.id)), ...players]
}
