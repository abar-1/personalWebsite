"use client";

import Image from "next/image";
import { useRef, useState } from "react";

// Thumbnails, or a swipeable strip of slides, that open full screen. Swipe,
// arrow keys or buttons move between them.
export default function Gallery({ photos, title, variant = "thumbs" }) {
  const dialog = useRef(null);
  const track = useRef(null);
  const strip = useRef(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [at, setAt] = useState(0); // the slide showing in the strip

  const jump = (i, behavior) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior });
  const show = (i) => {
    setIndex(i);
    setOpen(true);
    dialog.current.showModal();
    requestAnimationFrame(() => requestAnimationFrame(() => jump(i, "instant")));
  };
  const step = (by, behavior) => {
    const next = Math.max(0, Math.min(photos.length - 1, index + by));
    setIndex(next);
    jump(next, behavior);
  };
  const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
  const onKeyDown = (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    step(e.key === "ArrowRight" ? 1 : -1, "instant");
  };

  const slide = (by) => {
    const el = strip.current;
    el.scrollTo({ left: Math.max(0, Math.min(photos.length - 1, at + by)) * el.clientWidth, behavior: smooth() });
  };

  return (
    <>
      {variant === "carousel" ? (
        <div className="slides">
          <div ref={strip} className="slides__track" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            {photos.map((p, i) => (
              <button key={p.src} type="button" className="slides__slide" onClick={() => show(i)} aria-label={`View ${title}, ${p.alt}, full screen`}>
                <Image src={p.src} alt="" fill sizes="(max-width: 899px) 85vw, 680px" />
              </button>
            ))}
          </div>
          {photos.length > 1 && (
            <div className="slides__bar">
              <button type="button" onClick={() => slide(-1)} disabled={at === 0} aria-label={`Previous ${title} picture`}>
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <span>{at + 1} / {photos.length}</span>
              <button type="button" onClick={() => slide(1)} disabled={at === photos.length - 1} aria-label={`Next ${title} picture`}>
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          )}
        </div>
      ) : (
        <ul className="thumbs">
          {photos.map((p, i) => (
            <li key={p.src}>
              <button type="button" onClick={() => show(i)} aria-label={`View ${title}, ${p.alt}, full screen`}>
                <Image src={p.src} alt="" fill sizes="240px" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog
        ref={dialog}
        className="viewer"
        aria-label={`${title} pictures`}
        onClose={() => setOpen(false)}
        onKeyDown={onKeyDown}
      >
        {open && (
          <div
            ref={track}
            className="viewer__track"
            onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          >
            {photos.map((p) => (
              <div key={p.src} className="viewer__slide" onClick={(e) => e.target === e.currentTarget && dialog.current.close()}>
                <div className="viewer__frame">
                  <Image src={p.src} alt={`${title}, ${p.alt}`} fill sizes="100vw" />
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="viewer__bar">
          {photos.length > 1 && (
            <>
              <button type="button" onClick={() => step(-1, smooth())} disabled={index === 0}>Previous</button>
              <span aria-live="polite">{index + 1} of {photos.length}</span>
              <button type="button" onClick={() => step(1, smooth())} disabled={index === photos.length - 1}>Next</button>
            </>
          )}
          <button type="button" onClick={() => dialog.current.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}
