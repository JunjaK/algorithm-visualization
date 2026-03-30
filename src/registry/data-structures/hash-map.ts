import type { AlgorithmDefinition, AlgorithmStep, HashMapBucketState } from '@/types/algorithm';

interface HashMapInput {
  size: number;
  operations: string[];
}

const DEFAULT_INPUT: HashMapInput = {
  size: 7,
  operations: ['insert A 1', 'insert B 2', 'insert H 3', 'insert O 4', 'search A', 'insert V 5', 'search H'],
};

function hashFn(key: string, size: number): number {
  return key.charCodeAt(0) % size;
}

function cloneBuckets(buckets: HashMapBucketState[]): HashMapBucketState[] {
  return buckets.map((b) => ({
    index: b.index,
    highlight: b.highlight,
    entries: b.entries.map((e) => ({ ...e })),
  }));
}

function resetHighlights(buckets: HashMapBucketState[]): void {
  for (const b of buckets) {
    b.highlight = 'default';
    for (const e of b.entries) {
      e.highlight = 'default';
    }
  }
}

export const hashMap: AlgorithmDefinition = {
  id: 'hash-map',
  categoryId: 'data-structures',
  name: '해시맵',
  nameEn: 'HashMap',
  description: '해시 함수를 사용하여 키-값 쌍을 저장하는 자료구조입니다. 체이닝을 통한 충돌 해결을 시각화합니다.',

  pseudocode: [
    { code: 'hash(key) = key.charCodeAt(0) % size', indentation: 0 },
    { code: 'insert(key, value):', indentation: 0 },
    { code: 'idx = hash(key)', indentation: 1 },
    { code: 'bucket[idx].append(key, value)', indentation: 1 },
    { code: 'search(key):', indentation: 0 },
    { code: 'idx = hash(key)', indentation: 1 },
    { code: 'for entry in bucket[idx]:', indentation: 1 },
    { code: 'if entry.key == key: return entry', indentation: 2 },
  ],

  complexity: {
    time: { best: 'O(1)', average: 'O(1)', worst: 'O(n)' },
    space: 'O(n)',
  },

  improvements: [
    { name: '오픈 어드레싱', nameEn: 'Open Addressing', description: '별도 체인 대신 테이블 내에서 빈 슬롯을 탐색합니다. 캐시 효율이 좋습니다.' },
    { name: '로빈 후드 해싱', nameEn: 'Robin Hood Hashing', description: '탐색 거리가 긴 원소가 짧은 원소를 밀어내어 탐색 거리 편차를 줄입니다.' },
    { name: '쿠쿠 해싱', nameEn: 'Cuckoo Hashing', description: '두 해시 함수를 사용하여 최악 O(1) 탐색을 보장합니다.' },
  ],

  inputFormat: {
    type: 'custom',
    language: 'json',
    placeholder: JSON.stringify(DEFAULT_INPUT, null, 2),
  },

  defaultInput: JSON.stringify(DEFAULT_INPUT, null, 2),

  parseInput(raw: string): unknown {
    return JSON.parse(raw);
  },

  validateInput(parsed: unknown): string | null {
    const p = parsed as HashMapInput;
    if (!p.size || typeof p.size !== 'number' || p.size < 1) return '해시맵 크기는 1 이상이어야 합니다.';
    if (p.size > 20) return '해시맵 크기는 최대 20까지 지원합니다.';
    if (!p.operations || !Array.isArray(p.operations)) return '연산 배열이 필요합니다.';
    for (const op of p.operations) {
      const parts = op.split(' ');
      if (parts[0] === 'insert' && parts.length === 3) continue;
      if (parts[0] === 'search' && parts.length === 2) continue;
      return `잘못된 연산: "${op}". "insert <키> <값>" 또는 "search <키>"를 사용해주세요.`;
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: HashMapInput = JSON.parse(input);
    const { size, operations } = data;
    const steps: AlgorithmStep[] = [];

    // Initialize empty buckets
    const buckets: HashMapBucketState[] = Array.from({ length: size }, (_, i) => ({
      index: i,
      highlight: 'default' as const,
      entries: [],
    }));

    // Initial state
    steps.push({
      visualization: {
        type: 'hash-map',
        buckets: cloneBuckets(buckets),
        size,
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `크기 ${size}의 해시맵을 초기화합니다. 해시 함수: key.charCodeAt(0) % ${size}`,
    });

    for (const op of operations) {
      const parts = op.split(' ');

      if (parts[0] === 'insert') {
        const key = parts[1];
        const value = parts[2];
        const idx = hashFn(key, size);

        resetHighlights(buckets);

        // Show hash computation
        buckets[idx].highlight = 'active';

        steps.push({
          visualization: {
            type: 'hash-map',
            buckets: cloneBuckets(buckets),
            size,
          },
          pointers: [],
          pseudocodeLine: 2,
          description: `insert("${key}", ${value}): hash("${key}") = ${key.charCodeAt(0)} % ${size} = ${idx}`,
          auxiliaryData: { hashValue: idx, operation: 'insert', key, charCode: key.charCodeAt(0) },
        });

        // Check for collision
        const hasCollision = buckets[idx].entries.length > 0;

        // Insert entry
        buckets[idx].entries.push({ key, value, highlight: 'current' });
        buckets[idx].highlight = hasCollision ? 'swapping' : 'active';

        steps.push({
          visualization: {
            type: 'hash-map',
            buckets: cloneBuckets(buckets),
            size,
          },
          pointers: [],
          pseudocodeLine: 3,
          description: hasCollision
            ? `버킷 ${idx}에 충돌 발생! 체이닝으로 ("${key}", ${value})를 추가합니다.`
            : `버킷 ${idx}에 ("${key}", ${value})를 삽입합니다.`,
          auxiliaryData: { collision: hasCollision },
        });

        resetHighlights(buckets);
      } else if (parts[0] === 'search') {
        const key = parts[1];
        const idx = hashFn(key, size);

        resetHighlights(buckets);
        buckets[idx].highlight = 'active';

        steps.push({
          visualization: {
            type: 'hash-map',
            buckets: cloneBuckets(buckets),
            size,
          },
          pointers: [],
          pseudocodeLine: 5,
          description: `search("${key}"): hash("${key}") = ${key.charCodeAt(0)} % ${size} = ${idx}`,
          auxiliaryData: { hashValue: idx, operation: 'search', key },
        });

        // Scan through the bucket entries
        let found = false;
        for (let ei = 0; ei < buckets[idx].entries.length; ei++) {
          const entry = buckets[idx].entries[ei];

          // Highlight current entry being checked
          resetHighlights(buckets);
          buckets[idx].highlight = 'active';
          buckets[idx].entries[ei].highlight = 'comparing';

          steps.push({
            visualization: {
              type: 'hash-map',
              buckets: cloneBuckets(buckets),
              size,
            },
            pointers: [],
            pseudocodeLine: 7,
            description: `버킷 ${idx}에서 키 "${entry.key}"를 확인합니다... ${entry.key === key ? '일치!' : '불일치'}`,
          });

          if (entry.key === key) {
            // Found
            resetHighlights(buckets);
            buckets[idx].highlight = 'found';
            buckets[idx].entries[ei].highlight = 'found';
            found = true;

            steps.push({
              visualization: {
                type: 'hash-map',
                buckets: cloneBuckets(buckets),
                size,
              },
              pointers: [],
              pseudocodeLine: 7,
              description: `키 "${key}"를 찾았습니다! 값: ${entry.value}`,
            });

            resetHighlights(buckets);
            break;
          }
        }

        if (!found) {
          resetHighlights(buckets);
          steps.push({
            visualization: {
              type: 'hash-map',
              buckets: cloneBuckets(buckets),
              size,
            },
            pointers: [],
            pseudocodeLine: 6,
            description: `키 "${key}"를 찾을 수 없습니다.`,
          });
        }
      }
    }

    // Final state
    resetHighlights(buckets);
    steps.push({
      visualization: {
        type: 'hash-map',
        buckets: cloneBuckets(buckets),
        size,
      },
      pointers: [],
      pseudocodeLine: 0,
      description: '모든 연산이 완료되었습니다.',
    });

    return steps;
  },
};
