# Fight Me

Type any topic and see how people actually argue about it: both sides, the middle, and the bad arguments, with a link to every post.

**Play it here: [fight-me-seven.vercel.app](https://fight-me-seven.vercel.app)**

We roast arguments, never sides.

**Posts next to polls.** Three websites aren't the world, so where a proper poll exists, Fight Me shows it beside the argument.

![A claim, and YEAH and NAH in giant letters stretched to a real poll. Under it: how many are with you, and the best point against you](docs/readme.png)

## What you can do

- **Five arguments a day.** Pick a side, see how many people are with you in a real poll, and read the best point against you. At the end you find out how normal you are.
- **Out-argue a duck.** Eight animals argue like people you know, each with real tricks from real arguments. See through them, and push them off the screen. The last one beat an army.
- **Map any argument.** An AI sorts up to 120 public posts, and code checks its work. While you wait you can guess how it will turn out.
- **See both sides fairly.** The same number of arguments and the same number of flagged mistakes for each side, and what both agree on.
- **Pick a side, then see the real poll.** 48 debates have one. The numbers stay hidden until you pick.
- **Be a mod for a minute.** Comments pour in, faster and faster. Delete the bad arguments, leave the fair ones, and don't get fired.
- **Dare a friend.** Win a fight and send the link. They get the same animal and your score.
- **Learn something useless.** Twenty fun facts, every one with a source.
- **Read the news, unfortunately.** Eight fresh stories under "Today". The light ones get a joke, the serious ones never do.
- **Play.** Seven games, ten leagues with their own emblems, 16 pieces of history as group chats, today's loudest threads, "On this day", quests and badges.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000. You need Node 22 or newer. Without any keys everything works except making maps. [docs/SETUP.md](docs/SETUP.md) adds the keys and the database, and puts it online.

| Command | What it does |
| --- | --- |
| `npm run doctor` | Checks the keys, the AI, the database and the sites, and says how to fix what is wrong |
| `npm run check:links` | Looks for dead links in the polls, cards and chats |
| `npm run label` | Lets you sort real posts by hand, one key each |
| `npm run eval` | Gives the AI the same posts, and counts how often it agrees with you |
| `npm run make-maps -- 5` | Makes maps of our own debates ahead of time, so visitors don't wait |
| `npm run try -- "nuclear power"` | Prints real posts from all three sites |
| `npm test`, `npm run lint` | Runs the tests, checks the code style |
| `npm run e2e` | Clicks through the whole site in a real browser, as a laptop and as a phone. Run `npx playwright install chromium` once before |
| `npm run test:races` | Many visitors at once on a real Postgres. Needs an empty test database in `DATABASE_URL` |

## The name

It is what people write after an opinion: "Pineapple belongs on pizza. Fight me." The name lives in `src/lib/site.ts`, so changing it is one edit. The project folder is still called `stancemap`, which was the first name.

## The look

The letters are the chart. Every debate is three words, YEAH, MEH and NAH, stretched or squashed to their share of the posts. It comes in light and dark, and follows your device until you press "Lights off".

The pictures are 55 real photos from Wikimedia Commons, all free to use, each with its photographer on `/credits`. They show crowds, queues, animals and places. There are no photos of famous people on purpose: their photos come with rights we don't have.

Things move, and one button ("Pause everything that moves") stops all of it. It starts off for anyone whose device asks for less motion.

## What keeps the data honest

- Every home page split is a published poll, with a link to it.
- Posts that only contain the words, but aren't about the topic, are dropped. So are copy-pasted posts and a third post by one person. The page says how many, and why.
- If a site or a single year fails, the rest still counts, and the page says what is missing.
- Percentages come with a margin. If the gap could be luck, the page says "too close to call".

## The live pages

| Page | What it shows | Where it comes from |
| --- | --- | --- |
| `/` | The fight, a fact, and the news desk | Wikipedia's "Current events". Checked every 30 minutes |
| `/now` | Threads with the most comments for their likes | Hacker News and Lemmy. Checked every 10 minutes |
| `/today` | What happened on this day, with a link to what people say about it now | Wikipedia's "On this day" feed |
| `/play` | Seven games, your level and today's quests | `src/lib/arcade.ts`, `src/lib/progress.ts` |
| `/me` | Your badges. Saved in the browser and nowhere else | `src/lib/use-progress.ts` |

On a phone the links sit in a bar at the bottom, and you can add the site to your home screen like an app.

## How a map is made

| Step | File |
| --- | --- |
| 1. Turn the topic into one neutral claim | `src/lib/map/frame.ts` |
| 2. Reuse a map that is less than a week old | `src/lib/map/store.ts` |
| 3. Fetch posts from three sites | `src/lib/pipeline/fetch-posts.ts`, `src/lib/sources/` |
| 4. Clean them, and choose 120 fairly | `src/lib/pipeline/clean.ts`, `src/lib/map/choose.ts` |
| 5. Sort into yeah, nah, meh and no side | `src/lib/map/sort.ts` |
| 6. Group the arguments and write them up | `src/lib/map/write.ts` |
| 7. Check every quote, word for word | `src/lib/map/quote.ts` |
| 8. Save it all, or nothing | `supabase/migrations/002_functions.sql` |

`src/lib/map/make-map.ts` runs all of them in order.

## How it is tested

- **495 tests** of the code and the database. Some throw thousands of random inputs at it, and the database ones run our real SQL files
- **154 tests in a real browser**, as a laptop and as a phone, with a pretend internet and a pretend AI. They also fail if any page contacts another website
- **Races** on a real Postgres: 30 connections that want the same thing at the same moment
- **A test for the tests**: a tool made 1,660 small mistakes in the map code, one at a time, and the tests noticed 86% of them

All of it except the last runs on GitHub after every push.

## Read more

- [docs/MAPS.md](docs/MAPS.md): how the maps work, and what an interviewer might ask
- [docs/DAY-1.md](docs/DAY-1.md): the same for the rest of the site
- [docs/PLAN.md](docs/PLAN.md): what comes next, and why
