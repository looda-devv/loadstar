"use client";

import { useEffect, useRef, useState } from "react";

const DURATION_MS = 300;

/**
 * Height-animated disclosure for the inline "create" forms. Measures its own
 * content so the transition works without a hard-coded max-height, and drops to
 * `height: auto` once open so a growing form (validation errors, extra fields)
 * isn't clipped.
 *
 * Once fully closed it also goes `visibility: hidden`, which takes the fields
 * out of the tab order — a zero-height overflow-hidden box still catches keyboard
 * focus otherwise, stranding the user in an invisible form.
 */
export default function Collapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const [settled, setSettled] = useState(false);
  const [hidden, setHidden] = useState(!open);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;

    if (!open) {
      // Pin the current height before collapsing, or the transition has nothing to run from.
      setHeight(el.scrollHeight);
      setSettled(false);
      const frame = requestAnimationFrame(() => setHeight(0));
      const timer = setTimeout(() => setHidden(true), DURATION_MS);
      return () => {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
      };
    }

    setHidden(false);
    setHeight(el.scrollHeight);
    const timer = setTimeout(() => setSettled(true), DURATION_MS + 20);
    return () => clearTimeout(timer);
  }, [open, children]);

  return (
    <div
      style={{ height: open && settled ? "auto" : height }}
      className={`overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        hidden ? "invisible" : ""
      }`}
      aria-hidden={!open}
    >
      <div ref={innerRef} className={open ? "animate-fade-up" : "opacity-0 transition-opacity duration-200"}>
        {children}
      </div>
    </div>
  );
}
