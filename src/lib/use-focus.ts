"use client";

import { useRef } from "react";

/** After a big change on the screen: back to the top, and the heading gets the focus, so screen readers read what is new. */
export function useFocusTop() {
  const top = useRef<HTMLHeadingElement>(null);
  function go(change: () => void) {
    change();
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    });
  }
  return { top, go };
}
