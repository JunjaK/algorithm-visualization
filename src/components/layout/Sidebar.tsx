import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { CATEGORIES } from '@/constants/categories';
import { algorithmRegistry } from '@/registry';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CATEGORIES.map((c) => [c.id, true])),
  );

  const toggleCategory = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const sidebarContent = (
    <nav className="flex h-full flex-col overflow-y-auto bg-slate-900 scrollbar-thin">
      {/* Logo / brand area */}
      <div className="flex h-14 shrink-0 items-center border-b border-slate-800 px-4">
        <span className="text-lg font-bold text-slate-100">📐 알고리즘</span>
      </div>

      {/* Category list */}
      <div className="flex-1 space-y-1 p-3">
        {CATEGORIES.map((category) => (
          <div key={category.id}>
            {/* Category header */}
            <button
              type="button"
              onClick={() => toggleCategory(category.id)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100"
            >
              <span className="text-base">{category.icon}</span>
              <span className="flex-1">{category.name}</span>
              <svg
                className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                  expanded[category.id] ? 'rotate-90' : ''
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.25 4.5l7.5 7.5-7.5 7.5"
                />
              </svg>
            </button>

            {/* Algorithm links */}
            {expanded[category.id] && (
              <div className="ml-3 mt-0.5 space-y-0.5 border-l border-slate-800 pl-3">
                {category.algorithmIds.map((algoId) => {
                  const algo = algorithmRegistry[algoId];
                  const label = algo ? algo.name : algoId;

                  return (
                    <NavLink
                      key={algoId}
                      to={`/algorithm/${algoId}`}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `block rounded-md px-2 py-1.5 text-sm transition-colors ${
                          isActive
                            ? 'border-l-2 border-blue-500 bg-slate-800 pl-1.5 font-medium text-blue-400'
                            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                        }`
                      }
                    >
                      {label}
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar - always visible */}
      <aside className="hidden w-64 shrink-0 md:block">{sidebarContent}</aside>

      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Slide-in panel */}
          <aside
            className="relative z-50 h-full w-64 shadow-xl transition-transform duration-200"
            style={{ animation: 'slideInLeft 0.2s ease-out' }}
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
