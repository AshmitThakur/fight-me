import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import saved from "../../../eval/report.json";
import { STANCES, type Reports } from "@/lib/eval";
import { SITE } from "@/lib/site";

const { practice, final } = saved as unknown as Reports; // both null until "npm run eval" has run
const report = final ?? practice;
const whole = (share: number) => `${Math.round(share * 100)}%`;
const SAID = { for: "yeah", against: "nah", mixed: "meh", none: "no side" };

export const metadata: Metadata = { title: "How it works" };

const RULES = [
  ["We roast arguments, never sides", "Both sides get the same number of slots, the same layout and the same jokes. The page never names a winner."],
  ["Every argument needs a receipt", "A quote has to appear word for word in the post it links to. If it doesn't, our code throws it out."],
  ["Except for one line, which is ours","The point against you, right after you pick, is written by us. Both sides of every debate got one, about equally long. It's an argument and not a fact, so it comes without a link."],
  ["\"Trust me bro\" doesn't mean false", "It means the post gives no source. The claim could still be true, so go and check."],
  ["We don't care who said it", "Names are used for a moment, so one person can't fill the map, and then dropped. They are never saved or shown."],
  ["We never put words in anyone's mouth", "In the history group chats only countries, crowds, animals and things talk. The dates and numbers are real, and the messages are jokes."],
  ["Some topics aren't funny", "War, deaths and abuse switch the jokes off by themselves."],
  ["Your points stay on your phone", "Levels and badges are saved in your browser and nowhere else. We never save which side you picked, not even there."],
  ["Three websites aren't the world", "Bluesky, Hacker News and Lemmy each have their own crowd. So where there is a proper poll, we show it next to the posts."],
  ["Too close to call means too close to call", "Reading 120 posts can't tell 52% from 48%. When a gap could be luck, the page says so."],
];

export default function AboutPage() {
  return (
    <div className="wrap pb-20 pt-8 sm:pt-12">
      <h1 className="display text-[clamp(2.6rem,7vw,6rem)]">House rules</h1>
      <p className="mb-14 mt-4 max-w-2xl text-xl text-muted">{SITE.tagline} You type a topic, we read up to 120 public posts, sort them into yeah, nah and meh, and show the best argument on each side.</p>
      <dl>
        {RULES.map(([rule, why]) => (
          <div key={rule} className="grid gap-x-16 gap-y-2 border-t border-line py-7 lg:grid-cols-[5fr_7fr]">
            <dt className="display text-[1.7rem]">{rule}</dt>
            <dd className="max-w-xl text-lg">{why}</dd>
          </div>
        ))}
      </dl>
      {report && (
        <section className="mt-16">
          <h2 className="display text-[clamp(2.1rem,4.2vw,3.4rem)]">How often is the AI right?</h2>
          <p className="mt-4 max-w-2xl text-lg">
            We sorted {report.posts} posts by hand and gave the same posts to the AI.{final ? " We had kept these aside, and only tested on them once, at the end." : " We used these posts to improve its instructions, so this number is too kind. The final test is still to come."} It agreed with us on <strong>{report.right} of them ({whole(report.accuracy)})</strong>. Always giving the most common answer would get {whole(report.baseline)}. It got {report.opposite} completely backwards.
          </p>
          {final && practice && <p className="mt-3 max-w-2xl text-lg">On the {practice.posts} posts we used to improve it, it was right on {whole(practice.accuracy)}, where the most common answer gets {whole(practice.baseline)}.</p>}
          <p className="mt-3 max-w-2xl text-lg">
            Then we turned the claims around, so &ldquo;ban phones&rdquo; became &ldquo;allow phones&rdquo;. The AI should turn around too, and it did for {report.mirror.turned} of {report.mirror.posts} posts.
          </p>
          <div className="mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-2">
            <table className="w-full max-w-lg tabular-nums">
              <caption className="pb-2 text-left text-muted">What the AI said, for each answer of ours</caption>
              <thead>
                <tr>
                  <th scope="col" className="py-2 text-left font-medium">Ours</th>
                  {STANCES.map((s) => <th key={s} scope="col" className="py-2 text-right font-medium">{SAID[s]}</th>)}
                </tr>
              </thead>
              <tbody>
                {STANCES.map((truth, i) => (
                  <tr key={truth} className="border-t border-line">
                    <th scope="row" className="py-2 text-left font-medium">{SAID[truth]}</th>
                    {report.table[i].map((n, j) => <td key={j} className={`py-2 text-right ${i === j ? "font-bold" : "text-muted"}`}>{n}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="max-w-md text-muted">With {report.posts} posts, the real number is probably between {whole(report.low)} and {whole(report.high)}. Measured on {new Date(report.madeAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })} with {report.models.join(" and ")}. One person did the sorting by hand, and people disagree about posts too.</p>
          </div>
        </section>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-8 bg-nah text-ink">
        <Photo id="argue" sizes="24rem" className="h-64 flex-[1_1_18rem] object-[70%_30%]" />
        <p className="max-w-xl flex-[1_1_16rem] px-8 pb-8 text-lg sm:py-8">{SITE.name} shows what people are arguing, not what is true. An AI does the sorting, and it makes mistakes. So every quote links to its post, and you can check any of them yourself.</p>
      </div>
    </div>
  );
}
