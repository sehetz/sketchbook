// ============================================
// IrisDrawer.jsx – Collapsible lore drawer
// Controlled: isOpen + onToggle from parent.
// simple  → no background, no border on open (Synopsis, Project)
// noPadding → fixed header height, no body padding (World, Characters)
// items   → list of sub-chapters ({ title, description, imageSrc });
//           behaves like projects on the main page: first one opens
//           with the drawer, only one open at a time.
// ============================================
import { useState, useEffect, useRef } from "react";
import IrisSubItem from "./IrisSubItem.jsx";
import { CLOSE_MS, TRANSITION_GAP_MS, DEFAULT_FIRST_OPEN_INDEX } from "../../utils/ui.jsx";

export default function IrisDrawer({ title, children, items, noPadding = false, simple = false, isOpen, onToggle }) {
  const [openItemIndex, setOpenItemIndex] = useState(null);
  const switchTimerRef = useRef(null);

  const clearSwitchTimer = () => {
    if (switchTimerRef.current) {
      clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
    }
  };

  // Drawer opens → open first sub-chapter; drawer closes → close all
  useEffect(() => {
    clearSwitchTimer();
    setOpenItemIndex(isOpen && items?.length ? DEFAULT_FIRST_OPEN_INDEX : null);
  }, [isOpen, items?.length]);

  useEffect(() => clearSwitchTimer, []);

  const handleItemToggle = (index) => {
    clearSwitchTimer();

    // Same item → close
    if (openItemIndex === index) {
      setOpenItemIndex(null);
      return;
    }

    // Another item open → close it first, then open the new one
    if (openItemIndex !== null) {
      setOpenItemIndex(null);
      switchTimerRef.current = setTimeout(() => {
        setOpenItemIndex(index);
        switchTimerRef.current = null;
      }, CLOSE_MS + TRANSITION_GAP_MS);
      return;
    }

    setOpenItemIndex(index);
  };

  const classes = [
    "iris-drawer",
    isOpen ? "iris-drawer--open" : "",
    noPadding ? "iris-drawer--fixed-header" : "",
    simple ? "iris-drawer--simple" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      {/* Header row – same pattern as case-header */}
      <div
        className="iris-drawer__header case-header flex text-1 p-6"
        onClick={onToggle}
        role="button"
        aria-expanded={isOpen}
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onToggle()}
      >
        <div className="flex-1 axis-left">{title}</div>
      </div>

      {/* Collapsible body – wipe animation (same as main page) */}
      <div className={`wipe${isOpen ? " open" : ""}`}>
        <div className={`iris-drawer__body text-2${noPadding ? "" : " p-6-all"}`}>
          {items
            ? items.map((item, i) => (
                <IrisSubItem
                  key={item.title}
                  index={i}
                  {...item}
                  isOpen={openItemIndex === i}
                  onToggle={() => handleItemToggle(i)}
                />
              ))
            : children}
        </div>
      </div>
    </div>
  );
}
