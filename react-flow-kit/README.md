# React Flow Kit

Reusable components and styles for React Flow node-based editors. Extracted from [node-banana](https://github.com/shrimbly/node-banana).

## Features

- **BaseNode** - Shared wrapper component with editable titles, comments, resize sync
- **EditableEdge** - Color-coded edges with gradient opacity, drag handles, pause indicators
- **ReferenceEdge** - Dashed edges for visual-only connections
- **Dark theme CSS** - Ready-to-use styles for handles, controls, and canvas
- **TypeScript types** - Full type definitions for nodes, edges, and handles

## Installation

Copy the `react-flow-kit` folder to your project (e.g., `src/lib/react-flow-kit`).

### Dependencies

```bash
npm install @xyflow/react
```

The components also expect Tailwind CSS for styling. If you're not using Tailwind, you'll need to convert the className strings to regular CSS.

## Setup

### 1. Import the CSS

Add to your global CSS or app layout:

```css
/* In your globals.css */
@import "./lib/react-flow-kit/src/styles/react-flow.css";
```

Or import in your layout/page:

```tsx
import "@/lib/react-flow-kit/src/styles/react-flow.css";
```

### 2. Register Node and Edge Types

```tsx
import { ReactFlow, NodeTypes, EdgeTypes } from "@xyflow/react";
import { BaseNode, EditableEdge, ReferenceEdge } from "@/lib/react-flow-kit";

// Import your custom nodes
import { TextInputNode } from "@/lib/react-flow-kit/src/components/nodes/TextInputNode";

const nodeTypes: NodeTypes = {
  textInput: TextInputNode,
  // Add your custom nodes here
};

const edgeTypes: EdgeTypes = {
  editable: EditableEdge,
  reference: ReferenceEdge,
};

export function WorkflowCanvas() {
  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      defaultEdgeOptions={{ type: "editable" }}
      // ... other props
    >
      {/* Controls, MiniMap, Background, etc. */}
    </ReactFlow>
  );
}
```

## Creating Custom Nodes

Use `BaseNode` as the wrapper for all your custom nodes:

```tsx
import { Handle, Position, NodeProps, Node } from "@xyflow/react";
import { BaseNode } from "@/lib/react-flow-kit";

interface MyNodeData extends Record<string, unknown> {
  customTitle?: string;
  comment?: string;
  // Your node-specific data
  value: string;
}

type MyNodeType = Node<MyNodeData, "myNode">;

export function MyNode({ id, data, selected }: NodeProps<MyNodeType>) {
  return (
    <BaseNode
      id={id}
      title="My Node"
      customTitle={data.customTitle}
      comment={data.comment}
      onCustomTitleChange={(title) => updateNodeData(id, { customTitle: title })}
      onCommentChange={(comment) => updateNodeData(id, { comment })}
      onExpand={() => setModalOpen(true)}  // Optional expand button
      onRun={() => executeNode(id)}         // Optional run button
      selected={selected}
      isExecuting={isLoading}               // Shows blue ring when true
      hasError={hasError}                   // Shows red border when true
    >
      {/* Input handles on the left */}
      <Handle
        type="target"
        position={Position.Left}
        id="text"
        data-handletype="text"  // Required for handle coloring
      />

      {/* Your node content */}
      <div className="p-2">
        {data.value}
      </div>

      {/* Output handles on the right */}
      <Handle
        type="source"
        position={Position.Right}
        id="text"
        data-handletype="text"
      />
    </BaseNode>
  );
}
```

## Handle Types

The CSS uses `data-handletype` attributes to color handles:

| Type | Color | CSS Variable |
|------|-------|--------------|
| `image` | Green (#10b981) | `--rf-handle-color-image` |
| `text` | Blue (#3b82f6) | `--rf-handle-color-text` |
| default | Gray (#94a3b8) | `--rf-handle-color-default` |

Add more handle types by extending the CSS:

```css
.react-flow__handle[data-handletype="audio"] {
  background: #f59e0b; /* Amber */
}
```

## Connection Validation

Example validation function for typed connections:

```tsx
const isValidConnection = useCallback((connection: Connection) => {
  const sourceHandle = connection.sourceHandle;
  const targetHandle = connection.targetHandle;

  // Only allow same-type connections
  if (sourceHandle === "image" && targetHandle !== "image") return false;
  if (sourceHandle === "text" && targetHandle !== "text") return false;

  return true;
}, []);
```

## Customization

### CSS Variables

Override in your CSS:

```css
:root {
  --rf-canvas-bg: #1a1a2e;
  --rf-handle-color-image: #22d3ee;
  --rf-handle-color-text: #a78bfa;
}
```

### Edge Colors

Modify `EDGE_COLORS` in `EditableEdge.tsx`:

```tsx
const EDGE_COLORS = {
  image: "#22d3ee",  // Cyan
  text: "#a78bfa",   // Purple
  default: "#64748b",
  pause: "#f43f5e",  // Rose
};
```

## File Structure

```
react-flow-kit/
├── src/
│   ├── components/
│   │   ├── nodes/
│   │   │   ├── BaseNode.tsx      # Shared node wrapper
│   │   │   ├── TextInputNode.tsx # Example node
│   │   │   └── index.ts
│   │   └── edges/
│   │       ├── EditableEdge.tsx  # Data flow edge
│   │       ├── ReferenceEdge.tsx # Visual-only edge
│   │       └── index.ts
│   ├── styles/
│   │   └── react-flow.css        # All custom styles
│   ├── types/
│   │   └── index.ts              # TypeScript definitions
│   └── index.ts                  # Main export
└── README.md
```

## License

MIT
