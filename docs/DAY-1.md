# Day 1, file by file

This covers everything except the maps, which have their own page: [MAPS.md](MAPS.md). Read it next to the code. Each file does one job, so you can explain them one at a time.

## Getting the posts

Follow one topic through these files in order: `posts/page.tsx` → `fetch-posts.ts` → `hn.ts`, `bluesky.ts` and `lemmy.ts` → `clean.ts`.

| File | Its job | They might ask | Your answer |
| --- | --- | --- | --- |
| `src/lib/sources/types.ts` | Says what a post looks like | Why are there two types, `Post` and `RawPost`? | Only `RawPost` has an author. Everything after cleaning uses `Post`, so TypeScript stops us from using a name by accident. |
| `src/lib/sources/get-json.ts` | Fetches data and checks its shape | Why check data from an official API? | APIs change without warning. This fails at once with a clear message, not three files later. A busy server gets one more try after a random wait, so many visitors don't all come back at the same moment. A refusal is not retried, because it would only say no again. |
| `src/lib/sources/hn.ts` | Searches Hacker News comments, one year at a time | Why six requests and not one? | One search would mostly return recent years. Then "opinion over time" would only show when people posted most. If one year fails, the others are kept and the page says which is missing. |
| `src/lib/sources/bluesky.ts` | Searches Bluesky | What about people who don't want this? | Bluesky lets people hide posts from signed-out visitors. We are one, so we skip them. |
| `src/lib/sources/lemmy.ts` | Searches Lemmy, an open network that works like Reddit | Why build the link yourself when the data has one? | Anyone can run a Lemmy server and put any address in that field, even a harmful one. So we only use the comment's number. |
| `src/lib/text.ts` | Turns HTML into plain text | Why drop lines starting with `>`? | That is how people on Hacker News quote someone. Keeping them would give the writer the other person's opinion. |
| `src/lib/pipeline/relevance.ts` | Checks that a post is about the topic | Doesn't search do that? | No. "Nuclear power" also finds "nobody should own nuclear weapons, that is too much power". The words have to appear close together. |
| `src/lib/pipeline/copies.ts` | Measures how alike two posts are | Why not just compare the text? | People change a word when they copy a post. We compare every run of three words, and 60% shared counts as a copy. It is called Jaccard similarity. |
| `src/lib/pipeline/clean.ts`, `adult.ts` | Drops short, off-topic, sexual and copied posts, and a third one by the same person | Isn't using names profiling? | They are only used for counting, in memory, in this one function. What it returns has no author. |
| `src/lib/pipeline/fetch-posts.ts` | Asks all three sites at once | What if one is down? | The others still count, and the page says which one is missing. |
| `src/app/posts/page.tsx` | Shows the result | Why show unsorted posts? | So anybody can check what the AI had to work with. |

## The database

`supabase/migrations/001_init.sql` creates the tables. Two parts are worth knowing:

- **`maps_one_live`** is a unique index that allows one running map per topic. If ten people search the same thing, the database refuses nine of the runs.
- **Row-level security** lets visitors read maps but not write them. Only the server has the secret key.

## The numbers

| File | Its job | They might ask | Your answer |
| --- | --- | --- | --- |
| `src/lib/debates.ts` | 48 debates, each with a real poll and its link | Can you compare a US poll with a British one? | No, and the page doesn't. Each one says who was asked and when. |
| `src/lib/loudness.ts` | Counts how often Hacker News mentions each debate | What if the count fails? | We use the saved counts for all of them. Mixing old and new numbers would be an unfair comparison. |
| `src/lib/stats.ts` | Works out how far a percentage could be off | Why not the simple formula? | If 0 of 5 people agree, the simple formula says "0%, plus or minus 0". The Wilson interval doesn't pretend to be that sure. |

**The honest limit, before someone else says it:** the margin only covers luck. It can't fix the fact that people on these sites aren't like everybody else. That is why the poll is there.

## The look

**The idea in one line:** the letters are the chart. YEAH, MEH and NAH stretch or squash to the share of people who say them, so you read the result before you read a number.

| File | Its job |
| --- | --- |
| `src/app/globals.css` | Every colour, in light and dark, and the few shared styles |
| `src/components/Stretch.tsx` | One word that fills its box. `fitFont()` picks the letter width and thickness |
| `src/components/YeahNah.tsx` | The three words side by side, with the numbers under them |
| `src/components/PickASide.tsx` | The first screen. Your answer is never saved or sent |
| `src/components/ThemeSwitch.tsx` | The "Lights off" button |
| `src/components/StanceMap.tsx` | The map, laid out as a group chat. `WORDS` holds a joke version and a plain version of every label |
| `src/components/Compass.tsx` | The political compass meme, rating debates and not people. `place()` works out where each dot goes |
| `src/lib/photos.ts`, `src/components/Photo.tsx` | All the photos, with who took each one and its licence. The files are in `public/photos`, a small and a large one each |
| `src/components/CrowdWord.tsx` | YEAH and NAH cut out of a photo of a crowd |
| `src/components/Emblem.tsx` | The ten league emblems. They are ours |
| `src/lib/sample.ts` | Made-up numbers for the stance map page. A test checks that they add up |
| `src/app/debate/[slug]/` | One page for each debate, so it can be shared |
| `src/lib/share-picture.tsx` | Draws the picture WhatsApp shows next to a link. The drawing tool can't use a variable font, so `letters.json` holds the letter shapes at six widths |

| They might ask | Your answer |
| --- | --- |
| How do the words stretch without looking broken? | The font (Anybody) is a variable font: one file with every width and thickness inside. `fitFont()` picks the closest fit, and the SVG pulls it the last bit to the edges. |
| What does a blind visitor get? | Each bar has a label such as "52% yeah, 11% meh, 37% nah", and the numbers are written under it too. |
| Why pink and yellow? | They stay easy to tell apart for colour-blind people. They also aren't red, blue, green or orange, which people connect with parties. |
| How does dark mode avoid a white flash? | A tiny script in `layout.tsx` sets the theme before the page is drawn. If it waited for React, you would see the light page first. |

## The game

`src/lib/lore.ts` holds 46 stories, each with a source. `dealRound()` gives four real ones and two made-up ones, so always pressing "Real" doesn't win. The same round number always gives the same cards, so the server and the browser agree on what to show.

**They might ask: why is there a game in a serious project?** It teaches the main idea in ten seconds: a good story isn't a source.

The jokes follow the site's own rule. They are about things people did in public or argued, never their private lives, and US presidents from both big parties get one each.

## The group chats

History retold as group chats: the Soviet Union's republics leave one by one, and Pluto gets removed from "Planets (9)".

| File | Its job |
| --- | --- |
| `src/lib/chats.ts` | All 16 chats. Each line is a date, a system notice, a message, a poll or a photo |
| `src/components/ChatPlayer.tsx` | Shows one message per press, then the facts and their sources |
| `src/app/chats/` | The inbox, one page per chat, and the picture shown when someone shares it |
| `src/lib/site.ts` | The site's name, in one place |

| They might ask | Your answer |
| --- | --- |
| Isn't it misleading to make up messages? | Only countries, crowds, animals and things talk, never a real person. The page says the messages are jokes, and each chat ends with what really happened and a link. |
| How does TypeScript help here? | `Line` is a union type: every line is exactly one of five shapes. The compiler makes me check which shape it is before I use it. |
| What does a screen reader get? | The chat is marked as a log, so each new message is read out when it appears. |

## Argument bingo

`src/lib/bingo.ts` looks for sixteen lines that turn up in every online argument, like "What about..." and "Do your own research", in the posts it just read. `playBingo()` fills the board and counts finished rows, columns and diagonals.

**They might ask: why simple text patterns and not AI?** A fixed phrase is easy to find with a pattern. It is free, instant, and gives the same answer every time. AI is for the hard part: whether a post agrees with the claim. The board can miss a line that is worded differently, which is fine for a joke. It must not be used as proof of a fallacy.

## The live pages

| File | Its job |
| --- | --- |
| `src/lib/right-now.ts` | Reads the Hacker News front page and Lemmy's active threads, and picks the loudest threads |
| `src/lib/on-this-day.ts` | Reads Wikipedia's "On this day" feed and finds the right article for each event |
| `src/lib/heavy.ts` | Decides when the jokes switch off |
| `src/lib/day.ts` | Days as "12-28", always on Indian time |
| `src/app/now/`, `src/app/today/` | The two pages |

| They might ask | Your answer |
| --- | --- |
| How do you know people are arguing in a thread? | I divide comments by comments plus likes. People tap once when they like something and type when they disagree. Threads with under 40 comments are skipped, because the share means nothing there. It's a rule of thumb, not proof. |
| Why does "On this day" need code to find the article? | Each event links to several articles, and nothing says which is the main one. "Netflix" comes before "Black Mirror: Bandersnatch". The right one nearly always mentions the year in its first lines, so I look for that. |
| What if Wikipedia moves its API? | There are two addresses for the same feed, and the second is tried if the first fails. If both fail, the page says so. |
| How does the site know a topic isn't funny? | A list of words about war, death and abuse, matched as whole words. It's broad on purpose: a false alarm costs one joke, and a miss would be a joke about someone's death. |
| Why Indian time? | A server in the US would show yesterday's page to people here for half the day. `day.test.ts` checks both sides of midnight. |

## The fight

The main game, at `/fight`. You defend something silly against an animal that argues like somebody you know.

| File | Its job |
| --- | --- |
| `src/lib/fight.ts` | All eight opponents, all their lines, and the rules. `hit()` takes the state and an answer and gives back the new state |
| `src/components/FightRing.tsx` | One fight. The two giant words are the health bar |
| `src/components/FightClub.tsx` | The page with all eight, and what happens before and after a fight |
| `src/lib/fight.test.ts`, `e2e/fight.spec.ts` | Play thousands of fights in code, and whole ones in a browser |

| They might ask | Your answer |
| --- | --- |
| Why is there a duck in a project about public opinion? | It teaches the same thing as the maps: spotting a bad argument. Each line uses one real trick, such as a straw man, and the game names it afterwards. The topics are silly so nobody has to agree with a side to win. |
| How do you know it's fair? | `hit()` has no side effects, so a test plays 4,000 fights with random answers. Guessing wins less than a third of the time, and one mistake never costs you a fight you played well. |
| Can players spot the right answer without reading? | They could at first. A test found that the right comeback was the longest one 65% of the time. I rewrote the others, and the test now fails above 50%. |
| Why can asking for a source go wrong? | Because some of them have one. If "Source?" always worked, it would be a button and not an idea. |
| Is the timer unfair to slow readers? | It only gives a small bonus. Running out costs nothing, and it's gone if you pause the movement. |

**The link to dare a friend** holds two things, the animal and your score (`?vs=cat&beat=88`). `readChallenge()` only accepts animals that exist and scores from 51 to 100, and shows the normal page for anything else. Nothing is stored on a server. Yes, a friend can type any score into the link. It's a joke between friends, so that's fine, and you should say so before the interviewer does.

`src/lib/facts.ts` holds the fun facts. A test makes sure that none of them gives away an answer in "Real or cap?".

**Why isn't the duck on the home page any more?** It used to be the first thing you saw, and people couldn't tell what the site was for. See "The home page".

## Mod for a minute

| File | Its job |
| --- | --- |
| `src/lib/mod.ts` | The comments and the whole game without a screen. `step()` moves the clock, `remove()` is a tap |
| `src/components/ModGame.tsx` | Draws it twenty times a second and passes on your taps |

| They might ask | Your answer |
| --- | --- |
| How do you test a game that runs on a clock? | The clock is an input. `step(state, ms)` never asks what time it is, so a test plays a whole minute in a few milliseconds, and always gets the same result. |
| What if someone switches to another tab? | The game pauses. And one step is never longer than a quarter of a second, so a sleeping tab can't lose the game in one jump. |
| Why do comments have fixed places? | In a list that moves up, the comment under your finger changes just as you tap. Then you lose for something you didn't do. |
| Is it fair to slow readers? | "Slower, please" gives twice the time for the same comments. A test checks that. |
| Can you cheat by deleting everything? | No. A test plays that, and doing nothing as well. Both get fired every time. |

## The home page

One thing to do: five arguments, one at a time. You pick a side, the words stretch to a real poll, and you get the best point against you. After five you see how often you were with most people.

| File | Its job |
| --- | --- |
| `src/app/page.tsx` | The five arguments, a box for your own topic, and three ways on |
| `src/components/DailyFive.tsx` | Remembers where you are in the round. Your answers live here and are gone when you leave |
| `src/components/PickASide.tsx` | One argument. The page of a single debate uses the same one |
| `src/lib/daily.ts` | Picks the five for a day, the same for everybody. One of them is real politics, and never the first |
| `src/lib/points.ts` | The best short point on both sides of all 48 debates |
| `src/lib/places.ts` | The whole menu, for the header and for the phone |
| `src/lib/ai/has-ai.ts` | Is there an AI key? If not, "show me" leads to the real posts and never to an error |

| They might ask | Your answer |
| --- | --- |
| Why did you change it? | The old one had a duck fight, a fun fact, the news and a search box. Each was fine, but nobody could say what the site was for. Now you learn it by doing it once. |
| How do you know it's clear? | A browser test checks that a new visitor sees both answers and the instruction without scrolling, on a laptop and a phone. That only proves it is visible. Watching five real people use it is still to do. |
| Who wrote the points? | We did, and the page says "in our words". They have no link, because they are arguments and not facts. Everything on a map does have one. Once real maps exist, the best real argument can take their place. |
| How is that neutral? | Both sides always have one, and a test fails if one side gets much more room, for one debate or for all of them together. A test can't check tone, so read them yourself. |

## Bugs worth telling in an interview

- **Time machine asked the next question before you had read the answer.** What you just did was one small line, next to a huge new photo. Now the answer has the screen to itself (`TimeMachine.tsx`), and right or wrong looks the same in every game (`Verdict.tsx`). A test plays one turn of five games on a small laptop and a phone, and fails if the verdict or the next button is off the screen.
- **The duck never said what the fight was about.** New players read "Nobody owes you bread" and gave up. Now every opponent has one sentence that sets the scene (`about` in `fight.ts`), and "ask for a source" only comes with the second line.
- **Both main buttons led to an apology.** Without an AI key, "Map the fight" ended on "OOF". Every test passed, because the tests had a pretend key. Now `has-ai.ts` decides where the button goes before you press it.

- **A broken save crashed the home page.** Scores live in the browser, where anybody can change them. A score of -3 asked for opponent number -3. Now `load()` checks every number, and a test loads nonsense.
- **Very large text pushed the page sideways.** Some people set their browser to twice the normal size, and then the menu and long headings stuck out. The test changes the size in the browser itself, because making letters bigger with CSS doesn't move the breakpoints and so tests something else.
- **A phone held sideways showed only a duck.** The photo took the whole screen. The `wide` rule in `globals.css` now puts things side by side whenever there is room, not only on laptops.

- **The first day online found what tests couldn't.** The tests use a pretend internet. On the real one, a story about Yemen got a photo of Gaza, two stories got the same joke, and a sexual post turned up under "tipping". Now serious news only gets a photo of a place in the story (`news.ts`), a joke is used once per page (`news-lines.ts`), and `adult.ts` leaves such posts out unless the topic is about them.
- **The list of debates gave every answer away.** The game says "pick a side, then find out", but the list already showed the numbers, and so did the link preview. Now `DebateBar.tsx` hides them until you pick. It needed no new data: the device already remembered which debates you picked in, and still never which side.

## The news desk

`/now` shows eight stories of the last two days. The home page only mentions one, as a way in.

| File | Its job |
| --- | --- |
| `src/lib/news.ts` | Reads Wikipedia's "Current events" page, one sentence and one source per story, and picks four on different subjects |
| `src/lib/news-tone.ts` | Decides whether a story is serious |
| `src/lib/news-lines.ts` | The jokes. Our own list, or one written by the AI that has to pass `isGoodLine()` |
| `src/lib/todays-news.ts` | Puts it together, and keeps it for half an hour |
| `src/app/photo/route.ts` | Passes on the news photos, so your browser never contacts another site |
| `src/components/NewsDesk.tsx` | What you see |

| They might ask | Your answer |
| --- | --- |
| How do you know when a joke is wrong? | Three checks: Wikipedia's own section (wars, disasters and crimes are always serious), the same words list as the rest of the site, and a second list for things like courts, protests and refugees, where a cheap joke hurts somebody. One hit is enough to switch the joke off. |
| Can the AI invent news? | The headline is always Wikipedia's sentence and the AI never touches it. It only writes the joke, and code throws that away if it has a name, a number, a quote or a link that isn't in the headline. Then our own list is used. |
| Why Wikipedia and not a news API? | Free plans of news APIs are often only for testing, not for a public website. Wikipedia allows reuse, and every story links to a newspaper. |
| Isn't `/photo` a hole? A route that fetches any address is dangerous. | It only fetches from Wikimedia Commons, only pictures, and only for our own pages. Anything else gets an error, and there are tests for it. |

## What moves

`src/lib/use-moving.ts` is one switch for the whole site. It listens to the "Pause everything that moves" button and to the setting on your device. Every animation asks it first, so there is no second place to forget.

| They might ask | Your answer |
| --- | --- |
| Isn't it slow? | Nearly everything moves with CSS `transform` and `opacity`, which the graphics card does by itself. No animation library is loaded. |
| Why a pause button? | The accessibility rules (WCAG 2.2.2) ask for one when something moves by itself for over five seconds. Moving text also makes some people feel sick. |
| Do the bars show a wrong number while they grow? | The page always holds the true size. `Grow.tsx` only plays an animation on top, once. |

## Finishing a game

Every game has "All games" at the top (`GameTop.tsx`), and other games underneath (`GameStrip.tsx`). When you finish, `nextGame()` in `src/lib/arcade.ts` suggests the next one you have never played. Reach a new league and its emblem pops up (`Toasts.tsx`).

## Guess the public

`src/lib/guess.ts` deals five polls and scores by distance. `src/components/GuessGame.tsx` is the game: you drag YEAH to the size you think it has.

| They might ask | Your answer |
| --- | --- |
| How do you deal five without repeats? | I walk through the list in steps of seven. There are 48 debates, and seven and 48 share no factor, so it visits every one before any comes back. A test fails if that stops being true. |
| How does everyone get the same five? | The day number picks the starting point, so nothing has to be stored. |
| How does dragging work on a phone? | Pointer events cover finger, mouse and pen in one go. `setPointerCapture` keeps the drag alive if your finger leaves the bar, and `touch-action: pan-y` lets you still scroll the page. |
| Can you play it without a mouse? | Yes. It's a real slider for screen readers, and the arrow keys, Page Up, Page Down, Home and End all work. |

## Points, quests and badges

| File | Its job |
| --- | --- |
| `src/lib/progress.ts` | The rules: what a thing is worth, levels, daily quests, badges. Plain functions with no React in them |
| `src/lib/use-progress.ts` | Keeps the result in `localStorage` and tells every component when it changes |
| `src/components/LevelBar.tsx`, `Quests.tsx`, `YapSheet.tsx` | Show it |
| `src/components/Toasts.tsx` | The small messages, and the confetti made of YEAH, NAH and MEH |

| They might ask | Your answer |
| --- | --- |
| Why no database or login for points? | They don't need one. Nobody competes with anybody, so a server would only add cost, delay and personal data to look after. |
| Isn't it easy to cheat? | Yes, you can edit it in your own browser. You'd only be cheating yourself. If I add a leaderboard, the server has to count the points. |
| What happens if the saved data is broken? | `load()` keeps what makes sense and drops the rest. The tests give it nonsense, negative numbers and wrong types. |
| Do you store people's opinions? | No. It saves which debates you opened, never which side you picked. A test checks that. |
| Why `useSyncExternalStore`? | The points live outside React, and several components show them. This hook keeps them all the same. It also has a separate value for the server, which can't know your points, so the first page always matches. |
| Are streaks manipulative? | They can be. Here a missed day takes nothing away, there are no notifications, and quests are small. |

## The three newer games

| File | Its job |
| --- | --- |
| `src/lib/higher.ts` | Higher or lower: which claim did more people agree with? |
| `src/lib/lineup.ts` | The line-up: 21 small arguments, each with one trick in it, or none |
| `src/lib/moments.ts` | Time machine: put events in the right order |
| `src/lib/shuffle.ts` | Shuffles the same way for the same number, so everybody gets the same first round each day |

**They might ask: how do you test something random?** The shuffle takes a number (a seed), so the same number always gives the same order. The tests deal 200 rounds and check the rules in each one. Another test checks that the shuffle is fair.

**They might ask: what does The line-up have to do with the project?** It teaches the same bad arguments that the stance map will point out. Three of the 21 have nothing wrong with them, because seeing tricks everywhere is also a mistake.

## Phones first

The tab bar (`TabBar.tsx`) sits where a thumb reaches. I checked 22 pages at eight sizes, from 320 to 1920 pixels wide and a phone held sideways: nothing sticks out, and every button is at least 40 pixels tall. `manifest.ts` lets people add the site to their home screen.

## The checks

`.github/workflows/ci.yml` runs the code check, the tests and a full build every time you push to GitHub. It starts working when the project is on GitHub.

## Your turn

1. Run `npm run try -- "nuclear power"` and open two of the links. Are the posts really there?
2. In `clean.ts`, change `MAX_PER_PERSON` to 1 and run `npm test`. Which test fails, and why?
3. Explain to someone, without looking, why Hacker News gets six requests.
