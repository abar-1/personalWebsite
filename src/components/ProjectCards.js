"use client";

import { Children, useEffect, useRef, useState } from "react";

const Arrow = ({ d }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Project cards in a row, the current one centred and its neighbours peeking
// in dimmed on either side. Swipe, scroll, the side buttons, or a click on a
// neighbour moves between them.
export default function ProjectCards({ children }) {
  const track = useRef(null);
  const [at, setAt] = useState(0);
  const cards = Children.toArray(children);

  useEffect(() => {
    const el = track.current;
    let frame = 0;
    // The current card is whichever sits closest to the middle.
    const measure = () => {
      const mid = el.scrollLeft + el.clientWidth / 2;
      const gaps = [...el.children].map((c) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid));
      setAt(gaps.indexOf(Math.min(...gaps)));
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    frame = requestAnimationFrame(measure);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = (i) => {
    const el = track.current;
    const card = el.children[Math.max(0, Math.min(cards.length - 1, i))];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2, behavior: still ? "instant" : "smooth" });
  };

  return (
    <div className="pcards">
      <ul ref={track} className="pcards__track">
        {cards.map((card, i) => (
          <li
            key={card.key ?? i}
            className="pcard"
            data-active={i === at}
            aria-current={i === at ? "true" : undefined}
            // A click on a dimmed neighbour brings it to the middle instead of
            // opening whatever was under the pointer.
            onClickCapture={(e) => {
              if (i === at) return;
              e.preventDefault();
              e.stopPropagation();
              go(i);
            }}
          >
            {card}
          </li>
        ))}
      </ul>
      <button type="button" className="pcards__nav pcards__nav--prev" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous project">
        <Arrow d="M10 3.5 5.5 8l4.5 4.5" />
      </button>
      <button type="button" className="pcards__nav pcards__nav--next" onClick={() => go(at + 1)} disabled={at === cards.length - 1} aria-label="Next project">
        <Arrow d="M6 3.5 10.5 8 6 12.5" />
      </button>
    </div>
  );
}
