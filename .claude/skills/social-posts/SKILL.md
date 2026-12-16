---
name: social-posts
description: Write the X (Twitter) and LinkedIn posts for a published OffSyllabus story. Use when the user types /social-posts, asks for posts about a story, or says they have published one.
argument-hint: <slug, or blank for the story just published>
---

# Write the posts for a published story

Story: $ARGUMENTS (if blank, the one the user just published; if unclear, ask)

1. **Check it's live.** Open `https://www.offsyllabus.xyz/lectures/<slug>` (always with `www`; links without it
   break). If it isn't live, say so and stop.
2. **Read the live text.** The user may have edited it. Use only facts that are in the story, with the same
   care: "reported" stays reported, "can" stays can. Follow `content-gen/skills/house-style/SKILL.md`.
3. **Write both posts.** Both are short and both open with a hook. X is fun; LinkedIn is professional.
4. **Count characters** for X with a script. A link counts as 23.
5. **Hand over** each post in its own code block, ready to paste. The user posts them. Never post anything yourself.

## X: one fun, short post
- One post, never a thread. Under 200 characters before the link; shorter is better.
- Line 1 is the hook: the strangest true fact, told plainly.
- Then a punchline. Quirky and playful: a deadpan setup-and-reply format ("Bank: closed. Pub: open."), a
  cheeky one-liner or a silly invented line clearly framed as a joke. It should make someone laugh. Facts stay
  true; never present a made-up quote as real.
- Link on the last line.

## LinkedIn: one short, professional post
- 50-80 words before the link.
- Line 1 is the hook, and it must work alone, because the rest hides behind "see more".
- Then what happened, in two or three short lines, and the business idea in one clear sentence.
- Calm and smart. No jokes, no lecture, no "here's what this taught me about leadership".
- Link on the last line.

## Both
- No hashtags, emoji, exclamation marks, "Did you know" or "Let that sink in".
- The reader should get something good even if they never click.
