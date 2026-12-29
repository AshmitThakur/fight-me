import { unstable_cache } from "next/cache";
import { createAsk } from "./ai/ask";
import { getNews } from "./news";
import { writeLines } from "./news-lines";

/** The AI is asked once for each set of headlines, however often the page is built. A failure isn't kept, so it is tried again. */
const write = unstable_cache((headlines: string[]) => writeLines(headlines, createAsk()), ["news lines"], { revalidate: 86_400 });

export const getTodaysNews = (count: number) => getNews(count, { write }).catch(() => []);
