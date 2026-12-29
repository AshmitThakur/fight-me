import type { PhotoId } from "./photos";
import { shuffle } from "./shuffle";

/**
 * The fight: you defend something silly against an animal that argues like somebody you know. Each line it says uses
 * one trick. You get three comebacks: one that sees through it, one that is just weak, and one that is a trick as well,
 * so it hurts you. The topics are silly on purpose, so nobody has to agree with a side to win.
 */
export type Kind = "good" | "weak" | "bad";
type Comeback = [say: string, answer: string];
export type Move = {
  says: string;
  trick: string;
  why: string;
  good: Comeback;
  weak: Comeback;
  bad: Comeback;
  slip: string; // what went wrong with the bad comeback
  source: [works: boolean, answer: string]; // what happens when you ask for a source. Some of them have one.
};
/** `about` says what the fight is about, for somebody who has never seen the game. `claim` is your side of it. */
export type Opponent = { id: string; name: string; word: string; photo: PhotoId; line: string; about: string; claim: string; start: number; moves: Move[]; win: string; lose: string };

export const OPPONENTS: Opponent[] = [
  {
    id: "duck", name: "a duck", word: "DUCK", photo: "duck", start: 50,
    line: "Offended since birth. Has never read an article.",
    about: "A duck wants your bread. You said no, and now it's arguing.",
    claim: "Nobody owes you bread.",
    win: "The duck has blocked you.",
    lose: "You lost an argument to a duck. Nobody has to know. We'll be telling people.",
    moves: [
      {
        says: "Everyone at the pond agrees with me.", trick: "Everybody says so",
        why: "A lot of people agreeing doesn't make it true. Especially at a pond.",
        good: ["Everyone at the pond is a duck.", "...that is not relevant. Next question."],
        weak: ["Other ponds might disagree.", "Name one pond. I'll wait."],
        bad: ["Well, everyone at MY house says you're wrong.", "Cool. So we have a pond and a house."],
        slip: "You answered a crowd with a smaller crowd.",
        source: [true, "The source is also the pond."],
      },
      {
        says: "Oh, so you want ducks to STARVE?", trick: "The straw man",
        why: "You said no free bread. Nobody said starve.",
        good: ["I said no bread. You live in a salad.", "It's a WET salad."],
        weak: ["Can we please not shout? People are looking.", "I'm not shouting. This is my face."],
        bad: ["Yes. Every single duck.", "Screenshotted."],
        slip: "You agreed to something you never said, and now it's yours forever.",
        source: [false, "Source? It was a question. I have big feelings and a small head."],
      },
      {
        says: "First the bread. Next they'll ban water.", trick: "The slippery slope",
        why: "There are about forty steps between bread and water, and it skipped all of them.",
        good: ["How do we get from bread to water?", "Quickly. That's what makes it scary."],
        weak: ["Water is quite hard to ban.", "That's what they said about bread."],
        bad: ["Good idea. Water first, then the whole pond.", "THEY ADMITTED IT."],
        slip: "You slid down the slope with it.",
        source: [true, "I read it on a bread bag. Then I ate the bag."],
      },
      {
        says: "What about the swans? Nobody EVER says anything about the swans.", trick: "The whatabout bus",
        why: "The swans may well be guilty. It still isn't their turn.",
        good: ["Swans are tomorrow. Today it's you.", "Finally, somebody makes it about me."],
        weak: ["Swans are a bit much, yes.", "THANK you. Anyway. My bread."],
        bad: ["Swans? Don't get me started on geese.", "No, let's. Geese. Go. I have all day."],
        slip: "You got on the bus. Now you're both arguing about geese.",
        source: [false, "You can't ask a question for its source. That's rude. To the question."],
      },
      {
        says: "My cousin ate nothing but bread and he was HUGE.", trick: "One cousin",
        why: "Everybody has a cousin for everything. That's not data, that's a wedding.",
        good: ["One cousin isn't a study.", "He was the size of several cousins."],
        weak: ["Is he OK?", "He's bread now."],
        bad: ["My cousin never ate bread and he's bigger.", "Cousin fight. Let's go. Saturday."],
        slip: "Cousin against cousin. Nobody learns anything.",
        source: [true, "The cousin could not be reached for comment. Or lifted."],
      },
      {
        says: "You're only saying that because you're a human.", trick: "Attacking you, not the point",
        why: "Who says it doesn't decide whether it's true.",
        good: ["I am. Is it wrong, though?", "I was really hoping you wouldn't ask that."],
        weak: ["Some of my best friends are ducks.", "Name three."],
        bad: ["And you only say that because you're a duck.", "Correct. Quack. Point to me."],
        slip: "You did the same thing back. The duck took it as a compliment.",
        source: [false, "Source: I'm looking at you. You have thumbs."],
      },
    ],
  },
  {
    id: "pig", name: "the family group chat", word: "UNCLE", photo: "pig", start: 48,
    line: "Forwarded many times. Good morning. Good morning. Good morning.",
    about: "Your uncle blames your phone for everything. You don't.",
    claim: "It's not because of the phone.",
    win: "Uncle has left the group. He'll be back in four minutes.",
    lose: "Your picture has been sent to forty relatives with a sad song.",
    moves: [
      {
        says: "Headache? Phone. Back pain? Phone. Rain on the wedding? PHONE.", trick: "One cause for everything",
        why: "Two things happening on the same day doesn't mean one caused the other.",
        good: ["It rained before there were phones.", "Did it? Funny how nobody has a video."],
        weak: ["OK, OK, I'll use it a bit less, I promise.", "Good. Now, about your career."],
        bad: ["The rain is from YOUR phone.", "Mine is only for good morning flowers."],
        slip: "The same nonsense in the other direction is still nonsense.",
        source: [true, "It was in a message with eleven exclamation marks. ELEVEN."],
      },
      {
        says: "A very big doctor said it. Forward to ten people.", trick: "Trust me bro",
        why: "A doctor with no name and a forward button isn't a source.",
        good: ["Which doctor?", "The forwarded one."],
        weak: ["Can I send it to five people?", "Then it only half works."],
        bad: ["A bigger doctor told me the opposite.", "Two secret doctors. Finally, science."],
        slip: "You made up a doctor as well. Yours was even bigger.",
        source: [true, "Dr. Forwarded M. Times, London."],
      },
      {
        says: "In my day we had no phones and everybody was happy.", trick: "The good old days",
        why: "People remember the nice parts and quietly delete the rest.",
        good: ["Every week you tell us about the power cuts.", "They were HAPPY power cuts."],
        weak: ["You're typing this on a phone.", "That's different. I use one finger."],
        bad: ["In your day everybody was miserable and had no teeth.", "Please say that at dinner. Loudly."],
        slip: "Everybody happy, everybody miserable: both are made up.",
        source: [true, "I was there. I AM the source. Sit down."],
      },
      {
        says: "First a phone, then no family dinner, then you move to Canada.", trick: "The slippery slope",
        why: "Looking at a screen has never once filled in a visa form.",
        good: ["I was checking the time.", "In CANADA?"],
        weak: ["Canada is really cold.", "So you've been looking it up."],
        bad: ["Maybe I WILL move to Canada.", "Family meeting. Eight o'clock. Bring your passport to me."],
        slip: "You did the whole slide yourself, with your arms up.",
        source: [false, "Your cousin. Toronto. He wears two jackets and never calls."],
      },
      {
        says: "Sharma ji's son has no phone, and he topped the exam.", trick: "One Sharma ji's son",
        why: "One person isn't proof. Also, has anybody ever met him?",
        good: ["He posted that on Instagram.", "...from whose phone?"],
        weak: ["Good for him.", "Yes. Good for HIM."],
        bad: ["Sharma ji's son is a boring nerd.", "A boring nerd with a PACKAGE."],
        slip: "You insulted the boy and left the argument standing.",
        source: [false, "He sent his marksheet. It's laminated. So is he, probably."],
      },
      {
        says: "Why are you getting so defensive?", trick: "Talking about your tone",
        why: "How you sound has nothing to do with who's right.",
        good: ["Say I am. Is it still the phone?", "It is ALWAYS the phone."],
        weak: ["I'm not defensive.", "Exactly what a defensive person would type."],
        bad: ["I'M NOT DEFENSIVE. YOU ARE.", "The whole group saw that. Your aunt is typing."],
        slip: "You proved the only part you could still have won.",
        source: [true, "I can hear your typing from here."],
      },
    ],
  },
  {
    id: "cat", name: "a cat in management", word: "CAT", photo: "cat", start: 46,
    line: "Regional Head of Synergy. Knocks things off desks.",
    about: "Your boss is a cat, and he loves meetings. You think an email is enough.",
    claim: "This meeting could have been an email.",
    win: "Meeting cancelled. People are crying in the corridor. Happy ones.",
    lose: "You are now the owner of this meeting. It repeats weekly, forever.",
    moves: [
      {
        says: "Interesting. Let's unpack why you hate teamwork.", trick: "The straw man",
        why: "You complained about a meeting. Teamwork wasn't even in the room.",
        good: ["I like the team. I don't like 9 am.", "Heard. Moving it to 8."],
        weak: ["I don't hate teamwork.", "That sounds like something to explore. In a meeting."],
        bad: ["Honestly? I hate everybody on this call.", "You're not on mute."],
        slip: "You became the straw man. HR has joined the call.",
        source: [true, "It's more of a feeling that I've scheduled."],
      },
      {
        says: "We've always done it this way.", trick: "Because it's old",
        why: "Doing something for years proves you can repeat it, not that it works.",
        good: ["We've also always finished late.", "That's part of the tradition."],
        weak: ["Well, things are allowed to change, no?", "Not in my calendar. It's colour coded."],
        bad: ["And we've always hated it.", "And yet, here you all are. That's called culture."],
        slip: "An old complaint isn't a reason either.",
        source: [false, "Here's the invite. From 2009. 'Quick sync.' Still repeating."],
      },
      {
        says: "Do you want a meeting, or do you want CHAOS?", trick: "Only two choices",
        why: "It hid all the other options, including the obvious one.",
        good: ["There's a third thing. It's called an email.", "I don't recognise that word."],
        weak: ["Could we maybe do a slightly shorter meeting?", "Great. A short meeting to plan it."],
        bad: ["Chaos, please.", "Approved. Chaos, Mondays, 9 to 11."],
        slip: "You picked from its menu. Always ask who wrote the menu.",
        source: [false, "It's a question. It has your name on it, and a deadline."],
      },
      {
        says: "I have nine lives of management experience.", trick: "Because I'm the boss",
        why: "Experience is nice. It still isn't a reason.",
        good: ["Great. So what's this meeting for?", "*slowly pushes a glass off the desk*"],
        weak: ["That's a lot of lives.", "And I spent all of them in this room."],
        bad: ["I have more experience than you, actually.", "Perfect. You're running it. Slides by noon."],
        slip: "You joined the contest, and you won. That was the trap.",
        source: [true, "My LinkedIn. I endorsed myself for 'cat'."],
      },
      {
        says: "Everybody else on this call seems happy.", trick: "Everybody says so",
        why: "Silence isn't agreement. Sometimes it's just the mute button.",
        good: ["They're on mute with the camera off.", "Yes. Happily."],
        weak: ["Are they?", "Let's go round the room. All forty of you."],
        bad: ["Nobody is. I asked everybody.", "You asked everybody? So you held a MEETING?"],
        slip: "You made up a poll. That's our job, and ours have links.",
        source: [true, "Forty thumbs up. Thirty-eight of them are me."],
      },
      {
        says: "Let's take this offline.", trick: "Running away, politely",
        why: "Moving an argument somewhere else isn't answering it.",
        good: ["Sure. By email?", "...I have trained you too well."],
        weak: ["OK, fine.", "Lovely. I've booked us a room. And lunch. No lunch."],
        bad: ["No. Let's do it now, for another hour.", "Love the energy. Meeting extended."],
        slip: "You asked for more meeting. In writing.",
        source: [true, "There are no sources offline. That's why I go there."],
      },
    ],
  },
  {
    id: "lion", name: "the group project leader", word: "LION", photo: "lion", start: 44,
    line: "Made the group chat. That was the last we heard of him.",
    about: "He led the group project and did nothing. Now he wants the marks.",
    claim: "You did none of the work.",
    win: "The lion has opened PowerPoint. Scientists are watching from a safe distance.",
    lose: "You're doing his slides too. He'd like a different font.",
    moves: [
      {
        says: "I was the leader. Leading IS the work.", trick: "Changing what a word means",
        why: "If 'work' can mean anything, it means nothing.",
        good: ["What did you lead us to?", "The deadline. Together. As a pride."],
        weak: ["Leaders help too, you know.", "I helped by believing in you."],
        bad: ["Then I was the leader as well.", "Amazing. Two leaders. Zero slides."],
        slip: "Now you've both done nothing, with a title.",
        source: [true, "It's on the title slide. My name is the big one."],
      },
      {
        says: "Who made the group chat? Exactly.", trick: "True, and it doesn't matter",
        why: "It did happen. It also took nine seconds.",
        good: ["You did. It's still called 'New group'.", "It's minimalist."],
        weak: ["Thanks for that, I guess.", "You're welcome. Put it in the credits."],
        bad: ["I would have made a much better group chat.", "And yet you didn't. Interesting."],
        slip: "Now it's about group chats, which is the one thing he did.",
        source: [false, "Screenshot. Created by me, 11:58 pm. Next question."],
      },
      {
        says: "If you tell the professor, we ALL fail.", trick: "Scaring you",
        why: "A threat isn't a reason. It's what people use when they've run out of them.",
        good: ["Or only the person with no slides does.", "Let's not bring facts into this."],
        weak: ["Isn't that a tiny bit dramatic, though?", "I'm a lion. This is my indoor voice."],
        bad: ["Fine. Then we all fail.", "So brave. Can you also print it?"],
        slip: "You took the threat and offered him a ride.",
        source: [true, "The professor doesn't know my name, and I'd like to keep it that way."],
      },
      {
        says: "I was about to start, and then you finished it.", trick: "Moving goalposts",
        why: "'About to' has no end date. That's what's so good about it.",
        good: ["You had six weeks.", "And I was building up to it."],
        weak: ["It was due in one hour.", "So I still had an hour. You rushed me."],
        bad: ["Fine, then you do the whole next one.", "Of course. *falls asleep instantly*"],
        slip: "You let this one go and he got a new promise out of it.",
        source: [true, "It's in my drafts. They're very draft."],
      },
      {
        says: "Lions rest up to 20 hours a day. That's just biology.", trick: "True, but not an excuse",
        why: "The fact is right. It explains the nap, not the empty slides.",
        good: ["That leaves four hours. Where are they?", "Lunch."],
        weak: ["Must be nice.", "It's exhausting. You wouldn't understand."],
        bad: ["You made that up. Nobody rests for 20 hours.", "It's in the encyclopedia. Under Me."],
        slip: "That one was true. Calling a true thing fake costs you everything else you say.",
        source: [false, "Every zoo on Earth. The Smithsonian, for a start. I'll wait. Lying down."],
      },
      {
        says: "The lioness says I did great.", trick: "A witness who isn't here",
        why: "She isn't here, and he's the one quoting her.",
        good: ["She did your hunting AND your slides.", "We're a team. She's most of it."],
        weak: ["Can I ask her?", "She's busy. With my slides."],
        bad: ["Well, MY mum says that I did great, so.", "OK. Let's get both of them on a call."],
        slip: "Mum isn't a source either. Sorry, mum.",
        source: [true, "She couldn't come to the phone. She's at work. Doing mine."],
      },
    ],
  },
  {
    id: "cobra", name: "the friend who owes you money", word: "SNAKE", photo: "cobra", start: 42,
    line: "'Bro I'll send it tonight.' That was in March.",
    about: "You lent him 500. He'd rather talk about something else.",
    claim: "You owe me five hundred.",
    win: "₹500 received. Frame it. This will never happen again.",
    lose: "You've lent him another two hundred. We watched you do it.",
    moves: [
      {
        says: "Wow. So money matters more to you than friendship?", trick: "Making you feel guilty",
        why: "It's not friendship or money. It's both, and one of them is late.",
        good: ["Both matter. Only one is overdue.", "*hisses in UPI*"],
        weak: ["No, of course not, I'd never say that.", "Great, then we're settled. Love you."],
        bad: ["Yes.", "Posting that. With music."],
        slip: "You took the bait whole, hook and everything.",
        source: [false, "Source: the look on my face. LOOK at it."],
      },
      {
        says: "I paid for the chai that one time.", trick: "Tiny sums, big energy",
        why: "The chai is real. It just isn't worth five hundred.",
        good: ["The chai was ten. You owe me 490.", "That chai had SENTIMENTAL value."],
        weak: ["That was ages ago.", "So was your five hundred. Funny how time works."],
        bad: ["You have never paid for anything in your life.", "CHAI. I literally just said chai."],
        slip: "You said 'never', and he had one example ready. He's always had it ready.",
        source: [false, "Here's the photo. That's you. That's the cup. That's my money."],
      },
      {
        says: "I'm sending it right now.", trick: "A promise instead of proof",
        why: "'Right now' has been going on since March.",
        good: ["Great, I'll wait here.", "The server is down. All of them. Worldwide."],
        weak: ["You said that in March.", "And I meant it in March."],
        bad: ["OK, no rush.", "NO RUSH. You all heard that. It's a contract."],
        slip: "You gave him the only two words he needed.",
        source: [true, "Screenshot is loading. Still loading. Do you have Wi-Fi?"],
      },
      {
        says: "If I pay you back, I have to pay EVERYONE back.", trick: "The slippery slope",
        why: "It does lead there. It's called owing people money.",
        good: ["Yes. That's how owing works.", "Sounds like a pyramid scheme."],
        weak: ["Wait, who's everyone?", "You don't want to see the spreadsheet."],
        bad: ["Fair enough. Then don't pay anybody.", "The first good idea you've ever had."],
        slip: "You just cancelled your own five hundred.",
        source: [true, "The spreadsheet is private. For your protection."],
      },
      {
        says: "You've changed since you got that internship.", trick: "Attacking you, not the point",
        why: "Maybe you did. The five hundred is exactly the same.",
        good: ["I changed. The five hundred didn't.", "It was a compliment, bro. Relax."],
        weak: ["Have I?", "Yeah. The old you used to lend."],
        bad: ["And you have always, always been a snake.", "That is LITERALLY my species."],
        slip: "True, but it isn't an argument. It's a zoology lesson.",
        source: [false, "You said 'let's sync' yesterday. Out loud. At a birthday."],
      },
      {
        says: "Bro, look at me. Snakes don't have pockets.", trick: "True, and it doesn't matter",
        why: "Correct about the pockets. Nobody asked where he keeps it.",
        good: ["You have a phone, though.", "Who told you that. Who have you been talking to."],
        weak: ["OK, fair.", "Case closed. Good talk."],
        bad: ["Yes they do. Everybody knows they do.", "Then show me the pocket. SHOW ME THE POCKET."],
        slip: "You called a true thing false, and now you're looking for a pocket on a snake.",
        source: [false, "I'm the source. Go on. Find one."],
      },
    ],
  },
  {
    id: "rhino", name: "a founder on LinkedIn", word: "RHINO", photo: "rhino", start: 41,
    line: "Visionary. Speaker. Charges at everything. Agree?",
    about: "He says successful people don't sleep. You like sleeping.",
    claim: "Sleeping eight hours is fine.",
    win: "The rhino is writing eleven paragraphs about how humble this made him.",
    lose: "Congratulations, you're the unpaid co-founder. It's a family here.",
    moves: [
      {
        says: "I wake up at 4 am, and look how successful I am.", trick: "After it, so because of it",
        why: "He also has breakfast. Nobody is crediting the toast.",
        good: ["You also inherited a field. Maybe that helped.", "I built that field from nothing. And a field."],
        weak: ["4 am sounds awful.", "That's a poor person's sentence. I have it on a mug."],
        bad: ["I wake up at 3.", "2:30. In the rain. Unpaid."],
        slip: "You joined the contest. There's no prize, and now you're tired.",
        source: [true, "The source is my morning. It has its own podcast."],
      },
      {
        says: "Winners don't sleep.", trick: "No real winner would",
        why: "Anybody who sleeps gets kicked out of 'winners', so he can never be wrong.",
        good: ["They do. They just don't post about it.", "Then how would they know they've won?"],
        weak: ["Some of them do.", "Not the ones I made up."],
        bad: ["Then I'm winning. I've been up since Tuesday.", "Hired. No salary. You'll love it."],
        slip: "You bought the rule because it was about you.",
        source: [true, "Page 1 of my book. The book is one page."],
      },
      {
        says: "So you want to lie in bed ALL day?", trick: "The straw man",
        why: "You said eight hours. He heard twenty-four.",
        good: ["Eight hours. A day has twenty-four.", "Not with THAT mindset."],
        weak: ["I mean, on some Sundays, yes, I do.", "This interview is over."],
        bad: ["Yes. For ever.", "Great quote. That's my next post. I've changed your name to 'a loser'."],
        slip: "You said the silly version for him. Now it's a post.",
        source: [false, "It was a question. A passionate one. I charge for those."],
      },
      {
        says: "I started with nothing. Just me, my dad's company and a dream.", trick: "Hiding the important part",
        why: "It went by quickly. It was the bit in the middle.",
        good: ["Say the middle part again, slowly.", "...and a DREAM."],
        weak: ["Wow, inspiring.", "I know. I cried while I was typing it."],
        bad: ["I had nothing either, and I'm doing better.", "DM me. I can teach you how to fail."],
        slip: "You swapped life stories and forgot to mention dad.",
        source: [true, "My dad can confirm. He's also my investor. And my first customer."],
      },
      {
        says: "If this offends you, you're not ready to hear it.", trick: "It can't lose",
        why: "If every answer proves you right, you haven't said anything.",
        good: ["And if I agree, I'm ready? So you can't lose?", "Now you're thinking like a founder."],
        weak: ["I'm not offended.", "You will be. Part two is out at noon."],
        bad: ["I AM offended.", "Engagement! Thank you! Tag a friend!"],
        slip: "You did exactly what the post was built for.",
        source: [true, "It came to me in an ice bath. I was the only witness."],
      },
      {
        says: "Agree?", trick: "Not an argument at all",
        why: "He hasn't said anything. It got four thousand likes.",
        good: ["With what?", "...nobody has ever asked me that."],
        weak: ["No.", "Love the energy. Agree?"],
        bad: ["Agree. So true. Needed this today.", "Thoughts?"],
        slip: "You agreed with nothing. In public. On the internet.",
        source: [true, "Source? I'm still waiting for the thoughts."],
      },
    ],
  },
  {
    id: "owl", name: "Professor Actually", word: "OWL", photo: "owl", start: 39,
    line: "Awake at 3 am, because somebody online used a comma wrong.",
    about: "He put tomatoes in the fruit salad, because a tomato is a fruit.",
    claim: "Tomatoes don't belong in a fruit salad.",
    win: "The owl has gone to look something up. We won't see it until spring.",
    lose: "You've been corrected in front of everybody. There will be a follow-up email.",
    moves: [
      {
        says: "Actually, botanically, the tomato is a berry.", trick: "True, and beside the point",
        why: "It's right. It's also lunch, and nobody wants it next to the mango.",
        good: ["True. I'm making lunch, not a textbook.", "I brought slides, though. So many slides."],
        weak: ["So is a banana.", "ACTUALLY, yes! We're friends now. Sit."],
        bad: ["No, it isn't. It's a vegetable. Look at it.", "Chapter four. Aloud, please."],
        slip: "That was the one thing it had right.",
        source: [false, "I brought three. They have footnotes. The footnotes have footnotes."],
      },
      {
        says: "You wrote 'your' instead of 'you're'. Argument over.", trick: "Spelling instead of the point",
        why: "A spelling mistake has never made a tomato sweeter.",
        good: ["Fixed. The tomato is still wrong.", "But the COMMA..."],
        weak: ["That was autocorrect, it does that sometimes.", "A true scholar turns it off."],
        bad: ["Your wrong.", "*hoots with joy*"],
        slip: "You did it again. It'll live off this for years.",
        source: [false, "Line two. I've circled it. In red. Twice."],
      },
      {
        says: "First, define 'salad'.", trick: "Definitions for ever",
        why: "Everybody knew what it meant five minutes ago.",
        good: ["This bowl. With no tomato in it.", "Crude. Clear. I hate that it works."],
        weak: ["Um. Cold food, but sort of mixed?", "So, cereal. Write that down, somebody."],
        bad: ["First, define 'define'.", "FINALLY. I've cleared my whole evening."],
        slip: "You wanted to win that, and it wanted to do that all night.",
        source: [false, "The dictionary. All twelve volumes. Get comfortable."],
      },
      {
        says: "I have a degree in this.", trick: "Because I'm an expert",
        why: "Experts are worth hearing, about the thing they're experts in.",
        good: ["In fruit salad?", "...in an adjacent field."],
        weak: ["Oh. Congratulations.", "Thank you. It's 'Professor'."],
        bad: ["Degrees are worthless.", "And that's how you end up with a tomato in your custard."],
        slip: "You threw out every expert to get rid of one owl.",
        source: [true, "It's framed. In my other tree."],
      },
      {
        says: "Statistically, most bowls contain no mango either.", trick: "A number that means nothing",
        why: "Most bowls are empty. That's a fact about cupboards.",
        good: ["How many of those are fruit salads?", "I'd have to go back and check the bowls."],
        weak: ["That's a bit sad.", "It's STATISTICS. It's meant to be sad."],
        bad: ["Please. All statistics are fake anyway.", "ALL of them? What percentage would you say?"],
        slip: "One bad number doesn't make numbers bad.",
        source: [true, "I counted the bowls in my kitchen. Both of them."],
      },
      {
        says: "I'm not saying it belongs there. I'm JUST asking questions.", trick: "Just asking questions",
        why: "It wants the point without having to defend it.",
        good: ["And I answered. It's no. Anything else?", "I had eleven more. They were laminated."],
        weak: ["To be fair, they're quite good questions, those.", "I know. I wrote them at 3 am."],
        bad: ["Stop asking questions!", "So you're AGAINST questions. Noted. Publicly."],
        slip: "Now you're the one who's scared of questions.",
        source: [true, "Questions don't need a source. I checked. I can't find where."],
      },
    ],
  },
  {
    id: "emu", name: "the emu", word: "EMU", photo: "emu", start: 38,
    line: "Undefeated since 1932. Has receipts. Real ones.",
    about: "In 1932, Australia's army lost to emus. You're trying to call it a draw.",
    claim: "Fine, the Emu War was a draw.",
    win: "You did what the Australian army couldn't.",
    lose: "Emus 2, humans 0.",
    moves: [
      {
        says: "1932. Your army brought machine guns. We brought legs. Who went home first?", trick: "None. That's what happened",
        why: "Sometimes they're simply right. Admit it, and people believe the rest of what you say.",
        good: ["OK. The first round was yours.", "Say 'all the rounds'. ...Fine. I'll take it."],
        weak: ["It was very sandy.", "We ALSO had sand. It's Australia."],
        bad: ["The army obviously let you win.", "Do write that in the report. Under 'dignity'."],
        slip: "It's on record. You're arguing with a record.",
        source: [false, "The army's own reports. Take your time. They're short, and so was the war."],
      },
      {
        says: "And we didn't even have a plan.", trick: "Showing off, quietly",
        why: "It's a boast in a small hat. Check whether it's true.",
        good: ["Every group had a lookout. That's a plan.", "...who told you about Kevin?"],
        weak: ["Yeah, it looked like it.", "And we STILL won. Think about that tonight."],
        bad: ["We didn't have one either.", "We could tell. We could tell from very far away."],
        slip: "You tried to lose together. There was a scoreboard.",
        source: [true, "No plan, no documents. Convenient, isn't it?"],
      },
      {
        says: "Name another bird that beat an army. I'll wait.", trick: "One win, for ever",
        why: "One good year in 1932 doesn't settle every argument since.",
        good: ["One win isn't a winning streak.", "It's a 100% record. Ask the owl."],
        weak: ["The pigeons on my balcony.", "Respect to the pigeons."],
        bad: ["Humans beat birds all the time.", "And you're PROUD of that? Read the room. It's birds."],
        slip: "You turned it into a contest that nobody here wants you to win.",
        source: [false, "It has its own Wikipedia page. Do you?"],
      },
      {
        says: "You only bring up the fences because you lost.", trick: "Guessing your reasons",
        why: "Why you say it doesn't change whether it's true.",
        good: ["Maybe. The fences worked, though.", "Do NOT say fences in this house."],
        weak: ["They're quite nice fences.", "They're FINE."],
        bad: ["You only bring up the war because you've got nothing else.", "I'm taller than you and I run at 50. What else is there?"],
        slip: "Guessing its reasons back got you kicked.",
        source: [true, "I can hear it in your voice. And your fence."],
      },
      {
        says: "So you think emus deserve NO respect?", trick: "The straw man",
        why: "You said 'draw'. That's already more respect than most birds get.",
        good: ["I said 'draw'. The rest was you.", "We have very small ears."],
        weak: ["You can have respect. Not my wheat.", "The wheat IS the respect."],
        bad: ["None at all.", "Kevin. KEVIN. Tell the others. It's happening again."],
        slip: "You said it. Out loud. To an emu.",
        source: [false, "That was a question. With a kick in it."],
      },
      {
        says: "Rematch, then. Any time. Any field.", trick: "A dare instead of a reason",
        why: "Being ready to fight doesn't make you right.",
        good: ["If you won, why do you need a rematch?", "...Kevin, get my coat. We're leaving."],
        weak: ["I have work tomorrow.", "So did the army."],
        bad: ["Fine. And this time I'll bring a machine gun.", "HA. Bring two. They did."],
        slip: "That was the exact plan last time. Word for word.",
        source: [true, "No source. Just legs."],
      },
    ],
  },
];

// ---------- the rules
export const KNOCKOUT = 88; // the share of the bar that ends it early, in either direction
const HIT = { good: 11, weak: -4, bad: -13 };
const COMBO = 2; // extra for every good one in a row, up to three
const QUICK = 3;
const SOURCE = { yes: 15, no: -14 };

export type Fight = { share: number; streak: number; at: number; asked: boolean };
export type Answer = { kind: Kind; quick?: boolean } | { kind: "source"; works: boolean };

export const startOf = (o: Opponent): Fight => ({ share: o.start, streak: 0, at: 0, asked: false });

/** Plain and without side effects, so a test can play thousands of fights in a second. */
export function hit(f: Fight, a: Answer): Fight {
  const good = a.kind === "good" || (a.kind === "source" && a.works);
  const change = a.kind === "source" ? (a.works ? SOURCE.yes : SOURCE.no) : HIT[a.kind] + (a.kind === "good" ? Math.min(f.streak, 3) * COMBO + (a.quick ? QUICK : 0) : 0);
  return { share: Math.max(0, Math.min(100, f.share + change)), streak: good ? f.streak + 1 : 0, at: f.at + 1, asked: f.asked || a.kind === "source" };
}
export const isOver = (f: Fight, moves: number) => f.share >= KNOCKOUT || f.share <= 100 - KNOCKOUT || f.at >= moves;
export const isWon = (f: Fight) => f.share > 50;

export type Dealt = Move & { options: { kind: Kind; say: string; answer: string }[] };
/** The same seed gives the same fight, so the server and the browser agree. The last line is the punchline, so it stays last. */
export function deal(o: Opponent, seed: number): Dealt[] {
  const moves = [...shuffle(o.moves.slice(0, -1), seed), o.moves.at(-1)!];
  return moves.map((m, i) => ({ ...m, options: shuffle((["good", "weak", "bad"] as const).map((kind) => ({ kind, say: m[kind][0], answer: m[kind][1] })), seed * 31 + i * 7 + 3) }));
}

/** What a link from a friend says: which animal, and how much of the bar they had at the end. Anything odd in it is ignored. */
export type Challenge = { at: number; beat: number };
export function readChallenge(vs: unknown, beat: unknown): Challenge | null {
  const at = OPPONENTS.findIndex((o) => o.id === vs);
  const share = typeof beat === "string" && /^\d{1,3}$/.test(beat) ? Number(beat) : NaN;
  return at >= 0 && share > 50 && share <= 100 ? { at, beat: share } : null;
}
export const challengePath = (o: Opponent, share: number) => `/fight?${new URLSearchParams({ vs: o.id, beat: String(share) })}`;

/** `beaten` is how many you have beaten. You can always go back to an old one. */
export const isOpen = (index: number, beaten: number) => index <= beaten;
