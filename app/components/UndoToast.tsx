"use client";

import { XIcon } from "@/app/(component)/Icons";

type Props = { message: string; onUndo: () => void; onDismiss: () => void };

export default function UndoToast({ message, onUndo, onDismiss }: Props) {
  return (
    <div className="action-toast" role="status" aria-live="polite">
      <span>{message}</span>
      <button type="button" onClick={onUndo}>Undo</button>
      <button type="button" className="action-toast__close" aria-label="Dismiss notification" onClick={onDismiss}><XIcon size={18} /></button>
    </div>
  );
}

