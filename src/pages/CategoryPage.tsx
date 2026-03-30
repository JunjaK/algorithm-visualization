import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CATEGORIES } from '@/constants/categories';
import { algorithmRegistry } from '@/registry';

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

export function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const category = CATEGORIES.find((c) => c.id === categoryId);

  if (!category) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-lg text-slate-400">카테고리를 찾을 수 없습니다.</p>
        <Link
          to="/"
          className="mt-4 text-sm text-blue-400 hover:text-blue-300"
        >
          홈으로 돌아가기
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Category header */}
      <div className="mb-8">
        <Link
          to="/"
          className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-300"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
            />
          </svg>
          전체 카테고리
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{category.icon}</span>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">
              {category.name}
            </h1>
            <p className="text-sm text-slate-500">{category.nameEn}</p>
          </div>
        </div>
        <p className="mt-2 text-slate-400">{category.description}</p>
      </div>

      {/* Algorithm list */}
      <motion.div
        className="grid gap-3 sm:grid-cols-2"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {category.algorithmIds.map((algoId) => {
          const algo = algorithmRegistry[algoId];
          const name = algo?.name ?? algoId;
          const nameEn = algo?.nameEn ?? '';
          const description = algo?.description ?? '';
          const complexity = algo?.complexity;

          return (
            <motion.div key={algoId} variants={cardVariants}>
              <Link
                to={`/algorithm/${algoId}`}
                className="group flex flex-col rounded-xl border border-slate-800 bg-slate-900 p-4 transition-colors hover:border-slate-700 hover:bg-slate-800/80"
              >
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  {/* Name */}
                  <h2 className="text-base font-semibold text-slate-100">
                    {name}
                  </h2>
                  {nameEn && (
                    <p className="text-xs text-slate-500">{nameEn}</p>
                  )}

                  {/* Description */}
                  {description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {description}
                    </p>
                  )}

                  {/* Complexity badges */}
                  {complexity && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                        시간: {complexity.time.average}
                      </span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                        공간: {complexity.space}
                      </span>
                    </div>
                  )}

                  {/* Arrow */}
                  <div className="mt-3 flex items-center gap-1 text-xs font-medium text-blue-400 opacity-0 transition-opacity group-hover:opacity-100">
                    <span>시각화 보기</span>
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                      />
                    </svg>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
