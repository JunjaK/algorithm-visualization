import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CATEGORIES } from '@/constants/categories';

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

export function HomePage() {
  return (
    <div className="mx-auto max-w-6xl">
      {/* Page heading */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100 md:text-3xl">
          알고리즘 시각화
        </h1>
        <p className="mt-2 text-slate-400">
          알고리즘의 동작 과정을 단계별로 시각적으로 확인하세요.
        </p>
      </div>

      {/* Category grid */}
      <motion.div
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {CATEGORIES.map((category) => (
          <motion.div key={category.id} variants={cardVariants}>
            <Link
              to={`/category/${category.id}`}
              className="group block rounded-xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-slate-700 hover:bg-slate-800/80"
            >
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                {/* Icon + count badge */}
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-3xl">{category.icon}</span>
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-300">
                    {category.algorithmIds.length}개
                  </span>
                </div>

                {/* Names */}
                <h2 className="text-lg font-semibold text-slate-100">
                  {category.name}
                </h2>
                <p className="text-sm text-slate-500">{category.nameEn}</p>

                {/* Description */}
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {category.description}
                </p>

                {/* Arrow hint */}
                <div className="mt-4 flex items-center gap-1 text-xs font-medium text-blue-400 opacity-0 transition-opacity group-hover:opacity-100">
                  <span>자세히 보기</span>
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
        ))}
      </motion.div>
    </div>
  );
}
