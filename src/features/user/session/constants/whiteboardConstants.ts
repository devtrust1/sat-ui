import {
  MousePointer2,
  Type,
  Square,
  Circle,
  Triangle,
  Minus,
  Pen,
  Eraser as EraserIcon,
} from 'lucide-react';

export type Tool =
  | 'select'
  | 'text'
  | 'rectangle'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'line'
  | 'pen'
  | 'eraser';

export const TOOLS = [
  { name: 'select', icon: MousePointer2, tooltip: 'Select & Move (V)' },
  { name: 'text', icon: Type, tooltip: 'Add Text (T)' },
  { name: 'rectangle', icon: Square, tooltip: 'Rectangle (R)' },
  { name: 'circle', icon: Circle, tooltip: 'Circle (C)' },
  { name: 'triangle', icon: Triangle, tooltip: 'Triangle' },
  { name: 'line', icon: Minus, tooltip: 'Line (L)' },
  { name: 'pen', icon: Pen, tooltip: 'Pen/Draw (P)' },
  { name: 'eraser', icon: EraserIcon, tooltip: 'Eraser (E)' },
] as const;

// Mathematical symbols collection - keys map to translation keys in whiteboard.mathPanel.categories
export const MATH_SYMBOLS = {
  basicOperations: ['÷', '×', '±', '∓', '≠', '≈', '≡'],
  greekLetters: ['α', 'β', 'γ', 'δ', 'θ', 'λ', 'μ', 'π', 'σ', 'Σ', 'Δ', 'Ω'],
  calculus: ['∫', '∂', '∇', '∞', 'lim', 'Δx', 'dy/dx'],
  geometry: ['∠', '°', '⊥', '∥', '△', '○', '▭'],
  logicSets: ['∀', '∃', '∈', '∉', '⊂', '⊃', '∪', '∩', '∅'],
  relations: ['≤', '≥', '<', '>', '≪', '≫', '∝'],
  rootsPowers: ['√', '∛', '∜', 'ⁿ', '²', '³', 'ˣ'],
  fractionsSpecial: ['½', '⅓', '¼', '⅔', '¾', '⅛', '⅜', '⅝', '⅞'],
};

export const DEFAULT_FILL_COLOR = '#ffffff';
export const DEFAULT_STROKE_COLOR = '#000000';
export const DEFAULT_STROKE_WIDTH = 2;
export const DEFAULT_FONT_SIZE = 20;
export const GRID_SIZE = 20;
export const DEFAULT_ZOOM = 1;
