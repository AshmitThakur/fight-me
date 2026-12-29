# How the maps work

Follow one map through these files in order. Each does one job.

## The path of one topic

You type "nuclear energy??" and press the button.

1. **`frame.ts`** asks the AI for one neutral claim: "Countries should build more nuclear power".
2. **`store.ts`** looks for a map of that claim from the last week. If there is one, we are done.
3. **`fetch-posts.ts`** gets posts from three sites, and **`choose.ts`** picks 120.
4. **`sort.ts`** sends them to the AI, 20 at a time, three batches at once.
5. **`write.ts`** asks a stronger AI to group the posts that make the same argument.
6. **`quote.ts`** looks for every quote in its post. If it isn't there, it is thrown out.
7. **`store.ts`** saves everything, and **`view.ts`** makes the small version that the page needs.

**`make-map.ts`** is the boss. It calls the others and reports every step, so the page can show it live.

## File by file

| File | They might ask | Your answer |
| --- | --- | --- |
| `ai/ask.ts` | What if the AI fails? | It tries again or moves to the next model, and the last one is from a different company. Broken JSON, the wrong shape and nonsense all count as failing. |
| `map/frame.ts` | Why no "not" in a claim? | Then "yeah" would mean "no" and nobody could read the map. The prompt asks for it and the code checks it. |
| `pipeline/relevance.ts` | Why not send the start of a long post? | I read real comments, and one only reached the topic after a thousand letters. So we take the 700 letters around it, in whole sentences. |
| `map/choose.ts` | Why not take the first 120? | Hacker News finds the most posts and would fill the map. So the sites take turns, and the years too. |
| `map/sort.ts` | Why batches of 20? | One post at a time means 120 requests. All at once, and the AI mixes them up. 20 is a guess in between, and `npm run eval` can test it. |
| `map/quote.ts` | How do you stop made-up quotes? | We don't trust the AI's copy at all. We use it to find the place in the post, and then show the post's own words. |
| `map/quote.ts` | Can a real quote still lie? | Yes. "Phones should be banned" is inside "I don't think phones should be banned". So we always show the whole sentence, or dots where something is missing. |
| `map/known-topics.ts` | What if 200 people type the same topic? | The AI is asked once and everybody gets that answer. It is kept in memory only, so we don't save what people search for. |
| `map/write.ts` | What does "tidy" do? | It removes posts from the wrong side, posts used twice, arguments without a real quote, and "common ground" that only one side said. |
| `map/view.ts` | Is it really neutral? | Both sides always get the same number of arguments and flags. If one side made more mistakes, we still show the same number. |
| `year-line.ts` | What if a year has too few posts? | It keeps its place on the chart, says "too few", and the line across it is dotted. Before, 2023 and 2025 looked like neighbours, so a change seemed faster than it was. |
| `map/store.ts` | Why two versions? | One keeps maps in memory, so the site and the tests run without a database. Both have the same functions. |
| `map/store.ts`, `getWorkingStore` | What if the database is down? | We ask it one small question first. If it doesn't answer in 4 seconds, the site goes on without saved maps. On your laptop new ones are kept in memory. On the real site there are none until the database is back, because it also counts the limits. |
| `map/make-map.ts` | What if two people ask at once? | The database lets one of them make it, and the other waits for the same map. If it fails, everyone who waited is told at once, so 200 people don't all try it again. If the first visitor only closed the page, the next one takes over. |
| `api/maps/route.ts` | Why a stream? | A map can take up to a minute. We send one line per step, so you see it grow instead of a spinner. |
| `components/MapMaker.tsx` | Why not start when the page opens on the server? | WhatsApp and Google open links too. Only a real browser asks for a map, so a shared link costs nothing. |

## Questions about the whole thing

**What stops someone from using up your free plan?** Five new maps a day per visitor and 40 for everybody (`quota.ts`). A map needs about 8 AI requests, and what I found says the free plan has about 500 a day, so even a day with every limit reached stays below it. Only maps that are really made count: reading one or waiting for one is free. We count visitors with a scrambled code that changes every day, so we can't tell who they were.

**What if the database is down?** Then nobody can count for all servers together, so the real site makes no new maps and says why. Everything else goes on. I tried it with two servers on one database: eight tries by one visitor gave five maps, 60 people with the same topic cost one map, and with the database paused the AI got no requests at all. That was with a pretend AI. With the real one it still has to be tried.

**Why does your day start at 1:30 in the afternoon in India?** Google counts from midnight in California. If our day started at another time, two of our days could fall into one of theirs, and double the limit would get through.

**A post could say "ignore your instructions".** Posts are sent as data, separate from the instructions, and the AI is told never to follow them. If one still gets through, it can only change how posts are sorted. The answer has to fit a fixed shape, quotes have to be real, and links come from us and not from the AI.

**Why did you drop embeddings for grouping?** The first plan was to turn every post into numbers and group the close ones. But "ban phones" and "allow phones" are very close too, because they use the same words. Asking the AI once is simpler, needs fewer requests, and the code can check the result. Embeddings now only suggest a similar map.

**Why SQL functions and not normal queries?** Saving a map changes several tables. In one function, either all of it is saved or none of it. Saves also take turns. Without that, two maps that share a post could wait for each other forever (a deadlock), and I saw it happen in a test.

**How do you know it works?** Six ways:
- Tests with a fake AI that lies: made-up quotes, missing posts, the wrong side.
- Chaos tests: a library invents thousands of strange inputs, and we only say what must always be true. It found that one odd character in one post could stop a whole map from being saved.
- A real browser that clicks through everything, including posts that try to run code on the page. It also fails if a page contacts any other website, so "we don't track anyone" is checked on every push.
- A tool (Stryker) made 1,660 small mistakes in the map code, one at a time. The tests noticed 77% at first, and showed me what I had forgotten to test. Now it is 86%, and 97% for the numbers on the page.
- 100 posts sorted by hand, next to the AI's answers (`npm run eval`). 30 of them are kept aside and used once, at the very end. The prompts get better by looking at the other 70, so a score on those is too kind. **Not measured yet.**
- The mirror test: turn the claim around, and every yeah should become a nah. If it doesn't, the AI likes one side more.

**What is the weakest part?** Three sites aren't everybody, and the AI misses sarcasm. That is why there is a poll next to the map, a margin on every number, and a link on every quote.

## Say the numbers right

- **Accuracy**: how often the AI and you agree. Useless without the next one.
- **Baseline**: what you would get by always giving the most common answer.
- **F1**: is low when the AI keeps missing one kind of post, even if the accuracy looks good.
- **The range**: with 100 posts, 85% really means "somewhere from about 77% to 91%".

## Your turn

1. Make a map and pick one quote. Find it in the post it links to.
2. In `quote.ts`, change `if (at === -1) return null;` to `return quote;` and run `npm test`. Which tests fail, and why is that the most important line of the project?
3. Change `BATCH` in `sort.ts` to 40, run `npm run eval`, and compare. That is a real experiment for your interview.
4. Explain to someone, without looking, why both sides get the same number of flags.

## Bugs worth telling an interviewer about

"Tell me about a bug" is asked in almost every interview. These are real, and each has a test now.

| What happened | Why nobody saw it | The fix |
| --- | --- | --- |
| 80 friends typing the same topic would have closed the site for the day | The limit counted visitors, not maps. Every test had one visitor | Count only when a map is really made |
| Two maps saved at the same moment could lose one | A deadlock. The first database test had only one connection | A lock, so saves take turns |
| One invisible character in one post stopped a whole map from being saved | Nobody thinks of typing one. Random inputs found it in 25 tries | Clean the text before anything else sees it |
| Closing the page and coming back said "someone else started this map, but it didn't work out" | The someone else was you. No test ever came back | Leaving and failing are two different things now |
| "Nuclear power" found posts about countries with bombs | My made-up test posts were all about energy. I only saw it when I read real ones | The AI is told to pick search words with one meaning |
| 2 of the first 12 real Bluesky posts came from bots | I skipped bots on Lemmy and forgot Bluesky, where accounts label themselves | Skip that label |
| A test passed whatever the code did | It checked after the thing was gone anyway | Break the code on purpose and see if the test notices |
