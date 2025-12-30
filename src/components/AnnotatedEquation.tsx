import { useEffect, useRef, useState, useCallback } from "react";
import katex from "katex";
import {
  getKatexMacros,
  getHighlightStyles,
  HIGHLIGHT_COLORS,
} from "../utils/latexMacros";
import type { Label } from "../types";

interface AnnotatedEquationProps {
  latex: string;
  labels: Label[];
}

interface HighlightRect {
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

// Inject highlight styles once
const styleId = "katex-highlight-styles";
if (typeof document !== "undefined" && !document.getElementById(styleId)) {
  const style = document.createElement("style");
  style.id = styleId;
  style.textContent = getHighlightStyles();
  document.head.appendChild(style);
}

const katexMacros = getKatexMacros();

// Wrap non-highlighted content in hl-neutral spans for dimming
function wrapNonHighlightedContent(container: Element): void {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      // Skip empty/whitespace-only text nodes
      if (!node.textContent?.trim()) {
        return NodeFilter.FILTER_SKIP;
      }
      // Skip if already inside a highlight
      const parent = node.parentElement;
      if (parent?.closest('[class*="hl-"]')) {
        return NodeFilter.FILTER_SKIP;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const textNodes: Text[] = [];
  let currentNode: Node | null;
  while ((currentNode = walker.nextNode())) {
    textNodes.push(currentNode as Text);
  }

  // Wrap each text node in hl-neutral span
  textNodes.forEach((textNode) => {
    const parent = textNode.parentNode;
    if (!parent) return;

    const wrapper = document.createElement("span");
    wrapper.className = "hl-neutral";
    parent.insertBefore(wrapper, textNode);
    wrapper.appendChild(textNode);
  });
}

export function AnnotatedEquation({ latex, labels }: AnnotatedEquationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const equationRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [highlightRects, setHighlightRects] = useState<
    Map<string, HighlightRect[]>
  >(new Map());
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);
  const [lineCoords, setLineCoords] = useState<{
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    isStraight: boolean;
  } | null>(null);

  // Render KaTeX
  useEffect(() => {
    if (!equationRef.current) return;

    try {
      katex.render(latex, equationRef.current, {
        displayMode: true,
        throwOnError: true,
        trust: true,
        macros: katexMacros,
      });
      setError(null);

      // Post-process: wrap non-highlighted content in hl-neutral spans
      const katexHtml = equationRef.current.querySelector(".katex-html");
      if (katexHtml) {
        wrapNonHighlightedContent(katexHtml);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid LaTeX");
      if (equationRef.current) {
        equationRef.current.innerHTML = "";
      }
    }
  }, [latex]);

  // Calculate highlight positions
  const calculateHighlights = useCallback(() => {
    if (!equationRef.current || !containerRef.current) {
      setHighlightRects(new Map());
      return;
    }

    const containerRect = containerRef.current.getBoundingClientRect();
    const rects: Map<string, HighlightRect[]> = new Map();

    HIGHLIGHT_COLORS.forEach((color) => {
      const elements = equationRef.current!.querySelectorAll(
        `.hl-${color.name}`
      );
      const colorRects: HighlightRect[] = [];

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        colorRects.push({
          color: color.name,
          x: rect.left - containerRect.left,
          y: rect.top - containerRect.top,
          width: rect.width,
          height: rect.height,
          centerX: rect.left - containerRect.left + rect.width / 2,
          centerY: rect.top - containerRect.top + rect.height / 2,
        });
      });

      if (colorRects.length > 0) {
        rects.set(color.name, colorRects);
      }
    });

    setHighlightRects(rects);
  }, []);

  // Recalculate on render and resize
  useEffect(() => {
    // Small delay to ensure KaTeX has rendered
    const timer = setTimeout(calculateHighlights, 50);

    const observer = new ResizeObserver(calculateHighlights);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [calculateHighlights, latex]);

  // Handle hover dimming - dim non-active highlights only
  useEffect(() => {
    if (!equationRef.current) return;

    const katexHtml = equationRef.current.querySelector(
      ".katex-html"
    ) as HTMLElement | null;
    if (!katexHtml) return;

    const allHighlights = katexHtml.querySelectorAll('[class*="hl-"]');
    const activeColorInfo = hoveredColor
      ? HIGHLIGHT_COLORS.find((c) => c.name === hoveredColor)
      : null;

    if (hoveredColor) {
      // Dim highlights that don't match the active color
      allHighlights.forEach((el) => {
        const htmlEl = el as HTMLElement;
        // Check if this element or any parent has the active highlight class
        const isActiveOrInsideActive =
          el.closest(`.hl-${hoveredColor}`) !== null;
        const isActiveHighlight = el.classList.contains(`hl-${hoveredColor}`);

        if (isActiveOrInsideActive) {
          htmlEl.style.opacity = "1";
        } else {
          htmlEl.style.opacity = "0.5";
        }

        // Add border only to the active highlight element itself
        if (isActiveHighlight && activeColorInfo) {
          htmlEl.style.boxShadow = `0 0 0 1px ${activeColorInfo.border}`;
        } else {
          htmlEl.style.boxShadow = "";
        }
      });
    } else {
      // Reset all styles
      allHighlights.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.style.opacity = "";
        htmlEl.style.boxShadow = "";
      });
    }
  }, [hoveredColor]);

  // Handle hover - calculate line from label card to highlight
  const handleLabelHover = useCallback(
    (color: string, labelElement: HTMLElement | null) => {
      // Cancel any pending leave timeout
      if (hoverTimeoutRef.current !== null) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
      }

      if (!containerRef.current || !labelElement) {
        setHoveredColor(null);
        setLineCoords(null);
        return;
      }

      const colorRects = highlightRects.get(color);
      if (!colorRects || colorRects.length === 0) {
        setHoveredColor(color);
        setLineCoords(null);
        return;
      }

      const containerRect = containerRef.current.getBoundingClientRect();
      const labelRect = labelElement.getBoundingClientRect();
      const highlightRect = colorRects[0];

      // Line from left edge of label card to highlight
      const labelCenterY =
        labelRect.top - containerRect.top + labelRect.height / 2;

      // Check if label is within vertical bounds of highlight
      const isWithinVerticalBounds =
        labelCenterY >= highlightRect.y &&
        labelCenterY <= highlightRect.y + highlightRect.height;

      setHoveredColor(color);

      if (isWithinVerticalBounds) {
        // Straight horizontal line to left edge of highlight
        setLineCoords({
          startX: labelRect.left - containerRect.left,
          startY: labelCenterY,
          endX: highlightRect.x + highlightRect.width,
          endY: labelCenterY,
          isStraight: true,
        });
      } else {
        // Elbow line to top or bottom edge
        const isAbove = labelCenterY < highlightRect.centerY;
        setLineCoords({
          startX: labelRect.left - containerRect.left,
          startY: labelCenterY,
          endX: highlightRect.centerX,
          endY: isAbove
            ? highlightRect.y
            : highlightRect.y + highlightRect.height,
          isStraight: false,
        });
      }
    },
    [highlightRects]
  );

  const handleLabelLeave = useCallback(() => {
    // Small delay to prevent flicker when moving between cards
    hoverTimeoutRef.current = window.setTimeout(() => {
      setHoveredColor(null);
      setLineCoords(null);
      hoverTimeoutRef.current = null;
    }, 50);
  }, []);

  // Get color info
  const getColorInfo = (colorName: string) => {
    return HIGHLIGHT_COLORS.find((c) => c.name === colorName);
  };

  if (error) {
    return (
      <div className="text-red-500 text-sm font-mono p-4 border border-red-200 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative bg-white flex flex-1 w-full"
      style={{ minHeight: 200 }}
    >
      {/* Equation section */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div ref={equationRef} className="text-2xl" />
      </div>

      {/* Labels section */}
      {labels.length > 0 && (
        <div ref={labelsRef} className="w-80 bg-white p-3 overflow-y-auto">
          <div>
            {labels.map((label) => {
              const colorInfo = getColorInfo(label.color);
              const isHovered = hoveredColor === label.color;

              return (
                <div
                  key={label.id}
                  className={`rounded p-3 transition-all cursor-default ${
                    isHovered
                      ? "bg-gray-50 border border-gray-300"
                      : "border border-transparent"
                  }`}
                  onMouseEnter={(e) =>
                    handleLabelHover(label.color, e.currentTarget)
                  }
                  onMouseLeave={handleLabelLeave}
                >
                  <div className="flex items-start gap-2">
                    {/* Color indicator */}
                    <div
                      className="w-2 h-2 mt-1 flex-shrink-0"
                      style={{
                        backgroundColor: colorInfo?.border,
                        borderRadius: "1px",
                      }}
                    />
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <p className="text-xs font-medium leading-none">
                        {label.title}
                      </p>
                      {label.description && (
                        <p className="text-xs text-muted-foreground text-gray-500">
                          {label.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SVG Layer for hover lines */}
      {lineCoords && (
        <svg
          className="absolute inset-0 pointer-events-none"
          style={{ width: "100%", height: "100%" }}
        >
          <path
            d={
              lineCoords.isStraight
                ? `M ${lineCoords.startX} ${lineCoords.startY} H ${lineCoords.endX}`
                : `M ${lineCoords.startX} ${lineCoords.startY} H ${lineCoords.endX} V ${lineCoords.endY}`
            }
            fill="none"
            stroke={getColorInfo(hoveredColor || "")?.border || "#666"}
            strokeWidth="1.5"
            strokeDasharray="4 2"
          />
        </svg>
      )}
    </div>
  );
}
