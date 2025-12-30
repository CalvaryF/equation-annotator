# LaTeX Equation Notebook

A web-based tool for creating annotated LaTeX equations with color-coded highlights and labels. Perfect for explaining mathematical concepts step-by-step.

## Quick Start

```bash
npm install
npm run dev
```

## Notebook Spec Format

The notebook is a JSON file containing an array of cells:

```json
{
  "cells": [
    {
      "id": "1",
      "title": "Standard Form",
      "caption": "A quadratic equation in standard form.",
      "latex": "\\hlblue{ax^2} + \\hlgreen{bx} + \\hlorange{c} = 0",
      "labels": [
        { "id": "1", "title": "Quadratic Term", "description": "The x² term.", "color": "blue" },
        { "id": "2", "title": "Linear Term", "description": "The x term.", "color": "green" },
        { "id": "3", "title": "Constant", "color": "orange" }
      ]
    },
    {
      "id": "2",
      "title": "Solution",
      "latex": "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
      "labels": []
    }
  ]
}
```

## Cell Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique identifier |
| `title` | string | No | Display title (defaults to "Cell N") |
| `caption` | string | No | Caption displayed below the equation |
| `latex` | string | Yes | LaTeX source with optional highlight macros |
| `labels` | Label[] | Yes | Array of labels for the legend |

## Label Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique identifier |
| `title` | string | Yes | Short title shown in legend |
| `description` | string | No | Longer description text |
| `color` | string | Yes | Color name (see below) |

## Highlight Macros

Use these macros in LaTeX to highlight parts of equations:

| Macro | Color |
|-------|-------|
| `\hlred{...}` | Red |
| `\hlblue{...}` | Blue |
| `\hlgreen{...}` | Green |
| `\hlyellow{...}` | Yellow |
| `\hlpurple{...}` | Purple |
| `\hlorange{...}` | Orange |
| `\hlpink{...}` | Pink |
| `\hlcyan{...}` | Cyan |

## Features

- **Multiple cells**: Create step-by-step equation explanations
- **Color-coded highlights**: Match equation parts to legend labels
- **Hover interactions**: Hovering a label dims other parts and draws a connector line
- **Edit mode**: Toggle between preview and edit mode per cell
- **Save/Load**: Export and import notebooks as JSON files

## Example: Explaining the Quadratic Formula

```json
{
  "cells": [
    {
      "id": "1",
      "title": "Given",
      "latex": "ax^2 + bx + c = 0",
      "labels": []
    },
    {
      "id": "2",
      "title": "Apply Formula",
      "latex": "x = \\frac{\\hlred{-b} \\pm \\hlyellow{\\sqrt{b^2 - 4ac}}}{\\hlcyan{2a}}",
      "labels": [
        { "id": "1", "title": "Negation", "description": "Negate the linear coefficient.", "color": "red" },
        { "id": "2", "title": "Discriminant", "description": "Determines number of solutions.", "color": "yellow" },
        { "id": "3", "title": "Denominator", "description": "Twice the leading coefficient.", "color": "cyan" }
      ]
    }
  ]
}
```

## Project Structure

```
src/
├── App.tsx                    # Main app with notebook state
├── components/
│   ├── AnnotatedEquation.tsx  # Renders equation with highlights and legend
│   ├── EquationEditor.tsx     # LaTeX textarea editor
│   └── NotebookCell.tsx       # Cell wrapper with edit/preview toggle
├── examples/                  # Example notebooks (auto-loaded into dropdown)
│   ├── quadratic-formula.json
│   ├── fourier-transform.json
│   └── solving-quadratics.json
├── types.ts                   # TypeScript interfaces
└── utils/
    └── latexMacros.ts         # Highlight colors and KaTeX macros
```

## Adding Examples

To add a new example, create a JSON file in `src/examples/` with this structure:

```json
{
  "name": "Example Name",
  "cells": [...]
}
```

The example will automatically appear in the dropdown menu.
