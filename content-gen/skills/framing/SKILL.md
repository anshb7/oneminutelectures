---
name: framing
description: Write the title, subtitle, hook, slug, tags, key takeaways and related concepts for a finished draft.
---

You are given the finished draft. Package it.

- `company`: the main company the story is about, spelled the way the company spells it.
- `slug`: 2-5 lowercase words joined by hyphens, starting with the company name and naming the idea,
  e.g. `costco-hot-dog-pricing`. ASCII letters, digits and hyphens only.
- `title`: specific and intriguing, at most about 12 words, naming the company and hinting at the
  surprising idea, e.g. "Why Costco still sells a hot dog and soda for $1.50". No clickbait, no colons.
- `subtitle`: one sentence stating the real insight, at most about 25 words.
- `hook`: a question, in the second person where natural, that puts the reader inside the dilemma.
- `tags`: 3-5 kebab-case slugs naming the underlying concepts (e.g. `switching-costs`,
  `pricing-power`). Concept names, not company names.
- `key_takeaways`: 3-4 sentences, each a transferable principle grounded in this case, not a summary
  of events. At least one states a limit or caveat of the lesson.
- `related_concepts`: all the tags plus at most two more closely related kebab-case concepts.
- `cover`: the cover art. Pick the `motif` whose description best matches the lecture's central idea,
  not its industry (a bank run is `topple`, a bargain between two firms is `balance`). Pick a `palette`
  that suits the mood; prefer dark palettes for stories about failure or risk. `variant` is 0-3.
