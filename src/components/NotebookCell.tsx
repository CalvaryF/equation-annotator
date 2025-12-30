import { useState, useEffect } from 'react';
import { AnnotatedEquation } from './AnnotatedEquation';
import type { Cell, Label } from '../types';

interface NotebookCellProps {
  cell: Cell;
  index: number;
  onChange: (cell: Cell) => void;
}

export function NotebookCell({ cell, index, onChange }: NotebookCellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(cell.title || '');
  const [captionDraft, setCaptionDraft] = useState(cell.caption || '');
  const [latexDraft, setLatexDraft] = useState(cell.latex);
  const [labelsDraft, setLabelsDraft] = useState(JSON.stringify(cell.labels, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  const displayTitle = cell.title || `Cell ${index + 1}`;

  // Sync drafts when cell prop changes (e.g., from load)
  useEffect(() => {
    setTitleDraft(cell.title || '');
    setCaptionDraft(cell.caption || '');
    setLatexDraft(cell.latex);
    setLabelsDraft(JSON.stringify(cell.labels, null, 2));
    setJsonError(null);
  }, [cell]);

  const handleLatexChange = (value: string) => {
    setLatexDraft(value);
    onChange({ ...cell, latex: value });
  };

  const handleLabelsChange = (value: string) => {
    setLabelsDraft(value);
    try {
      const parsed = JSON.parse(value) as Label[];
      if (Array.isArray(parsed)) {
        onChange({ ...cell, labels: parsed });
        setJsonError(null);
      } else {
        setJsonError('Labels must be an array');
      }
    } catch {
      setJsonError('Invalid JSON');
    }
  };

  return (
    <div className="bg-white border-b border-gray-200 relative">
      {/* Cell Header - overlay */}
      <div className="absolute top-0 left-0 px-4 py-2 z-10 flex items-center gap-2">
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="group/btn w-6 h-6 flex items-center justify-center text-xs font-medium text-gray-900 rounded transition-all duration-150 hover:bg-gray-100"
        >
          <span className="group-hover/btn:hidden">{index + 1}</span>
          <span className="hidden group-hover/btn:inline">
            {isEditing ? (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            )}
          </span>
        </button>
        <span className="text-xs font-medium">{displayTitle}</span>
      </div>

      {/* Cell Content */}
      {isEditing ? (
        <div className="p-4 pt-10 space-y-4">
          {/* Title Editor */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Title
            </label>
            <input
              type="text"
              value={titleDraft}
              onChange={(e) => {
                setTitleDraft(e.target.value);
                onChange({ ...cell, title: e.target.value || undefined });
              }}
              placeholder={`Cell ${index + 1}`}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Caption Editor */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Caption
            </label>
            <input
              type="text"
              value={captionDraft}
              onChange={(e) => {
                setCaptionDraft(e.target.value);
                onChange({ ...cell, caption: e.target.value || undefined });
              }}
              placeholder="Optional caption..."
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* LaTeX Editor */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              LaTeX Source
            </label>
            <textarea
              value={latexDraft}
              onChange={(e) => handleLatexChange(e.target.value)}
              className="w-full h-24 p-3 font-mono text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
              placeholder="Enter LaTeX equation..."
              spellCheck={false}
            />
            <div className="mt-1 text-xs text-gray-500 font-mono">
              \hlred \hlblue \hlgreen \hlyellow \hlpurple \hlorange \hlpink \hlcyan
            </div>
          </div>

          {/* Labels Editor */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Labels (JSON)
            </label>
            <textarea
              value={labelsDraft}
              onChange={(e) => handleLabelsChange(e.target.value)}
              className={`w-full h-32 p-3 font-mono text-xs border rounded-lg resize-y ${
                jsonError
                  ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
              }`}
              spellCheck={false}
            />
            {jsonError && (
              <div className="mt-1 text-xs text-red-600">{jsonError}</div>
            )}
          </div>
        </div>
      ) : (
        <div className="min-h-[150px] py-4">
          <AnnotatedEquation latex={cell.latex} labels={cell.labels} />
          {cell.caption && (
            <div className="relative z-10 text-xs text-gray-500 pl-12 pr-4 pb-2">
              {cell.caption}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
