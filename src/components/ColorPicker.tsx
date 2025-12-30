import { HIGHLIGHT_COLORS } from '../utils/latexMacros';
import type { HighlightColorName } from '../utils/latexMacros';

interface ColorPickerProps {
  selectedColor: HighlightColorName | null;
  onSelectColor: (color: HighlightColorName) => void;
}

export function ColorPicker({ selectedColor, onSelectColor }: ColorPickerProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {HIGHLIGHT_COLORS.map((color) => (
        <button
          key={color.name}
          onClick={() => onSelectColor(color.name)}
          className={`w-8 h-8 rounded-lg border-2 transition-all ${
            selectedColor === color.name
              ? 'ring-2 ring-offset-2 ring-gray-400 scale-110'
              : 'hover:scale-105'
          }`}
          style={{
            backgroundColor: color.hex,
            borderColor: color.border,
          }}
          title={color.name}
        />
      ))}
    </div>
  );
}
