---
name: make-reel
description: Turn an OffSyllabus story into a short vertical video (Instagram Reels, YouTube Shorts, TikTok) - a hook-first script, an ElevenLabs voiceover, fast word-synced visuals and captions, rendered to MP4. Use when the user types /make-reel or asks for a reel, short, TikTok or video of a story.
argument-hint: <story slug>
---

# Make a reel from a story

Story: $ARGUMENTS (a slug from `omlgen list`; if blank, ask which story and stop.)

The reel's job is the site's job, in about 30 seconds: a stranger scrolling past stops, gets pulled along by
curiosity, and leaves feeling they just learned something genuinely cool, and seeing the world a little
differently. It isn't a summary of the story. It's the one twist, told so well they want to tell a
friend and want the full story.

**The bar is "wow", not "fine".** The user wants content people rewatch and send to a friend. A reel
that is correct but looks like slides flipping is not done. Before handing one over, it must pass the
wow test in step 5.

Everything lives in `video/` (a Remotion project; never commit it). The engine is
`video/src/reels/engine.tsx`; `video/src/reels/big-mac-index-currency-prices/` is the worked example:
read its `script.json` and `Scenes.tsx` before writing a new one.

## 1. Find the reel inside the story
Read `content-gen/out/stories/<slug>.md`, or, if it isn't there, the story in the database
(`sqlite3 content-gen/data/omlgen.sqlite3 "select data from lectures where slug='<slug>'"`). Pick:
- **The hook**: the article's own `hook` field (the line that opens the story on the site). The reel
  uses it as its first line, so the reel and the article open the same way (the user's call, 2026-12-22).
- **The twist**: the single fact that makes someone say "wait, what?" The hook sets it up.
- **The payoff**: the most surprising number or moment, and where it lands in the story.
- **The lens**: finish "After this, you'll notice ___". The reel ends by handing this over.

Use only facts the story already sources, with its round numbers. Never add a new claim in a reel.

## 2. Write the script
`video/src/reels/<slug>/script.json`:
```json
{ "slug": "<slug>",
  "voice": { "provider": "elevenlabs", "voice_id": "XrExE9yKIg1WjnnlVkGX", "name": "Matilda - Knowledgeable, Professional", "model_id": "eleven_v4" },
  "lines": [ { "id": "hook", "text": "…" }, { "id": "…", "text": "…", "say": "…" } ] }
```
`text` is the caption. Add `say` only when the voice must read it differently (spell out "$580
million", "G-L-P-one"); words in `say` and `text` should line up one to one where possible.

Pacing for a feed, where attention is earned every two seconds:
- **Line 1 is the article's hook, word for word** (its exact numbers too). No greeting, no "did you
  know" before it. It may run longer than the other lines, so its visual must build in beats every
  1.5-2 seconds while it is spoken; it is on screen, as big type or a picture, from frame 0.
  If the hook asks a question, the circle line near the end answers it in the same words.
- **Every line is one idea, 6-16 words, about 2-5 seconds spoken.** A long line is two lines.
- **Short and crisp.** Tell one story, the twist and why it happens, and nothing else. Cut every
  side fact, aside and second example, even good ones; the full story is on the site.
- **No quiz or "guess" beats** (the user turned them down on 2026-12-19). Pull viewers on with the story itself.
- **Concrete over abstract**: a number, a product, a place. Things they can picture.
- **Easy to grasp on one hearing.** State the rule or idea before the numbers that depend on it
  ("once you convert the money, the same burger should cost the same everywhere"), then each number
  lands by itself. No shorthand the viewer has to decode ("by burger logic"), no jargon left unexplained.
- **Circular ending, then the reveal.** The second-last line joins the parts and answers the hook's
  question; the last real line names the topic, the idea or the term the whole reel was about ("It's
  called the Big Mac Index…"). The viewer should leave knowing its name, so they can repeat it.
- **The circle line echoes the hook.** Reuse its key words or numbers so the viewer feels the loop close.
- **Close with "For more cool stories like this, visit OffSyllabus."** (the user's wording, 2026-12-19). No "like and subscribe".
- **Total 30-45 seconds, 5-8 lines.** Read it aloud at speaking pace; cut until it fits.
- House style still applies: explain and fascinate; no hedging, judging or pros and cons.

Show the user the script (the lines as a numbered list) and get a yes before spending credits.

## 3. Voice (ElevenLabs MCP)
Use the voice in `script.json`; the user chose Matilda (`XrExE9yKIg1WjnnlVkGX`) on 2026-12-19. Use
another only if they ask; a `voice_id` comes only from the user or `creative_list_voices`.
1. `account_get_usage` once: the script costs about one credit per character, so check it fits.
2. `creative_create_flow` named "OffSyllabus reel: <slug>", then one `creative_generate_speech` per line
   (`say` if present, else `text`), `model_id` `eleven_v4`, **`generations_count: 1`**, all on that flow.
   Never call it again to retry a line: that charges again. If one fails, tell the user.
3. Poll `creative_get_flow_run_status` with all the session ids until `all_completed`. A "concurrency
   limit" pending status retries by itself; keep polling.
4. Download each clip to `video/public/reels/<slug>/el/<line id>.mp3` with `curl -sfL` from the
   generation's `content_url`.
5. Copy each generation's `words` into `video/src/reels/<slug>/words.json` as
   `{ "<line id>": [{ "text", "start", "end" }] }`. Where `say` differed, rewrite the word texts to the
   caption's words and merge their times (e.g. "five hundred and eighty million dollars" becomes
   "$580" for five…eighty and "million" for million…dollars), so the words join to exactly `text`.
6. `cd video && npm run reel:timing -- <slug>`. Fix every "!" warning it prints.

## 4. Visuals: one continuous world, not a slideshow
Plan the visuals before writing code: one line per script line saying what is on screen, what
changes, and on which word. Show this plan to the user along with the script.

**Continuity is the main idea.** Pick one hero object from the story (the burger, the plane, the
pill, the truck) and keep it on screen for most of the reel. Each line changes it instead of cutting
away: it moves, splits into two, gets a price tag, multiplies into a row, stretches into a bar of a
chart, shrinks into the corner when the reveal arrives. Something the viewer saw before is still
there, changed, so the reel feels like one thought unfolding. Hard cuts are the exception.

The engine gives two layers:
- **`stage`** (in the reel's `REELS` entry): one component that lives for the whole reel. Build the
  hero object and everything that persists here. Time it with `useBeat(lineId, word)` (the absolute
  frame a word is spoken) and `useLineEnd(lineId)`, and move things with `lerp` and `spring` between
  beats, so each change lands on the word that names it.
  Lay the stage out with `At` (centres a thing on x, y with scale, rotation and fade), `track(f,
  [[frame, value], …])` (keyframes between beats) and `vis(f, from, to)` (fade in, then out). Words
  match by prefix: "were" also matches "weren't", so pass `nth` for the right one. The Zara and Veblen
  reels are worked stage examples.
- **`scenes`**: one optional component per line, for things that come and go with that line (a
  label, a number counting up). Lines without anything extra need no scene.

`video/src/reels/<slug>/Scenes.tsx` exports `stage` and `scenes`. Import the kit from `../engine`:
- `useWord("word")` inside a scene: the frame that word is spoken, relative to the line.
  **Put every visual beat on the word that names it**, never on a hand-typed frame.
- `Big`, `Label`, `Pop`, `Counter`, `Chain` (steps lit one by one), `CoverArt`, `Tap`, `EndCard`,
  `lerp`, colours and fonts.
- Moves, used sparingly on the one beat per line that matters:
  - `Punch`: crash zoom. The element arrives small and blurred and overshoots. The key number or word.
  - `Shake`: a short jolt on impact. Wrap something that just landed.
  - `PunchIn`: a snap closer that holds. Restates a beat once a counter lands.
  - `Arrow`: a drawn arrow with a label that connects two things ("same burger"). The parent must
    be `position: relative`.
  - `Dots`: unit dots that regroup into a grid with the first few lit, for "1 in 8".
  - Axis-rescale shock: a value too big for the chart hits the edge, then the axis rescales.
  No marker underlines (the user found them weird) and no `Sheen` light sweeps (they read as yellow
  lines over the title), 2026-12-22. On the reveal, punch the name in word by word as it's spoken.
  No flips that turn a thing edge-on: they flicker. Make things leave with a fade, a blur or a drop.
- **The hook is `KineticHook`** (in the stage, `<At x={540} y={190}><KineticHook hot={[…]} until={…} /></At>`):
  the whole question is on screen, dimmed, from frame 0 (that frame is the thumbnail), each word
  lights as it's spoken, and the `hot` word indices (the twist) punch in, in amber.
- Cuts between lines: `cuts: { <lineId>: "whip" | "push" | "flash" }` in the `REELS` entry (unlisted
  lines fade). With a stage carrying the reel, most lines should not cut at all. Keep `flash` for the
  reveal.
- The engine adds the rest: captions of 1-3 words with the spoken word lit, the progress bar, the
  music and the end-card timing. The music is `video/public/reels/music-el.mp3`, a 60-second
  ElevenLabs instrumental (2026-12-22, 450 credits), normalised to -16 LUFS and mixed ~15 dB under the
  voice, rising for the end card and fading out. Reuse it; don't generate music per reel.

Rules that keep it watchable:
- **Something visibly changes every 1.5-3 seconds.** A line over 4 seconds needs two beats inside it.
- **Show, don't type.** Prefer a picture that changes (bars growing, objects multiplying, a map) to
  a sentence on screen. Text on screen is for numbers, names and at most 4 words.
- **One signature moment.** Design the payoff line's visual as the moment people rewatch: the biggest
  transformation of the hero object, on the payoff word.
- One focal thing at a time, big enough to read on a phone at arm's length: numbers 200px+, labels 40px+.
- The visual shows; the caption says. Don't put the same sentence on screen twice (hook and end card
  are the exceptions: list them in `noCaption`).
- Stay inside the stage (y 280-1260) and clear of the right 150px; Reels covers the rest with its UI.
- Use only the Graphite palette and the site fonts the engine exports. No stock footage, no emoji.

Register the reel in `video/src/reels/index.tsx` (timing import, `stage` and `scenes` imports, an
entry in `REELS` with `noCaption: ["hook", "end"]`), then `npx tsc --noEmit -p .`.

## 5. Check, render, hand over
1. Render a still from the middle of every line, plus one on each key beat, and look at them together (`npx remotion still
   src/index.ts reel-<slug> <file> --frame=<n> --scale=0.4`). Check frame 0 shows the hook, nothing
   overflows or overlaps the caption, and every beat has fired by the end of its line.
2. **The wow test.** Answer each honestly; if any is "no", fix it before rendering:
   - Does frame 0 make a stranger stop: a big, clear hook, already moving?
   - Does the hero object carry through, so each line visibly grows out of the last?
   - Is there one moment you'd rewatch, landing exactly on the payoff word?
   - Could someone with the sound off still follow the story from the pictures and captions?
   - Does the end loop back to the hook, then name the topic?
3. `cd video && npm run reel -- <slug>` renders `out/reel-<slug>.mp4` at -14 LUFS (the Reels/Shorts level).
4. Open it for the user. Hand over: the length, the voice, the credits used, the file path, and a
   caption for the post with 3-5 hashtags. Remind them to add trending audio in the Instagram app if
   they want it (the bundled music bed is a quiet placeholder) and that the link goes in the bio.

Never post anything yourself; the user posts.
