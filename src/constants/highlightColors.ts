import type { HighlightType } from '@/types/algorithm';

export const HIGHLIGHT_COLORS: Record<HighlightType, string> = {
  comparing: 'var(--color-hl-comparing)',
  swapping: 'var(--color-hl-swapping)',
  sorted: 'var(--color-hl-sorted)',
  active: 'var(--color-hl-active)',
  pivot: 'var(--color-hl-pivot)',
  found: 'var(--color-hl-found)',
  visited: 'var(--color-hl-visited)',
  current: 'var(--color-hl-current)',
  path: 'var(--color-hl-path)',
  queued: 'var(--color-hl-queued)',
  default: 'var(--color-hl-default)',
};

export const HIGHLIGHT_LABELS: Record<HighlightType, string> = {
  comparing: '비교 중',
  swapping: '교환 중',
  sorted: '정렬 완료',
  active: '활성',
  pivot: '피벗',
  found: '찾음',
  visited: '방문 완료',
  current: '현재',
  path: '경로',
  queued: '대기열',
  default: '',
};
