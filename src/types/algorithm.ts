export type HighlightType =
  | 'comparing'
  | 'swapping'
  | 'sorted'
  | 'active'
  | 'pivot'
  | 'found'
  | 'visited'
  | 'current'
  | 'path'
  | 'queued'
  | 'default';

export interface ArrayElementState {
  value: number;
  id: string;
  highlight: HighlightType;
}

export interface GraphNodeState {
  id: string;
  label: string;
  x: number;
  y: number;
  highlight: HighlightType;
}

export interface GraphEdgeState {
  from: string;
  to: string;
  weight?: number;
  highlight: HighlightType;
}

export interface GridCellState {
  row: number;
  col: number;
  value: string | number;
  highlight: HighlightType;
}

export interface StackQueueElementState {
  value: string | number;
  id: string;
  highlight: HighlightType;
}

export interface HashMapBucketState {
  index: number;
  entries: { key: string; value: string; highlight: HighlightType }[];
  highlight: HighlightType;
}

export type VisualizationState =
  | { type: 'array'; elements: ArrayElementState[] }
  | { type: 'array-dual'; primary: ArrayElementState[]; auxiliary: ArrayElementState[] }
  | { type: 'graph'; nodes: GraphNodeState[]; edges: GraphEdgeState[] }
  | { type: 'grid'; cells: GridCellState[][]; rows: number; cols: number }
  | { type: 'stack-queue'; elements: StackQueueElementState[]; variant: 'stack' | 'queue' }
  | { type: 'hash-map'; buckets: HashMapBucketState[]; size: number };

export interface Pointer {
  name: string;
  index: number;
  color: string;
}

export interface AlgorithmStep {
  visualization: VisualizationState;
  pointers: Pointer[];
  pseudocodeLine: number;
  description: string;
  comparisons?: number;
  swaps?: number;
  auxiliaryData?: Record<string, unknown>;
}

export interface PseudocodeLine {
  code: string;
  indentation: number;
}

export interface ComplexityInfo {
  time: {
    best: string;
    average: string;
    worst: string;
  };
  space: string;
}

export type InputFormat =
  | { type: 'array'; language: 'json'; placeholder: string }
  | { type: 'graph'; language: 'json'; placeholder: string }
  | { type: 'grid'; language: 'json'; placeholder: string }
  | { type: 'custom'; language: string; placeholder: string };

export interface ImprovementInfo {
  name: string;
  nameEn: string;
  description: string;
  complexity?: Partial<ComplexityInfo>;
}

export interface AlgorithmDefinition {
  id: string;
  categoryId: string;
  name: string;
  nameEn: string;
  description: string;
  pseudocode: PseudocodeLine[];
  complexity: ComplexityInfo;
  inputFormat: InputFormat;
  defaultInput: string;
  improvements?: ImprovementInfo[];
  generateSteps: (input: string) => AlgorithmStep[];
  parseInput: (raw: string) => unknown;
  validateInput: (parsed: unknown) => string | null;
}
