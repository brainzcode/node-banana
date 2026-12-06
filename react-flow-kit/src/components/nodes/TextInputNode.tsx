"use client";

import { useCallback, useState, useEffect } from "react";
import { Handle, Position, NodeProps, Node } from "@xyflow/react";
import { BaseNode } from "./BaseNode";
import type { TextInputNodeData } from "../../types";

type TextInputNodeType = Node<TextInputNodeData, "textInput">;

/**
 * Example TextInputNode - A simple text input node.
 *
 * This is an example of how to create a custom node using BaseNode.
 * Copy this pattern for your own node types.
 *
 * Features:
 * - Text input with local state (prevents cursor jumping)
 * - Syncs to store on blur
 * - Uses BaseNode for consistent styling
 * - Text output handle
 */
export function TextInputNode({ id, data, selected }: NodeProps<TextInputNodeType>) {
  // Local state for text to prevent cursor jumping during typing
  const [localText, setLocalText] = useState(data.text);
  const [isEditing, setIsEditing] = useState(false);

  // Sync from props when not actively editing
  useEffect(() => {
    if (!isEditing) {
      setLocalText(data.text);
    }
  }, [data.text, isEditing]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLocalText(e.target.value);
  }, []);

  const handleFocus = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsEditing(false);
    // TODO: Call your store's updateNodeData here
    // Example: updateNodeData(id, { text: localText });
    console.log("Update node data:", id, { text: localText });
  }, [id, localText]);

  return (
    <BaseNode
      id={id}
      title="Text Input"
      customTitle={data.customTitle}
      comment={data.comment}
      onCustomTitleChange={(title) => {
        // TODO: Call your store's updateNodeData here
        console.log("Update custom title:", id, title);
      }}
      onCommentChange={(comment) => {
        // TODO: Call your store's updateNodeData here
        console.log("Update comment:", id, comment);
      }}
      selected={selected}
    >
      <textarea
        value={localText}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder="Enter text..."
        className="nodrag nopan nowheel w-full flex-1 min-h-[70px] p-2 text-xs leading-relaxed text-neutral-100 border border-neutral-700 rounded bg-neutral-900/50 resize-none focus:outline-none focus:ring-1 focus:ring-neutral-600 focus:border-neutral-600 placeholder:text-neutral-500"
      />

      {/* Text output handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="text"
        data-handletype="text"
      />
    </BaseNode>
  );
}
