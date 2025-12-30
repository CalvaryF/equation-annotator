import type { HighlightColorName } from './utils/latexMacros';

export interface Label {
  id: string;
  title: string;
  description?: string;
  color: HighlightColorName;
}

export interface Cell {
  id: string;
  title?: string;
  caption?: string;
  latex: string;
  labels: Label[];
}

export interface NotebookSpec {
  cells: Cell[];
}

// Keep for backwards compatibility
export interface AnnotationSpec {
  latex: string;
  labels: Label[];
}
