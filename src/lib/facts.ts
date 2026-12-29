import type { PhotoId } from "./photos";

/** Fun facts. Each one was read on 29 December 2026 on the page it links to. `says` is the fact, `more` is the part that makes it better. */
export type Fact = { says: string; more: string; photo: PhotoId; source: string; url: string };

const wiki = (page: string) => ({ source: "Wikipedia", url: `https://en.wikipedia.org/wiki/${page}` });

export const FACTS: Fact[] = [
  { says: "One evening in 1930, the BBC announced that there was no news.", more: "\"Good evening. Today is Good Friday. There is no news.\" Then they played the piano until the time was up. Imagine.", photo: "newspaper", source: "Atlas Obscura", url: "https://www.atlasobscura.com/articles/bbc-no-news-today" },
  { says: "Two pigs called Hamlet and Omelette learned to play a video game.", more: "They used a joystick, with their noses. They were good enough that it couldn't have been luck. You still can't do the third level.", photo: "pig", source: "Frontiers in Psychology", url: "https://www.frontiersin.org/news/2021/02/11/frontiers-psychology-domestic-pigs-remarkably-intelligent-can-learn-play-video-games-operate-joystick-snout" },
  { says: "\"Shampoo\" is a Hindi word.", more: "It comes from \"champo\", an order to massage somebody's head. So every shampoo advert is a stranger shouting in Hindi at your hair.", photo: "bath", ...wiki("Shampoo") },
  { says: "A London bus once jumped over a gap in Tower Bridge, because the bridge was opening.", more: "The driver, Albert Gunter, saw the road go up and hit the accelerator. His reward in 1952 was £10 and some time off.", photo: "bus", source: "Tower Bridge", url: "https://www.towerbridge.org.uk/stories/bus-jump" },
  { says: "For years, a big American dictionary contained a word that doesn't exist.", more: "Someone's note said \"D or d\", short for density. It was typed as \"Dord\", and it got its own entry in 1934. It took five years for anybody to notice.", photo: "dictionary", ...wiki("Dord") },
  { says: "When England lost a penalty shootout in 1990, the whole country put the kettle on at once.", more: "Demand for electricity jumped by 2,800 megawatts, the biggest TV surge ever recorded there. That's grief, measured in tea.", photo: "kettle", ...wiki("TV_pickup") },
  { says: "Parts of the Great Wall of China are held together with sticky rice.", more: "Builders in the Ming dynasty mixed rice soup into the mortar. It's still standing. Your flat has a crack from last summer.", photo: "greatwall", ...wiki("Sticky_rice_mortar") },
  { says: "Emu dads sit on the eggs for eight weeks without eating, drinking or going to the toilet.", more: "They lose a third of their weight. The mum has left by then. Suddenly the army losing makes more sense.", photo: "emu", ...wiki("Emu") },
  { says: "Alexander Graham Bell wanted you to answer the phone with \"ahoy\".", more: "It was his telephone, after all. But Thomas Edison said \"hello\", and Edison won. We were this close.", photo: "phones", ...wiki("Ahoy_(greeting)") },
  { says: "Snakes and ladders comes from ancient India, and it was about your sins.", more: "Ladders were good deeds, snakes were bad ones. The old boards had more snakes than ladders, because being good is harder. No pressure, kids.", photo: "cobra", ...wiki("Snakes_and_ladders") },
  { says: "In 1712, Sweden had a 30 February.", more: "They were halfway through changing calendars, gave up, and needed an extra day to get back. Some Swede turned zero that year and stayed there.", photo: "calendar", ...wiki("February_30") },
  { says: "Hawaiian pizza was invented in Canada, by a Greek.", more: "Sam Panopoulos, 1962, in Ontario. No part of that sentence is Hawaii.", photo: "pizza", ...wiki("Hawaiian_pizza") },
  { says: "Since we discovered Pluto, it hasn't even finished one lap.", more: "One trip round the Sun takes it 248 years. It was found in 1930 and it's back in 2178. We kicked it out before its first birthday.", photo: "pluto", ...wiki("Pluto") },
  { says: "Polar bears aren't white.", more: "Their skin is black, and the fur has no colour at all. It only looks white because of how it scatters light. The bear has never felt the need to mention it.", photo: "polarbear", ...wiki("Polar_bear") },
  { says: "Cats can't taste sugar.", more: "The gene for it is broken, in wild cats too. So when the cat steals your cake, it isn't about the cake.", photo: "cat", ...wiki("Cat") },
  { says: "Owls can't move their eyes.", more: "Their eyes are fixed, so they turn the whole head instead, up to 270 degrees. An owl can't roll its eyes at you. It has to use its neck.", photo: "owl", ...wiki("Owl") },
  { says: "The Moon is leaving us.", more: "It moves about 4 centimetres further away every year. We measured it with mirrors that astronauts left up there. It's slow, but it's not subtle.", photo: "moon", ...wiki("Moon") },
  { says: "Ducks sleep with one eye open.", more: "The ones at the edge of the group keep half their brain awake and one eye on the outside. That's also how you sleep on a train.", photo: "duck", ...wiki("Unihemispheric_slow-wave_sleep") },
  { says: "Kashmir has a post office that floats.", more: "It's on a houseboat on Dal Lake in Srinagar, and its stamp shows a man rowing. Your parcel is still delayed.", photo: "clerks", source: "The National", url: "https://thenationalnews.com/arts-culture/2023/05/19/a-look-inside-the-worlds-only-floating-post-office-on-kashmirs-dal-lake" },
  { says: "A rhino's horn is made of the same stuff as your fingernails.", more: "It's keratin, nearly all the way through. The rhino is charging at you with a very serious manicure.", photo: "rhino", ...wiki("Rhinoceros") },
];
