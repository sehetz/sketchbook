// ============================================
// IrisSubItem.jsx – Nested row inside an IrisDrawer
// Matches CaseTeaser (skills) layout exactly:
// case-line grows on open, teaser-wipe body,
// text left + 3×4 image right.
// Controlled: isOpen + onToggle from IrisDrawer.
// ============================================
import { useEffect, useRef } from "react";

export default function IrisSubItem({ title, description, imageSrc, imageAlt = "", index = 0, isOpen, onToggle }) {
  const lineRef = useRef(null);

  // Scroll into view when opened – same timing as Teaser (case)
  useEffect(() => {
    if (!isOpen || !lineRef.current) return;
    const timer = setTimeout(() => {
      const rect = lineRef.current.getBoundingClientRect();
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      window.scrollTo({ top: rect.top + scrollTop, behavior: "smooth" });
    }, 120);
    return () => clearTimeout(timer);
  }, [isOpen]);

  return (
    <div className="case-teaser">
      {/* Row header – exactly like case-line */}
      <div
        ref={lineRef}
        className={`case-line${isOpen ? " case-line--open" : ""}${index > 0 ? " border-top-dotted" : ""}`}
        onClick={onToggle}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onToggle()}
        aria-expanded={isOpen}
      >
        <div className="flex w-full gap-6">
          <div className="flex-1 axis-left text-1 case-line__title">{title}</div>
        </div>
      </div>

      {/* Body – teaser-wipe (same as CaseTeaser) */}
      <div className={`teaser-wipe${isOpen ? " open" : ""}`}>
        <div className="flex gap-6 p-6-all">
          {/* Text left */}
          <div className="flex-col flex-1">
            <div className="pr-8 text-2">{description}</div>
          </div>

          {/* Image right – 3×4, same as teaser__image */}
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={imageAlt || title}
              className="teaser__image"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="teaser__image placeholder" />
          )}
        </div>
      </div>
    </div>
  );
}
