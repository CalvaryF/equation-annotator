// Predefined color palette for highlights
export const HIGHLIGHT_COLORS = [
  { name: 'red', hex: '#fee2e2', border: '#ef4444', text: '#dc2626' },
  { name: 'blue', hex: '#dbeafe', border: '#3b82f6', text: '#2563eb' },
  { name: 'green', hex: '#dcfce7', border: '#22c55e', text: '#16a34a' },
  { name: 'yellow', hex: '#fef9c3', border: '#eab308', text: '#ca8a04' },
  { name: 'purple', hex: '#f3e8ff', border: '#a855f7', text: '#9333ea' },
  { name: 'orange', hex: '#ffedd5', border: '#f97316', text: '#ea580c' },
  { name: 'pink', hex: '#fce7f3', border: '#ec4899', text: '#db2777' },
  { name: 'cyan', hex: '#cffafe', border: '#06b6d4', text: '#0891b2' },
] as const;

export type HighlightColorName = (typeof HIGHLIGHT_COLORS)[number]['name'];

// Generate KaTeX macros for highlight colors
export function getKatexMacros(): Record<string, string> {
  const macros: Record<string, string> = {};

  // Create \hlXXX{content} macros for each color (background highlight)
  // Using \colorbox for background and \textcolor for text
  for (const color of HIGHLIGHT_COLORS) {
    // Background highlight: \hlred{content}
    macros[`\\hl${color.name}`] = `\\htmlClass{hl-${color.name}}{#1}`;

    // Text color only: \txtred{content}
    macros[`\\txt${color.name}`] = `\\textcolor{${color.text}}{#1}`;
  }

  return macros;
}

// Generate CSS for highlight classes
export function getHighlightStyles(): string {
  const colorStyles = HIGHLIGHT_COLORS.map(
    (color) => `
    .hl-${color.name} {
      background-color: ${color.hex};
      border-radius: 3px;
      padding: 2px 4px;
      margin: 0 1px;
      mix-blend-mode: multiply;
    }
  `
  ).join('\n');

  // Neutral class for non-highlighted content (no visual styling, just for dimming)
  const neutralStyle = `
    .hl-neutral {
      /* No visual styling - purely for dimming targeting */
    }
  `;

  return colorStyles + neutralStyle;
}
