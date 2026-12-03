/** A heading line with its last occurrence of `word` set in the italic serif accent. */
export function Accent({ text, word }: { text: string; word: string }) {
  const i = text.lastIndexOf(word)
  if (i < 0) return <>{text}</>
  return <>{text.slice(0, i)}<span className="accent">{word}</span>{text.slice(i + word.length)}</>
}
