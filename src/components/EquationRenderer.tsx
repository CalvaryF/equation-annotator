import { useEffect, useRef, useState } from 'react';
import katex from 'katex';
import { getKatexMacros, getHighlightStyles } from '../utils/latexMacros';

interface EquationRendererProps {
  latex: string;
}

// Inject highlight styles once
const styleId = 'katex-highlight-styles';
if (typeof document !== 'undefined' && !document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = getHighlightStyles();
  document.head.appendChild(style);
}

const katexMacros = getKatexMacros();

export function EquationRenderer({ latex }: EquationRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    try {
      katex.render(latex, containerRef.current, {
        displayMode: true,
        throwOnError: true,
        trust: true,
        macros: katexMacros,
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid LaTeX');
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    }
  }, [latex]);

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Preview
      </label>
      <div className="border border-gray-300 rounded-lg p-6 bg-white min-h-24 flex items-center justify-center">
        {error ? (
          <div className="text-red-500 text-sm font-mono">{error}</div>
        ) : latex.trim() === '' ? (
          <div className="text-gray-400 italic">Enter LaTeX to see preview</div>
        ) : (
          <div ref={containerRef} className="text-2xl" />
        )}
      </div>
    </div>
  );
}
