"use client";

/** Flips the theme and remembers it on this device. Both labels are in the page and CSS shows the right one, so nothing flashes. */
export function ThemeSwitch() {
  function flip() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Private windows can refuse. The theme still changes for this visit.
    }
  }

  return (
    <button type="button" onClick={flip} className="pill shrink-0 px-0 text-[15px] max-sm:w-11 max-sm:justify-center sm:px-[1.15rem]">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 sm:hidden" fill="currentColor"><path d="M12 3 A9 9 0 1 0 12 21 Z" /><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      <span className="max-sm:sr-only dark:hidden">Lights off</span>
      <span className="hidden dark:inline max-sm:sr-only">Lights on</span>
    </button>
  );
}
