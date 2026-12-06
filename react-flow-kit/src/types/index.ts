/**
 * React Flow Kit - Type Definitions
 *
 * Reusable types for React Flow node-based editors.
 * Copy this to your project and customize as needed.
 */

import { Node, Edge } from "@xyflow/react";

// ============================================================================
// BASE TYPES
// ============================================================================

/**
 * Base node data - all nodes should extend this.
 * Uses Record<string, unknown> to satisfy React Flow's type constraints.
 */
export interface BaseNodeData extends Record<string, unknown> {
  label?: string;
  customTitle?: string;
  comment?: string;
}

/**
 * Handle types for node connections.
 * Extend this union with your own types (e.g., "audio", "video", "json").
 */
export type HandleType = "image" | "text";

/**
 * Node execution status for nodes that perform async operations.
 */
export type NodeStatus = "idle" | "loading" | "complete" | "error";

// ============================================================================
// EDGE TYPES
// ============================================================================

/**
 * Custom edge data for editable edges.
 */
export interface EditableEdgeData extends Record<string, unknown> {
  offsetX?: number;
  offsetY?: number;
  hasPause?: boolean;
}

/**
 * Edge style options.
 */
export type EdgeStyleType = "curved" | "angular";

// ============================================================================
// EXAMPLE NODE DATA INTERFACES
// ============================================================================

/**
 * Example: Text input node data
 */
export interface TextInputNodeData extends BaseNodeData {
  text: string;
}

/**
 * Example: Image input node data
 */
export interface ImageInputNodeData extends BaseNodeData {
  image: string | null;
  filename: string | null;
  dimensions: { width: number; height: number } | null;
}

/**
 * Example: Processing node data (for nodes that do async work)
 */
export interface ProcessingNodeData extends BaseNodeData {
  inputData: unknown;
  outputData: unknown;
  status: NodeStatus;
  error: string | null;
}

/**
 * Example: Output node data
 */
export interface OutputNodeData extends BaseNodeData {
  result: unknown;
}

// ============================================================================
// NODE TYPE UNION
// ============================================================================

/**
 * Union of all node types in your workflow.
 * Update this when adding new node types.
 */
export type NodeType = "textInput" | "imageInput" | "processing" | "output";

/**
 * Union of all node data types.
 */
export type WorkflowNodeData =
  | TextInputNodeData
  | ImageInputNodeData
  | ProcessingNodeData
  | OutputNodeData;

/**
 * Workflow node with typed data.
 */
export type WorkflowNode = Node<WorkflowNodeData, NodeType>;

/**
 * Workflow edge with custom data.
 */
export type WorkflowEdge = Edge<EditableEdgeData>;

// ============================================================================
// HELPER TYPES
// ============================================================================

/**
 * Model input definition for dynamic handles.
 * Useful when node inputs are determined at runtime.
 */
export interface DynamicInputDef {
  name: string;
  type: HandleType;
  required: boolean;
  label: string;
  description?: string;
}

/**
 * Default dimensions for node types.
 */
export type NodeDimensions = {
  [K in NodeType]: { width: number; height: number };
};
