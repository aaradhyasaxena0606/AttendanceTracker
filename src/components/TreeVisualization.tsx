import { useEffect, useState, useCallback, useRef } from 'react';
import { BSTNode } from '@/types/student';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw } from 'lucide-react';

interface TreeVisualizationProps {
  root: BSTNode | null;
  highlightedNodes?: number[];
  currentNode?: number | null;
  insertionPath?: number[];
}

interface NodePosition {
  x: number;
  y: number;
  node: BSTNode;
}

interface Edge {
  from: NodePosition;
  to: NodePosition;
}

// ============================================================
// TRAVERSAL TYPES
// ============================================================
// In a Binary Search Tree, there are three primary depth-first traversals:
//
// 1. INORDER (Left → Root → Right):
//    - Visit left subtree, then root, then right subtree
//    - In a BST, this produces nodes in SORTED ORDER (ascending)
//    - This is because BST property guarantees Left < Root < Right
//
// 2. PREORDER (Root → Left → Right):
//    - Visit root first, then left subtree, then right subtree
//    - Useful for creating a copy of the tree
//    - The first element is always the root
//
// 3. POSTORDER (Left → Right → Root):
//    - Visit left subtree, then right subtree, then root
//    - Useful for deleting the tree (children before parent)
//    - The last element is always the root
// ============================================================
type TraversalType = 'inorder' | 'preorder' | 'postorder';

// ============================================================
// LAYOUT CONSTANTS
// ============================================================
const NODE_RADIUS = 24;
const LEVEL_HEIGHT = 80;
const MIN_H_SPACING = 50;
const MAX_H_SPACING = 120;
const TOP_PADDING = 60;
const SIDE_PADDING = 60;

export function TreeVisualization({
  root,
  highlightedNodes = [],
  currentNode = null,
  insertionPath = [],
}: TreeVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [positions, setPositions] = useState<NodePosition[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [svgDimensions, setSvgDimensions] = useState({ width: 700, height: 400 });

  // Traversal state
  const [traversalOrder, setTraversalOrder] = useState<number[]>([]);
  const [traversalIndex, setTraversalIndex] = useState(-1);
  const [isTraversing, setIsTraversing] = useState(false);
  const [traversalType, setTraversalType] = useState<TraversalType>('inorder');

  // ============================================================
  // HELPER: Calculate tree depth
  // ============================================================
  const getTreeDepth = (node: BSTNode | null): number => {
    if (!node) return 0;
    return 1 + Math.max(getTreeDepth(node.left), getTreeDepth(node.right));
  };

  // ============================================================
  // Level-based positioning with capped spacing
  // ============================================================
  const buildLayout = useCallback((tree: BSTNode, containerWidth: number) => {
    const depth = getTreeDepth(tree);
    const dynamicHeight = Math.max(400, depth * LEVEL_HEIGHT + TOP_PADDING + 80);
    
    const baseSpacing = Math.min(
      Math.max(containerWidth / 4, MIN_H_SPACING),
      MAX_H_SPACING
    );

    const nextPositions: NodePosition[] = [];
    const nextEdges: Edge[] = [];

    const queue: Array<{
      node: BSTNode;
      level: number;
      xOffset: number;
      parentX: number;
      parent?: NodePosition;
    }> = [{ 
      node: tree, 
      level: 0, 
      xOffset: 0, 
      parentX: containerWidth / 2
    }];

    while (queue.length) {
      const { node, level, xOffset, parentX, parent } = queue.shift()!;

      const levelSpacing = Math.max(
        baseSpacing / Math.pow(1.8, level),
        MIN_H_SPACING / 2
      );

      const x = parentX + xOffset * levelSpacing;
      const y = level * LEVEL_HEIGHT + TOP_PADDING;

      const pos: NodePosition = { node, x, y };
      nextPositions.push(pos);

      if (parent) {
        nextEdges.push({ from: parent, to: pos });
      }

      if (node.left) {
        queue.push({
          node: node.left,
          level: level + 1,
          xOffset: -1,
          parentX: x,
          parent: pos,
        });
      }
      if (node.right) {
        queue.push({
          node: node.right,
          level: level + 1,
          xOffset: 1,
          parentX: x,
          parent: pos,
        });
      }
    }

    let minX = Infinity;
    let maxX = -Infinity;

    for (const p of nextPositions) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
    }

    const contentWidth = maxX - minX + NODE_RADIUS * 2 + SIDE_PADDING * 2;
    const finalWidth = Math.max(containerWidth, contentWidth);

    if (contentWidth < containerWidth) {
      const shift = (containerWidth - contentWidth) / 2 + SIDE_PADDING + NODE_RADIUS - minX;
      for (const p of nextPositions) {
        p.x += shift;
      }
    } else {
      const shift = SIDE_PADDING + NODE_RADIUS - minX;
      for (const p of nextPositions) {
        p.x += shift;
      }
    }

    return {
      positions: nextPositions,
      edges: nextEdges,
      width: finalWidth,
      height: dynamicHeight,
    };
  }, []);

  // ============================================================
  // Rebuild layout when tree or container changes
  // ============================================================
  useEffect(() => {
    if (!root) {
      setPositions([]);
      setEdges([]);
      setSvgDimensions({ width: 700, height: 400 });
      return;
    }

    const containerWidth = containerRef.current?.clientWidth || 700;
    const { positions: nextPositions, edges: nextEdges, width, height } = buildLayout(root, containerWidth);

    setPositions(nextPositions);
    setEdges(nextEdges);
    setSvgDimensions({ width, height });
  }, [root, buildLayout]);

  useEffect(() => {
    const handleResize = () => {
      if (root && containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const { positions: nextPositions, edges: nextEdges, width, height } = buildLayout(root, containerWidth);
        setPositions(nextPositions);
        setEdges(nextEdges);
        setSvgDimensions({ width, height });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [root, buildLayout]);

  // ============================================================
  // INORDER TRAVERSAL: Left → Root → Right
  // In a BST, this produces SORTED output because:
  // - All left subtree values < root < all right subtree values
  // - By visiting left first, we get smaller values first
  // ============================================================
  const getInorderTraversal = useCallback((node: BSTNode | null, result: number[]): void => {
    if (node) {
      getInorderTraversal(node.left, result);   // Left subtree first
      result.push(node.student.rollNumber);      // Then root
      getInorderTraversal(node.right, result);   // Right subtree last
    }
  }, []);

  // ============================================================
  // PREORDER TRAVERSAL: Root → Left → Right
  // - Root is always visited first
  // - Useful for serializing/copying trees
  // - First element is always the tree's root
  // ============================================================
  const getPreorderTraversal = useCallback((node: BSTNode | null, result: number[]): void => {
    if (node) {
      result.push(node.student.rollNumber);      // Root first
      getPreorderTraversal(node.left, result);   // Then left subtree
      getPreorderTraversal(node.right, result);  // Right subtree last
    }
  }, []);

  // ============================================================
  // POSTORDER TRAVERSAL: Left → Right → Root
  // - Root is always visited last
  // - Useful for deletion (children before parent)
  // - Last element is always the tree's root
  // ============================================================
  const getPostorderTraversal = useCallback((node: BSTNode | null, result: number[]): void => {
    if (node) {
      getPostorderTraversal(node.left, result);  // Left subtree first
      getPostorderTraversal(node.right, result); // Then right subtree
      result.push(node.student.rollNumber);      // Root last
    }
  }, []);

  // ============================================================
  // Start traversal based on selected type
  // ============================================================
  const startTraversal = (type: TraversalType) => {
    if (!root) return;

    const order: number[] = [];
    
    // Generate traversal order based on selected type
    switch (type) {
      case 'inorder':
        getInorderTraversal(root, order);
        break;
      case 'preorder':
        getPreorderTraversal(root, order);
        break;
      case 'postorder':
        getPostorderTraversal(root, order);
        break;
    }
    
    setTraversalType(type);
    setTraversalOrder(order);
    setTraversalIndex(0);
    setIsTraversing(true);
  };

  const resetTraversal = () => {
    setTraversalOrder([]);
    setTraversalIndex(-1);
    setIsTraversing(false);
  };

  // Traversal animation
  useEffect(() => {
    if (isTraversing && traversalIndex >= 0 && traversalIndex < traversalOrder.length) {
      const timer = setTimeout(() => {
        setTraversalIndex((prev) => {
          if (prev >= traversalOrder.length - 1) {
            setIsTraversing(false);
            return prev;
          }
          return prev + 1;
        });
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [isTraversing, traversalIndex, traversalOrder.length]);

  // ============================================================
  // NODE STYLING LOGIC
  // ============================================================
  const getNodeClass = (rollNumber: number): string => {
    if (currentNode === rollNumber) return 'tree-node-current';
    if (
      traversalIndex >= 0 &&
      traversalOrder.indexOf(rollNumber) <= traversalIndex &&
      traversalOrder.includes(rollNumber)
    ) {
      return 'tree-node-traversed';
    }
    if (insertionPath.includes(rollNumber)) return 'tree-node-highlight';
    if (highlightedNodes.includes(rollNumber)) return 'tree-node-highlight';
    return 'tree-node-default';
  };

  // Get human-readable traversal name with explanation
  const getTraversalLabel = (type: TraversalType): string => {
    switch (type) {
      case 'inorder':
        return 'Inorder (L→R→R) — Sorted Output';
      case 'preorder':
        return 'Preorder (R→L→R) — Root First';
      case 'postorder':
        return 'Postorder (L→R→R) — Root Last';
    }
  };

  const hasTree = !!root;

  return (
    <section
      className="glass-card p-4 flex flex-col gap-3"
      ref={containerRef}
      aria-label="Binary search tree visualization"
    >
      {/* Header with traversal controls */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground">BST Visualization</h2>
        <div className="flex flex-wrap gap-2">
          {/* Three traversal buttons - only one can be active at a time */}
          <Button
            onClick={() => startTraversal('inorder')}
            disabled={!hasTree || isTraversing}
            size="sm"
            variant={traversalType === 'inorder' && traversalOrder.length > 0 ? 'default' : 'outline'}
            className="h-8 text-xs"
            title="Left → Root → Right (produces sorted output)"
          >
            <Play className="w-3 h-3 mr-1" />
            Inorder
          </Button>
          <Button
            onClick={() => startTraversal('preorder')}
            disabled={!hasTree || isTraversing}
            size="sm"
            variant={traversalType === 'preorder' && traversalOrder.length > 0 ? 'default' : 'outline'}
            className="h-8 text-xs"
            title="Root → Left → Right (root first)"
          >
            <Play className="w-3 h-3 mr-1" />
            Preorder
          </Button>
          <Button
            onClick={() => startTraversal('postorder')}
            disabled={!hasTree || isTraversing}
            size="sm"
            variant={traversalType === 'postorder' && traversalOrder.length > 0 ? 'default' : 'outline'}
            className="h-8 text-xs"
            title="Left → Right → Root (root last)"
          >
            <Play className="w-3 h-3 mr-1" />
            Postorder
          </Button>
          <Button
            onClick={resetTraversal}
            disabled={!hasTree}
            size="sm"
            variant="ghost"
            className="h-8 text-xs"
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            Reset
          </Button>
        </div>
      </header>

      {/* Visualization container with scrolling */}
      <div
        className="relative rounded-lg border border-border bg-secondary/10 min-h-[400px] max-h-[600px] overflow-auto"
      >
        {hasTree ? (
          <svg
            width={svgDimensions.width}
            height={svgDimensions.height}
            viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
            className="block"
          >
            <defs>
              <pattern id="tree-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="hsl(var(--border) / 0.2)"
                  strokeWidth="1"
                />
              </pattern>

              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect
              x="0"
              y="0"
              width={svgDimensions.width}
              height={svgDimensions.height}
              fill="hsl(var(--background))"
            />
            <rect
              x="0"
              y="0"
              width={svgDimensions.width}
              height={svgDimensions.height}
              fill="url(#tree-grid)"
            />

            {edges.map((edge, index) => (
              <line
                key={index}
                x1={edge.from.x}
                y1={edge.from.y}
                x2={edge.to.x}
                y2={edge.to.y}
                stroke="hsl(var(--border))"
                strokeWidth="2"
              />
            ))}

            {positions.map((pos, index) => {
              const nodeClass = getNodeClass(pos.node.student.rollNumber);
              const isActive = nodeClass !== 'tree-node-default';

              return (
                <g key={index} className="tree-node">
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={NODE_RADIUS}
                    className={nodeClass}
                    stroke={isActive ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
                    strokeWidth="2"
                    filter={isActive ? 'url(#glow)' : undefined}
                  />
                  <text
                    x={pos.x}
                    y={pos.y - 3}
                    textAnchor="middle"
                    fill="hsl(var(--foreground))"
                    fontSize="12"
                    fontWeight="bold"
                    fontFamily="JetBrains Mono"
                  >
                    {pos.node.student.rollNumber}
                  </text>
                  <text
                    x={pos.x}
                    y={pos.y + 9}
                    textAnchor="middle"
                    fill="hsl(var(--muted-foreground))"
                    fontSize="7"
                  >
                    {pos.node.student.name.substring(0, 6)}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center min-h-[400px]">
            <div className="text-center px-6">
              <p className="text-muted-foreground mb-2">Add students to visualize the Binary Search Tree</p>
              <p className="text-xs text-muted-foreground">
                <strong>BST Property:</strong> Left &lt; Root &lt; Right
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Traversal sequence display */}
      {traversalOrder.length > 0 && (
        <section className="p-3 bg-secondary/50 rounded-lg" aria-label="BST traversal order">
          <p className="text-xs font-semibold mb-2 text-foreground">
            {getTraversalLabel(traversalType)}
          </p>
          <div className="flex flex-wrap gap-1">
            {traversalOrder.map((roll, index) => (
              <span
                key={`${traversalType}-${roll}-${index}`}
                className={`px-2 py-0.5 rounded font-mono text-xs transition-colors ${
                  index <= traversalIndex
                    ? 'bg-node-traversed text-primary-foreground'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {roll}
              </span>
            ))}
          </div>
          {/* Educational note about the traversal */}
          <p className="text-xs text-muted-foreground mt-2">
            {traversalType === 'inorder' && (
              <>💡 Inorder traversal visits nodes in ascending order because BST maintains Left &lt; Root &lt; Right.</>
            )}
            {traversalType === 'preorder' && (
              <>💡 Preorder visits root first, useful for copying trees. First element = root node.</>
            )}
            {traversalType === 'postorder' && (
              <>💡 Postorder visits root last, useful for deletion. Last element = root node.</>
            )}
          </p>
        </section>
      )}

      {/* Legend */}
      <aside className="p-2 bg-secondary/50 rounded-lg" aria-label="BST legend">
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-node-default border border-border"></div>
            <span className="text-muted-foreground">Default</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-node-highlight"></div>
            <span className="text-muted-foreground">Insert</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-node-traversed"></div>
            <span className="text-muted-foreground">Traversed</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-node-current"></div>
            <span className="text-muted-foreground">Current</span>
          </div>
        </div>
      </aside>
    </section>
  );
}
