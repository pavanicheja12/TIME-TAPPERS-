import { RotateCcw, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  detail?: string;
  canUndo?: boolean;
}

interface ToastProps {
  toast: ToastMessage | null;
  onUndo?: () => void;
  onDismiss: () => void;
}

export function Toast({ toast, onUndo, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[70] max-w-md w-[calc(100vw-2.5rem)] sm:w-auto animate-modal-in"
    >
      <div className="flex items-center justify-between gap-4 rounded-lg bg-[#0F2942] px-4 py-3 text-white shadow-lg border border-white/10">
        <div className="min-w-0">
          <p className="text-[13px] font-medium leading-snug">{toast.message}</p>
          {toast.detail && (
            <p className="text-xs text-slate-300 mt-0.5 truncate">{toast.detail}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {toast.canUndo && onUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-white bg-white/12 hover:bg-white/20 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Undo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="p-1 text-slate-300 hover:text-white rounded transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
