import type { RefObject } from 'react';

interface EquationEditorProps {
  latex: string;
  onChange: (latex: string) => void;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
}

export function EquationEditor({ latex, onChange, textareaRef }: EquationEditorProps) {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        LaTeX Source
      </label>
      <textarea
        ref={textareaRef}
        value={latex}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-32 p-3 font-mono text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
        placeholder="Enter LaTeX equation..."
        spellCheck={false}
      />
    </div>
  );
}
