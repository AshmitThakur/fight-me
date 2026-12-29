import { cache } from "react";
import { getWorkingStore } from "@/lib/map/store";
import { toView, type MapView } from "@/lib/map/view";
import { SAMPLE_MAP, SAMPLE_SLUG } from "@/lib/sample";

/** `cache` makes the page and its title share one question to the database. */
export const getMap = cache(async (slug: string): Promise<MapView | null> => {
  if (slug === SAMPLE_SLUG) return SAMPLE_MAP;
  const map = await (await getWorkingStore()).load(slug);
  return map && toView(map);
});
