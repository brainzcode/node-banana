"use client";

import { useState, useCallback, useMemo } from "react";
import {
  BaseEdge,
  EdgeProps,
  getSmoothStepPath,
  getBezierPath,
  useReactFlow,
  useStore,
} from "@xyflow/react";
import type { EditableEdgeData, EdgeStyleType } from "../../types";

/**
 * Colors for different connection types.
 * Customize these to match your design system.
 */
const EDGE_COLORS = {
  image: "#0d9668",   // Green for image connections
  text: "#2563eb",    // Blue for text connections
  default: "#64748b", // Gray for unknown types
  pause: "#ea580c",   // Orange for paused edges
};

interface EditableEdgeProps extends EdgeProps {
  /** Edge style: "curved" for bezier, "angular" for smooth step */
  edgeStyle?: EdgeStyleType;
}

/**
 * EditableEdge - A custom edge with dynamic styling and optional drag handles.
 *
 * Features:
 * - Color-coded by handle type (image=green, text=blue)
 * - Gradient opacity based on selection state
 * - Draggable path segments (angular mode only)
 * - Animated pulse when target is loading
 * - Pause indicator icon
 * - Wider invisible hit area for easier selection
 */
export function EditableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  selected,
  data,
  sourceHandleId,
  targetHandleId,
  source,
  target,
  edgeStyle = "curved",
}: EditableEdgeProps) {
  const { setEdges } = useReactFlow();
  const [isDragging, setIsDragging] = useState(false);

  // Get nodes from store to check selection state
  const nodes = useStore((state) => state.nodes);

  // Check if any node is selected and if this edge is connected to it
  const isConnectedToSelection = useMemo(() => {
    const selectedNodes = nodes.filter((n) => n.selected);
    if (selectedNodes.length === 0) return false;
    return selectedNodes.some((n) => n.id === source || n.id === target);
  }, [nodes, source, target]);

  const edgeData = data as EditableEdgeData | undefined;
  const offsetX = edgeData?.offsetX ?? 0;
  const offsetY = edgeData?.offsetY ?? 0;
  const hasPause = edgeData?.hasPause ?? false;

  // Determine edge color based on handle type
  const edgeColor = useMemo(() => {
    if (hasPause) return EDGE_COLORS.pause;
    const handleType = sourceHandleId || targetHandleId;
    if (handleType === "image") return EDGE_COLORS.image;
    if (handleType === "text") return EDGE_COLORS.text;
    return EDGE_COLORS.default;
  }, [hasPause, sourceHandleId, targetHandleId]);

  // Generate unique gradient ID
  const gradientId = useMemo(() => {
    const colorKey = hasPause ? "pause" : (sourceHandleId || targetHandleId || "default");
    const selectionKey = isConnectedToSelection ? "active" : "dimmed";
    return `edge-gradient-${colorKey}-${selectionKey}-${id}`;
  }, [hasPause, sourceHandleId, targetHandleId, isConnectedToSelection, id]);

  // Calculate the path based on edge style
  const [edgePath, labelX, labelY] = useMemo(() => {
    if (edgeStyle === "curved") {
      return getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
        curvature: 0.25,
      });
    } else {
      return getSmoothStepPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
        borderRadius: 8,
        offset: offsetX,
      });
    }
  }, [edgeStyle, sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, offsetX]);

  // Calculate handle positions on path segments (angular mode only)
  const handlePositions = useMemo(() => {
    if (edgeStyle === "curved") return [];

    const handles: { x: number; y: number; direction: "horizontal" | "vertical" }[] = [];
    const midX = (sourceX + targetX) / 2 + offsetX;
    const midY = (sourceY + targetY) / 2 + offsetY;

    if (Math.abs(targetX - sourceX) > 50) {
      handles.push({
        x: midX,
        y: midY,
        direction: "horizontal",
      });
    }

    return handles;
  }, [edgeStyle, sourceX, sourceY, targetX, targetY, offsetX, offsetY]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, direction: "horizontal" | "vertical") => {
      e.stopPropagation();
      e.preventDefault();
      setIsDragging(true);

      const startX = e.clientX;
      const startY = e.clientY;
      const startOffsetX = offsetX;
      const startOffsetY = offsetY;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = moveEvent.clientX - startX;
        const deltaY = moveEvent.clientY - startY;

        setEdges((edges) =>
          edges.map((edge) => {
            if (edge.id === id) {
              return {
                ...edge,
                data: {
                  ...edge.data,
                  offsetX: direction === "horizontal" ? startOffsetX + deltaX : startOffsetX,
                  offsetY: direction === "vertical" ? startOffsetY + deltaY : startOffsetY,
                },
              };
            }
            return edge;
          })
        );
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [id, offsetX, offsetY, setEdges]
  );

  return (
    <>
      {/* SVG gradient definition */}
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={edgeColor} stopOpacity={isConnectedToSelection ? 1 : 0.25} />
          <stop offset="50%" stopColor={edgeColor} stopOpacity={isConnectedToSelection ? 0.55 : 0.1} />
          <stop offset="100%" stopColor={edgeColor} stopOpacity={isConnectedToSelection ? 1 : 0.25} />
        </linearGradient>
      </defs>

      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: `url(#${gradientId})`,
          strokeWidth: 3,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        }}
      />

      {/* Invisible wider path for easier selection */}
      <path
        d={edgePath}
        fill="none"
        strokeWidth={15}
        stroke="transparent"
        className="react-flow__edge-interaction"
      />

      {/* Pause indicator near target */}
      {hasPause && (
        <g transform={`translate(${targetX - 24}, ${targetY})`}>
          <circle r={10} fill="#27272a" stroke={edgeColor} strokeWidth={2} />
          <rect x={-4} y={-5} width={2.5} height={10} fill={edgeColor} rx={1} />
          <rect x={1.5} y={-5} width={2.5} height={10} fill={edgeColor} rx={1} />
        </g>
      )}

      {/* Draggable handles on segments (angular mode) */}
      {(selected || isDragging) &&
        handlePositions.map((handle, index) => (
          <g key={index}>
            <circle
              cx={handle.x}
              cy={handle.y}
              r={6}
              fill="white"
              stroke="#3b82f6"
              strokeWidth={2}
              style={{
                cursor: handle.direction === "horizontal" ? "ew-resize" : "ns-resize",
              }}
              onMouseDown={(e) => handleMouseDown(e, handle.direction)}
            />
          </g>
        ))}
    </>
  );
}
