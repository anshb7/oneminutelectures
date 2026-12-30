/** Splits a one-minute story into short screens of whole sentences, about `target` words each. */
export function splitBeats(story: string, target = 34): string[] {
  // A sentence ends at . ! or ? (plus closing quotes) before a space and a new start, so "$44.6 billion" stays whole.
  const sentences = story.trim().split(/(?<=[.!?]["”’)]*)\s+(?=["“‘(]?[A-Z0-9$])/);
  const words = (s: string) => s.split(/\s+/).length;
  const beats: string[] = [];
  for (const s of sentences) {
    const last = beats.at(-1);
    if (last && words(last) + words(s) / 2 <= target) beats[beats.length - 1] = `${last} ${s}`;
    else beats.push(s);
  }
  // Never leave a scrap alone on a screen.
  if (beats.length > 1 && words(beats.at(-1)!) < 9) {
    const scrap = beats.pop()!;
    beats[beats.length - 1] += ` ${scrap}`;
  }
  return beats;
}
