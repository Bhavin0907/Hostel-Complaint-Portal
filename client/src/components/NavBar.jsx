import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const navBarStyles = `
.nav-bar-root {
  display: flex;
  justify-content: center;
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
}
.nav-bar-inner {
  display: inline-flex;
  align-items: stretch;
  gap: 0.25rem;
  padding: 0.35rem;
  background: #fff;
  border-radius: 9999px;
  box-shadow:
    0 10px 15px -3px rgb(15 23 42 / 0.08),
    0 4px 6px -4px rgb(15 23 42 / 0.06);
  border: 1px solid rgb(226 232 240);
}
.nav-bar-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  padding: 0.5rem 0.65rem;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 9999px;
  transition: color 0.15s ease;
}
.nav-bar-item:hover { color: #0f172a; }
.nav-bar-item.active { color: #0f172a; }
.nav-bar-indicator {
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: rgb(241 245 249);
  z-index: 0;
}
.nav-bar-inner-content {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}
.nav-bar-icon {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}
.nav-bar-label {
  display: none;
  white-space: nowrap;
}
@media (min-width: 768px) {
  .nav-bar-item {
    padding: 0.5rem 1rem;
    min-width: unset;
  }
  .nav-bar-label { display: inline; }
}
`;

export default function NavBar({ items, className = "", currentPath, onItemClick }) {
  const [activeIndex, setActiveIndex] = useState(() => {
    const idx = items.findIndex((item) => item.url === currentPath);
    return idx >= 0 ? idx : 0;
  });

  useEffect(() => {
    if (currentPath == null) return;
    const idx = items.findIndex((item) => item.url === currentPath);
    if (idx >= 0) setActiveIndex(idx);
  }, [currentPath, items]);

  const handleClick = (index) => {
    setActiveIndex(index);
    if (onItemClick) onItemClick(items[index], index);
  };

  return (
    <>
      <style>{navBarStyles}</style>
      <nav className={`nav-bar-root ${className || ""}`.trim()} aria-label="Main navigation">
        <div className="nav-bar-inner" role="tablist">
          {items.map((item, index) => {
            const Icon = item.icon;
            const isActive = index === activeIndex;
            return (
              <button
                key={item.url || item.name}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`nav-bar-item${isActive ? " active" : ""}`}
                onClick={() => handleClick(index)}
              >
                {isActive && (
                  <motion.span
                    className="nav-bar-indicator"
                    layoutId="nav-bar-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="nav-bar-inner-content">
                  <Icon className="nav-bar-icon" strokeWidth={2} aria-hidden />
                  <span className="nav-bar-label">{item.name}</span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
