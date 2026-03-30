import { useLocation, Link } from 'react-router-dom';
import { CATEGORIES } from '@/constants/categories';
import { algorithmRegistry } from '@/registry';

interface HeaderProps {
  onToggleSidebar: () => void;
}

function useBreadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  const crumbs: { label: string; to: string }[] = [{ label: '홈', to: '/' }];

  if (segments[0] === 'category' && segments[1]) {
    const category = CATEGORIES.find((c) => c.id === segments[1]);
    if (category) {
      crumbs.push({ label: category.name, to: `/category/${category.id}` });
    }
  }

  if (segments[0] === 'algorithm' && segments[1]) {
    const algorithmId = segments[1];
    const algorithm = algorithmRegistry[algorithmId];
    if (algorithm) {
      const category = CATEGORIES.find((c) => c.id === algorithm.categoryId);
      if (category) {
        crumbs.push({ label: category.name, to: `/category/${category.id}` });
      }
      crumbs.push({
        label: algorithm.name,
        to: `/algorithm/${algorithmId}`,
      });
    }
  }

  return crumbs;
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const breadcrumbs = useBreadcrumbs();

  return (
    <header className="flex h-14 shrink-0 items-center border-b border-slate-800 bg-slate-950 px-4">
      {/* Hamburger - mobile only */}
      <button
        type="button"
        onClick={onToggleSidebar}
        className="mr-3 rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 md:hidden"
        aria-label="메뉴 열기"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
          />
        </svg>
      </button>

      {/* Title */}
      <Link
        to="/"
        className="mr-6 text-lg font-bold text-slate-100 whitespace-nowrap"
      >
        알고리즘 시각화
      </Link>

      {/* Breadcrumb */}
      <nav aria-label="breadcrumb" className="hidden items-center gap-1 text-sm sm:flex">
        {breadcrumbs.map((crumb, index) => (
          <span key={crumb.to} className="flex items-center gap-1">
            {index > 0 && <span className="text-slate-600">{'>'}</span>}
            {index === breadcrumbs.length - 1 ? (
              <span className="text-slate-400">{crumb.label}</span>
            ) : (
              <Link
                to={crumb.to}
                className="text-slate-500 transition-colors hover:text-slate-300"
              >
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </nav>
    </header>
  );
}
