/** The whole menu. `also` are the pages that belong to a place, so the menu shows where you are. */
export const PLACES = [
  { href: "/", name: "Home", also: [] },
  { href: "/debates", name: "Debates", also: ["/debate", "/map", "/posts"] },
  { href: "/play", name: "Games", also: ["/fight", "/mod", "/guess", "/higher", "/lineup", "/timeline", "/lore", "/me"] },
  { href: "/now", name: "Today", also: ["/today", "/chats", "/facts"] },
] as const;

/** The pages under "Today". They have a second row of links at the top. */
export const TODAY = [
  { href: "/now", name: "News" },
  { href: "/today", name: "On this day" },
  { href: "/chats", name: "Group chats" },
  { href: "/facts", name: "Fun facts" },
] as const;

export const isHere = (place: { href: string; also?: readonly string[] }, path: string) => place.href === path || (place.also ?? []).some((a) => path === a || path.startsWith(`${a}/`));
