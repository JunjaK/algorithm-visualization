import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { SECTIONS, CATEGORIES } from '@/constants/categories';
import type { SectionId } from '@/constants/categories';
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

  const renderSection = (sectionId: SectionId) => {
    const section = SECTIONS.find(s => s.id === sectionId)!;
    const categories = CATEGORIES.filter(c => c.section === sectionId);

    return (
      <div key={sectionId}>
        {/* Section header */}
        <div className="mb-1 mt-4 flex items-center gap-1.5 px-2 first:mt-0">
          <span className="text-xs">{section.icon}</span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {section.name}
          </span>
          <div className="ml-1 h-px flex-1 bg-slate-800" />
        </div>

        {/* Categories in this section */}
        <div className="space-y-0.5">
          {categories.map((category) => (
            <div key={category.id}>
              <button
                type="button"
                onClick={() => toggleCategory(category.id)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                <span className="text-base">{category.icon}</span>
                <span className="flex-1">{category.name}</span>
                <svg
                  className={`h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform ${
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
      </div>
    );
  };

  const sidebarContent = (
    <nav className="flex h-full flex-col overflow-y-auto bg-slate-900 scrollbar-thin">
      <div className="flex h-14 shrink-0 items-center border-b border-slate-800 px-4">
        <NavLink to="/" className="text-lg font-bold text-slate-100">
          📐 알고리즘 시각화
        </NavLink>
      </div>

      <div className="flex-1 space-y-1 p-3">
        {renderSection('algorithm')}
        {renderSection('data-structure')}
      </div>
    </nav>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 md:block">{sidebarContent}</aside>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onClose}
            aria-hidden="true"
          />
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
