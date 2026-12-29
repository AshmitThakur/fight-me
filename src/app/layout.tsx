import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TabBar } from "@/components/TabBar";
import { Toasts } from "@/components/Toasts";
import { SITE } from "@/lib/site";
import "./globals.css";

// The fonts come from our own server, so opening the site doesn't tell Google who is reading it.
// Anybody can be set to any width from 50% to 150%, which is what lets a word be a chart.
const anybody = localFont({ src: "../../public/fonts/anybody.woff2", variable: "--font-anybody", weight: "100 900" });
const schibsted = localFont({ src: "../../public/fonts/schibsted.woff2", variable: "--font-schibsted", weight: "400 900" }); // made for news

export const metadata: Metadata = {
  title: { default: `${SITE.name}: pick a side, then meet the other one`, template: `%s | ${SITE.name}` },
  description: `${SITE.tagline} Every claim is linked. We roast arguments, never sides.`,
  icons: { icon: "/icon.svg", apple: "/app-icon/180" },
};

export const viewport: Viewport = {
  viewportFit: "cover", // use the whole screen on phones with a notch. The CSS keeps things clear of it.
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f7f6f9" }, { media: "(prefers-color-scheme: dark)", color: "#17141c" }],
};

/** Runs before anything is drawn: the saved theme, or the device's, and whether things may move. Doing this later would flash the wrong one. */
const setTheme = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}try{if(localStorage.getItem("still"))document.documentElement.dataset.still=""}catch(e){}document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the script adds data-theme before React starts, which is expected.
    <html lang="en" className={`${anybody.variable} ${schibsted.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: setTheme }} />
      </head>
      <body className="flex min-h-full flex-col pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] max-sm:pb-[calc(4rem+env(safe-area-inset-bottom))]">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <TabBar />
        <Toasts />
      </body>
    </html>
  );
}
