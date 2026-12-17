"use client";

import { useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";

const emptySubscribe = () => () => {};

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === "dark";

  const handleToggle = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextTheme = isDark ? "light" : "dark";
    const doc = document as ViewTransitionDocument;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!doc.startViewTransition || prefersReducedMotion) {
      setTheme(nextTheme);
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : e.clientX;
    const y = rect ? rect.top + rect.height / 2 : e.clientY;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    document.documentElement.classList.add("theme-transitioning");

    const transition = doc.startViewTransition(() => {
      const root = document.documentElement;
      root.classList.remove("light", "dark");
      root.classList.add(nextTheme);
      root.style.colorScheme = nextTheme;
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    try {
      await transition.ready;
    } catch {
      document.documentElement.classList.remove("theme-transitioning");
      return;
    }

    document.documentElement.classList.remove("theme-transitioning");

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 750,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  };

  if (!mounted) {
    return (
      <div
        className="w-[34px] sm:w-[84px] h-[34px] rounded-full bg-card/50 backdrop-blur-md border border-[#ffb3c6]/40 dark:border-accent/20 shrink-0"
        aria-hidden="true"
      />
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={handleToggle}
      className={`relative inline-flex items-center w-[34px] sm:w-[84px] h-[34px] rounded-full p-[3px] border backdrop-blur-md shrink-0 cursor-pointer select-none transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
        isDark
          ? "bg-[#1A1016]/75 border-accent/35 shadow-[inset_0_2px_8px_rgba(0,0,0,0.6),0_0_16px_rgba(255,128,171,0.18)] hover:border-accent/60"
          : "bg-[#fff0f3]/75 border-[#ffb3c6]/60 shadow-[inset_0_2px_6px_rgba(216,17,89,0.12),0_4px_14px_rgba(255,179,198,0.3)] hover:border-accent/50"
      }`}
    >
      {/* LIGHT label (visible on right on sm+ when in light mode) */}
      <span
        className={`hidden sm:inline-block absolute right-2.5 text-[10px] font-extrabold tracking-[0.07em] uppercase transition-opacity duration-200 pointer-events-none ${
          isDark ? "opacity-0" : "opacity-100 text-foreground/75"
        }`}
      >
        LIGHT
      </span>

      {/* DARK label (visible on left on sm+ when in dark mode) */}
      <span
        className={`hidden sm:inline-block absolute left-2.5 text-[10px] font-extrabold tracking-[0.07em] uppercase transition-opacity duration-200 pointer-events-none ${
          isDark ? "opacity-100 text-foreground/75" : "opacity-0"
        }`}
      >
        DARK
      </span>

      {/* Sliding Glassmorphic Knob (centered icon-only on < sm, slides on sm+) */}
      <span
        className={`relative z-10 flex items-center justify-center w-[26px] h-[26px] rounded-full backdrop-blur-sm border transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          isDark
            ? "translate-x-0 sm:translate-x-[50px] bg-[#2c1926]/90 border-accent/50 shadow-[0_2px_10px_rgba(255,128,171,0.35),inset_0_1px_1px_rgba(255,255,255,0.2)]"
            : "translate-x-0 bg-white/90 border-[#ffb3c6]/60 shadow-[0_2px_8px_rgba(216,17,89,0.22),inset_0_1px_1px_rgba(255,255,255,1)]"
        }`}
      >
        {isDark ? (
          /* Crescent Moon + Two Sparkle Stars */
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-3.5 h-3.5 text-accent drop-shadow-[0_0_6px_rgba(255,128,171,0.65)]"
            aria-hidden="true"
          >
            <path
              d="M14.5 5.2a7 7 0 1 0 5.3 11.4 5.8 5.8 0 0 1-5.3-11.4Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16.2 7.2l.45 1.15 1.15.45-1.15.45-.45 1.15-.45-1.15-1.15-.45 1.15-.45.45-1.15Z"
              fill="currentColor"
            />
            <path
              d="M19.3 10.7l.32.8.8.32-.8.32-.32.8-.32-.8-.8-.32.8-.32.32-.8Z"
              fill="currentColor"
            />
          </svg>
        ) : (
          /* Sun Icon (circle + 8 rays) */
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-3.5 h-3.5 text-accent"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="4.2"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M12 2.8v2.1M12 19.1v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.8 12h2.1M19.1 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </span>
    </button>
  );
}
