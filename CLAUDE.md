# Haven

A quiet web app for people who may be feeling low, anxious or overwhelmed. The
owner is not a programmer: explain things in plain words.

## The project

- `index.html` is the whole page: plain HTML, CSS and JavaScript, no build step.
- `netlify/functions/talk.mjs` is Talk's private backend. It needs `GROQ_API_KEY`
  set in Netlify. Without it, Talk says it is unavailable.
- Four tabs: Home, Breathe, Talk, Verses. Sounds, Science and Motivate were
  removed on purpose. Don't bring them back unless asked.
- Verses are matched to feelings by key words in `index.html` (`feelings`).
- Haven can be added to a phone's home screen and opens offline: `manifest.webmanifest`,
  `sw.js`, `icons/`. `netlify.toml` lists the files that get published there.
- Run the backend tests with `node --test tests/*.test.mjs`.
- Keep Haven calm, warm and short. Prefer improving or removing something over
  adding a tab.
- Use free services only, unless the owner approves a cost.

## Rules that outrank any feature

1. **Crisis help stays visible and working.** Never hide, delay or gate 988 on the
   Talk screen, or the 988 card shown for crisis wording in Talk and Verses. 988 is
   for the US; flag it if work targets other countries.
2. **Never pretend.** No fake replies, hidden errors, or suggestion that a person
   is listening when it is software.
3. **No medical claims.** Don't diagnose, promise treatment, or say a feature
   treats a condition. Describe what it does.
4. **Private by default.** Moods, saved verses and what people type to find a verse
   stay on the device. Talk messages go only through Netlify and Groq, and are never
   saved or logged. Anything more needs the owner's explicit approval. No analytics
   or trackers.
5. **No pressure.** No streaks, guilt, urgency, or moving someone to another screen
   without their choice.
6. **No secrets in the page or the repo.** Everything in `index.html` is public.
7. **Quote scripture exactly.** Use a named, freely licensed translation and label
   it. Never write a verse from memory. Avoid verses that could wound someone who
   feels that way.

If a request conflicts with one of these, say so and offer the nearest safe option.

## The Haven team

Agents in `.claude/agents`. When the owner asks for "the Haven team", run them in
this order from the main conversation:

1. `haven-rnd` researches the idea. Show the owner its recommendation and wait for
   a yes before building.
2. `haven-builder` makes the change.
3. `haven-tester` and `haven-safety` check it. They can run at the same time.
4. Send problems back to `haven-builder`, then check again. After two rounds, stop
   and show the owner what is left.
5. Summarise for the owner: what changed, what was checked, what is still unsure.

Only the owner decides what goes live. Don't merge or deploy for them. For a small
fix, skip the research and use only the agents that are needed.
