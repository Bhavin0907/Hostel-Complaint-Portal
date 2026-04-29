import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const navBarStyles = `
.nav-bar-root {
  display: flex;
  justify-content: center;
  padding: 0.65rem 1rem 1rem;
  margin-bottom: 0.5rem;
}
.nav-bar-inner {
  display: inline-flex;
  align-items: stretch;
  gap: 0.35rem;
  padding: 0.4rem;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.35),
    0 0 0 1px rgba(59, 130, 246, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}
.nav-bar-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  padding: 0.55rem 0.65rem;
  border: none;
  background: transparent;
  color: rgba(156, 163, 175, 0.95);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 9999px;
  transition: color 0.2s ease, transform 0.18s ease;
}
.nav-bar-item:hover {
  color: #e5e7eb;
  transform: scale(1.02);
}
.nav-bar-item.active {
  color: #fff;
  text-shadow: 0 0 18px rgba(59, 130, 246, 0.45);
}
.nav-bar-indicator {
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.35), rgba(30, 64, 175, 0.45));
  box-shadow:
    0 0 24px rgba(59, 130, 246, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(147, 197, 253, 0.25);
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
.nav-bar-item.active .nav-bar-icon {
  color: #93c5fd;
}
.nav-bar-label {
  display: none;
  white-space: nowrap;
}
@media (min-width: 768px) {
  .nav-bar-item {
    padding: 0.55rem 1.1rem;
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
