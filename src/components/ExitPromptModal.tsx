"use client";

import { useEffect } from "react";

interface ExitPromptModalProps {
  isOpen: boolean;
  onSaveAndExit: () => void;
  onExitWithoutSaving: () => void;
  onCancel: () => void;
  isSaving?: boolean;
}

export function ExitPromptModal({
  isOpen,
  onSaveAndExit,
  onExitWithoutSaving,
  onCancel,
  isSaving = false,
}: ExitPromptModalProps) {
  // Handle keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCancel();
      } else if (e.key === "Enter" && !isSaving) {
        onSaveAndExit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSaving, onCancel, onSaveAndExit]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
      <div className="bg-neutral-800 rounded-lg p-6 w-[400px] border border-neutral-700 shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-amber-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-neutral-100">
              Unsaved Changes
            </h2>
            <p className="text-sm text-neutral-400">
              You have unsaved changes that will be lost.
            </p>
          </div>
        </div>

        <p className="text-sm text-neutral-300 mb-6">
          Would you like to save your workflow before leaving?
        </p>

        <div className="flex flex-col gap-2">
          <button
            onClick={onSaveAndExit}
            disabled={isSaving}
            className="w-full px-4 py-2.5 text-sm font-medium bg-white text-neutral-900 rounded-lg hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? "Saving..." : "Save & Exit"}
          </button>
          <button
            onClick={onExitWithoutSaving}
            disabled={isSaving}
            className="w-full px-4 py-2.5 text-sm font-medium bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Exit Without Saving
          </button>
          <button
            onClick={onCancel}
            className="w-full px-4 py-2.5 text-sm font-medium text-neutral-400 hover:text-neutral-200 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
