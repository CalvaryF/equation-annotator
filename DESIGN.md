# LaTeX Equation Annotator - Design Document

## Overview

A web-based tool for rendering LaTeX equations with annotations (highlights, arrows, labels). Designed to be **spec-driven** - annotations are defined in a text specification, ideal for LLM-generated content.

---

## Goals

1. Render LaTeX equations in the browser
2. Highlight specific parts of equations with colored backgrounds
3. Draw arrows connecting equation parts to explanatory labels
4. Auto-position labels intelligently
5. Save/load annotation specs from files

---

## Annotation System

The tool uses a **unified highlight style** for marking equation parts, with **two label modes**:

### Highlight Style (Consistent)
All equation parts are highlighted the same way: colored background boxes with optional border.

### Label Modes

| Mode              | Example                 | Description                                                        |
| ----------------- | ----------------------- | ------------------------------------------------------------------ |
| **Arrow-based**   | `example_prob.png`      | Labels positioned with arrows pointing to highlights               |
| **Color-matched** | `Fourier_Transform.png` | Labels positioned to the side, color matches the highlight (no arrows) |

---

## Spec Format

Annotations are defined via LaTeX macros and a JSON label spec:

### LaTeX Macros

```latex
% Highlight with background color (8 colors available)
\hlred{x_n}
\hlblue{\frac{1}{N}}
\hlgreen{e^{i2\pi}}

% Available colors: red, blue, green, yellow, purple, orange, pink, cyan
```

### Label Spec (JSON)

```json
{
  "labels": [
    {
      "id": "avg",
      "text": "average over N samples",
      "color": "blue",
      "target": "hlblue"
    },
    {
      "id": "signal",
      "text": "input signal",
      "color": "green",
      "target": "hlgreen"
    }
  ],
  "mode": "arrows"
}
```

---

## Technical Architecture

### Tech Stack

| Component          | Technology     | Rationale                         |
| ------------------ | -------------- | --------------------------------- |
| Frontend Framework | React          | Component-based, reactive         |
| LaTeX Rendering    | KaTeX          | Fast client-side rendering        |
| Arrow/Line Drawing | SVG            | Flexible vector graphics          |
| Styling            | Tailwind CSS   | Rapid UI development              |
| Build Tool         | Vite           | Fast development and bundling     |

### Core Components

```
src/
├── components/
│   ├── EquationEditor.tsx      # LaTeX input textarea
│   ├── EquationRenderer.tsx    # KaTeX rendering with highlight macros
│   ├── AnnotationLayer.tsx     # SVG overlay for arrows
│   └── ColorPicker.tsx         # (kept for reference, not displayed)
├── utils/
│   ├── latexMacros.ts          # Highlight color definitions & macros
│   └── arrowCalculator.ts      # Calculate arrow paths
└── App.tsx
```

---

## Implementation Phases

### Phase 1: Core Rendering [DONE]

- [x] Set up React + Vite project
- [x] Integrate KaTeX for LaTeX rendering
- [x] Create basic equation input/preview

### Phase 2: Highlights [DONE]

- [x] Implement `\hlcolor{content}` macros for all colors
- [x] Style highlights with background + border

### Phase 3: Arrows & Labels

- [ ] Parse label spec from JSON
- [ ] Detect bounding boxes of highlighted regions
- [ ] Calculate arrow paths (auto-positioned)
- [ ] Render labels with color matching
- [ ] SVG overlay for arrows

### Phase 4: File Save/Load

- [ ] Save current spec to JSON file
- [ ] Load spec from JSON file
- [ ] Example specs included

---

## Arrow Positioning Algorithm

1. Find all highlighted regions and their bounding boxes
2. Determine label placement zones (above, below, left, right of equation)
3. Assign each label to a zone based on highlight position
4. Calculate curved arrow paths from highlight center to label
5. Re-layout on window resize using ResizeObserver

---

## Success Criteria

1. LaTeX equations render correctly with highlights
2. Arrows auto-connect highlights to labels
3. Labels are positioned without overlapping
4. Specs can be saved/loaded from files
