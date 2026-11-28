"use client";

import { Children, useId, useRef, useState } from "react";

// Two or more panels behind a glass segmented control. Only one panel shows
// at a time, which saves the space of stacking them.
export default function Slicer({ labels, label, children }) {
  const [at, setAt] = useState(0);
  const [moved, setMoved] = useState(false);
  const pick = (i) => {
    setAt(i);
    setMoved(true);
  };
  const tabs = useRef([]);
  const id = useId();
  const panels = Children.toArray(children);

  // Arrow keys move between tabs, as in any tab list.
  const onKeyDown = (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = (at + by + labels.length) % labels.length;
    pick(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="slicer">
      <div className="slicer__tabs" role="tablist" aria-label={label} style={{ "--at": at, "--n": labels.length }} onKeyDown={onKeyDown}>
        <span className="slicer__lens" aria-hidden="true">
          {/* Re-keyed on every move so the lens squishes as it slides. */}
          <span key={at} className="slicer__glass" data-moved={moved} />
        </span>
        {labels.map((text, i) => (
          <button
            key={text}
            ref={(el) => (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === at}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === at ? 0 : -1}
            onClick={() => pick(i)}
          >
            {text}
          </button>
        ))}
      </div>
      {panels.map((panel, i) => (
        <div key={i} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={i !== at} className="slicer__panel">
          {panel}
        </div>
      ))}
    </div>
  );
}
