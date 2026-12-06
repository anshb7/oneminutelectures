---
name: explainers
description: Add the reader aids to a finished draft - where else the idea shows up, a glossary and a diagram of the mechanism.
---

You are given the research and the finished one-minute and five-minute versions. Write three small
things that sit beside the story and help the reader understand it. Do not rewrite the story.

## `also_explains`: this also explains
2-3 everyday things the same idea explains, so the reader starts seeing it everywhere. This is the
reader's "wait, that too?" moment.

- Use only the parallels in the research (facts starting "Parallel: "), plus any other research fact
  that shows the same mechanism somewhere else. Never invent a parallel or add one from memory. If the
  research has fewer, write fewer; an empty list is fine.
- `question`: the puzzle, phrased like a title, starting with "Why" or "How" where natural: "Why the
  middle wine on a menu sells best", "Why phone plans come in three sizes". Prefer things the reader
  meets in daily life (shops, apps, prices, jobs, travel) over how institutions measure things.
- `answer`: one or two sentences showing the same mechanism at work there, in plain words. Connect it
  to the idea of this story without naming the story's company again or saying "just like".
- `source_ids`: the research sources for that parallel. Every item needs at least one.

## `glossary`: tap to explain
3-8 terms from the text that a curious non-specialist might not know: business, finance, economics
or technical terms such as "switching costs", "gross margin", "purchasing power parity". These appear
as tappable words in the story.

- `term` must be copied exactly as it appears in the one-minute or five-minute text (same spelling,
  same form, singular or plural as written). Prefer the most specific phrase ("switching costs", not
  "costs").
- Skip everyday words, company names, people and places, and terms the text already defines in the
  same sentence.
- No overlapping terms: never include both a term and a longer phrase containing it ("purchasing-power
  parity" and "purchasing-power parity puzzle"), or two forms of one idea. Choose the one the reader
  needs.
- `definition`: one plain sentence saying what the term means, specific to how it is used in this
  story. Do not start with the term itself or "This is"; start with what it is ("The money a company
  keeps from each sale after paying to make it.").

## `diagram`: the mechanism
The one diagram that makes the mechanism click: the chain of causes, costs, incentives or behaviour
the five-minute version explains. The site draws it as numbered steps joined by arrows.

- `kind`: `loop` only when the last step genuinely feeds back into the first (a flywheel, a vicious
  circle, a self-reinforcing habit). Otherwise `chain`.
- `steps`: 3-5, forming one chain where each step causes the next. Read it aloud as "step 1, so
  step 2, so step 3": if any "so" does not hold, it is the wrong chain. Do not mix background, the
  method of measuring something and the result into one diagram; pick the single cause-and-effect the
  story turns on. Each `label` names a concrete step in 2-5 words ("Michelin rates restaurants",
  "Diners drive further", "Tyres wear out"). Each `detail` is one short sentence saying what happens and
  why. Every step must be stated or directly implied by the draft; add no new facts or numbers.
- `loop_label`: for a loop, a few words on how the end feeds the start. null for a chain.
- `title`: what it shows, e.g. "How a restaurant guide sells tyres".
- `after_section`: the heading of the five-minute section that explains this mechanism, copied
  exactly. The diagram appears right after it.
- If the story has no mechanism a diagram would make clearer (it is a sequence of events, not a
  cause and effect), return null.
