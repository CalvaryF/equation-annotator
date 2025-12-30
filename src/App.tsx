import { useState, useRef } from 'react';
import { NotebookCell } from './components/NotebookCell';
import type { Cell, NotebookSpec } from './types';

// Load all example JSON files at build time
const exampleModules = import.meta.glob('./examples/*.json', { eager: true });

interface Example {
  name: string;
  cells: Cell[];
}

const EXAMPLES: Example[] = Object.values(exampleModules).map((mod) => mod as Example);

function App() {
  const [cells, setCells] = useState<Cell[]>(EXAMPLES[0]?.cells || []);
  const [selectedExample, setSelectedExample] = useState<string>(EXAMPLES[0]?.name || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCellChange = (index: number, updatedCell: Cell) => {
    setCells(prev => prev.map((cell, i) => i === index ? updatedCell : cell));
  };

  const handleSave = () => {
    const spec: NotebookSpec = { cells };
    const blob = new Blob([JSON.stringify(spec, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notebook.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoad = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const spec = JSON.parse(event.target?.result as string) as NotebookSpec;
        if (spec.cells && Array.isArray(spec.cells)) {
          setCells(spec.cells);
          setSelectedExample('');
        }
      } catch {
        console.error('Failed to load file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExampleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const name = e.target.value;
    const example = EXAMPLES.find(ex => ex.name === name);
    if (example) {
      setCells(example.cells);
      setSelectedExample(name);
    }
  };

  const openSpecReference = () => {
    window.open('/spec-reference.html', '_blank');
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">
            LaTeX Equation Notebook
          </h1>
          <div className="flex gap-2 flex-wrap items-center">
            <select
              value={selectedExample}
              onChange={handleExampleChange}
              className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled>Examples</option>
              {EXAMPLES.map((ex) => (
                <option key={ex.name} value={ex.name}>
                  {ex.name}
                </option>
              ))}
            </select>
            <div className="w-px h-4 bg-gray-300 mx-1" />
            <button
              onClick={handleSave}
              className="px-2.5 py-1 text-xs bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
            >
              Save
            </button>
            <button
              onClick={handleLoad}
              className="px-2.5 py-1 text-xs bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
            >
              Load
            </button>
            <button
              onClick={openSpecReference}
              className="px-2.5 py-1 text-xs bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
              title="Spec Reference"
            >
              ?
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto bg-white border-x border-gray-200">
          {cells.map((cell, index) => (
            <NotebookCell
              key={cell.id}
              cell={cell}
              index={index}
              onChange={(updatedCell) => handleCellChange(index, updatedCell)}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
