import type { PhotoId } from "./photos";
import { shuffle } from "./shuffle";

/** Events for Time machine. All of them are in our cards or group chats, where the sources are. One for each year. */
export type Moment = { year: number; what: string; photo: PhotoId };

export const MOMENTS: Moment[] = [
  { year: 1776, what: "The US declares independence", photo: "declaration" },
  { year: 1784, what: "A war's only shot hits a soup kettle", photo: "kettle" },
  { year: 1859, what: "Two armies face each other over a dead pig", photo: "pig" },
  { year: 1897, what: "Politicians in Indiana vote for a wrong pi", photo: "pie" },
  { year: 1932, what: "Australia sends soldiers after emus", photo: "emu" },
  { year: 1945, what: "The Soviets give the US ambassador a gift that listens", photo: "seal" },
  { year: 1957, what: "The first satellite goes up and beeps", photo: "rocket" },
  { year: 1959, what: "A rhino wins 100,000 votes in Brazil", photo: "rhino" },
  { year: 1967, what: "Sweden switches to the other side of the road", photo: "switch" },
  { year: 1969, what: "People walk on the Moon", photo: "moon" },
  { year: 1979, what: "A rabbit charges at the US president's boat", photo: "rabbit" },
  { year: 1981, what: "A dog is elected mayor in California", photo: "dog" },
  { year: 1984, what: "Canada and Denmark start leaving bottles on an island", photo: "island" },
  { year: 1989, what: "The Berlin Wall opens after a muddled press conference", photo: "wall" },
  { year: 1991, what: "The Soviet Union ends", photo: "phones" },
  { year: 1996, what: "One Indian seat gets 1,033 candidates", photo: "voters" },
  { year: 1997, what: "A former Soviet leader stars in a pizza advert", photo: "pizza" },
  { year: 1999, what: "A Mars probe is lost because of the wrong units", photo: "orbiter" },
  { year: 2002, what: "Turkmenistan renames the months", photo: "calendar" },
  { year: 2003, what: "The US Congress renames french fries", photo: "fries" },
  { year: 2006, what: "Pluto stops being a planet", photo: "pluto" },
  { year: 2007, what: "The Swiss army wanders into Liechtenstein", photo: "village" },
  { year: 2010, what: "A joke party wins the city of Reykjavik", photo: "polarbear" },
  { year: 2011, what: "Samoa skips a Friday", photo: "beach" },
  { year: 2015, what: "India and Bangladesh swap their tiny enclaves", photo: "enclaves" },
  { year: 2016, what: "The internet names a ship Boaty McBoatface", photo: "ship" },
  { year: 2020, what: "The UK finally leaves the EU", photo: "bus" },
];
export const TO_PLACE = 5;

/** One event to start the timeline with, and five to place. */
export function dealMoments(seed: number): { start: Moment; cards: Moment[] } {
  const [start, ...cards] = shuffle(MOMENTS, seed).slice(0, TO_PLACE + 1);
  return { start, cards };
}

/** Where a card really belongs in a sorted line: before the first one that is later. */
export function slotFor(line: Moment[], card: Moment): number {
  const i = line.findIndex((m) => m.year > card.year);
  return i === -1 ? line.length : i;
}

export function timelineVerdict(right: number): string {
  if (right === TO_PLACE) return "Are you a historian, or were you just there?";
  if (right >= 3) return "History would like to hire you. Part-time. Unpaid.";
  if (right >= 1) return "Time is a circle, apparently, and you got dizzy.";
  return "You put the Moon landing before the wheel. How did they get there?";
}

/** What a gap in the timeline is called. Gap 0 is before everything. */
export function gapName(line: Moment[], gap: number): string {
  if (gap === 0) return `Before ${line[0].year}`;
  if (gap === line.length) return `After ${line[gap - 1].year}`;
  return `Between ${line[gap - 1].year} and ${line[gap].year}`;
}
