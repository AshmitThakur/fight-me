# What makes this stand out, and in what order

Written on 28 December 2026.

## The one-line pitch

**Fight Me shows how the internet argues about something, next to what everybody actually thinks.**

That gap is the niche. On Kialo, people write the arguments themselves. Arbiter watches harmful stories for journalists. Fight Me reads what people already posted, links every claim, and puts a real poll beside it.

## Where it stands

The code for v1 (maps), v1.1 (right now) and v1.2 (on this day) is written and tested with a fake AI. **It has not made a map with a real AI yet.** That needs your keys, and it is the next thing to do.

## Finish first

1. Keys, database, and a first real map ([SETUP.md](SETUP.md))
2. Read ten maps with a critical eye. The prompts in `frame.ts`, `sort.ts` and `write.ts` will need changes. They always do with real posts.
3. Sort 100 posts by hand and run `npm run eval`
4. It is online at https://fight-me-seven.vercel.app, without keys. Add them there too ([SETUP.md](SETUP.md), part 4), and make 10 maps ahead of time
5. Send it to 20 or 30 people from LADC. Debaters will find the weak spots, and real users are worth more on a resume than another feature

## Then add these, best first

| Add | Why an interviewer cares | New tech | Size |
| --- | --- | --- | --- |
| **1. Score it on a public benchmark.** SemEval-2016 Task 6 is the standard test for this: 1,249 tweets marked for, against or neither | "It works" becomes a number you can compare with published research. Very few student projects have one | `src/lib/eval.ts` already does the scoring | Half a day |
| **2. A small model first, the big one only when unsure** | Shows you think about cost. You can say "x% fewer AI calls for the same score" | Transformers.js, ONNX | 1 to 2 days |
| **3. Let AI assistants use Fight Me** | People could ask Claude or another assistant for a stance map. New, and quick to show | An MCP server | Half a day |

The mirror test was on this list too. It is part of `npm run eval` now. So were the robots that click through the site: that is `npm run e2e`.

## Leave these out

Kubernetes, Kafka, LangChain, a separate vector database, or a group of AI agents. The project doesn't need them, and "why did you use this?" would have no good answer.

## Things that could go wrong

- **Bluesky may refuse Vercel's servers.** It didn't on 29 December 2026. The code can sign in with an app password if that changes.
- **Lemmy, Hacker News and Bluesky users aren't typical.** Say it before the interviewer does. The poll is the answer.
- **A joke on the wrong news story.** The words list and Wikipedia's own section decide, and when in doubt there is no joke. Read the news page before you show it to somebody.
- **Memes get old in weeks.** The jokes use formats that last (group chat, tier list, compass, receipts), not this month's catchphrase.

## Resume lines, for when they are true

Fill in the blanks with measured numbers only.

- Built Fight Me, which sorts up to 120 public posts per topic from three open APIs into opposing arguments, each linked to its source and shown next to a published poll.
- Agreed with hand-sorted posts __% of the time (always guessing the most common answer: __%).
- Tested with 495 unit, property-based and database tests and 154 browser tests on every push; Lighthouse 97+ for speed and 100 for accessibility, best practices and SEO on my own computer (measure it again on the live site).
- Scored __ macro-F1 on the SemEval-2016 stance benchmark and kept its answer the right way round on __% of flipped claims.
- Cut AI calls by __% by sending only unclear posts to the large model.
