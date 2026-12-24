import { X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { ToastIcon } from './ui.jsx';

export function Toaster() {
    const { toasts, dismissToast } = useApp();

    return (
        <div
            className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6"
            aria-live="polite"
            aria-atomic="false"
        >
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className="animate-toast pointer-events-auto flex w-full max-w-[380px] items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 shadow-float"
                    role="status"
                >
                    <span className="mt-0.5 shrink-0">
                        <ToastIcon tone={toast.tone} />
                    </span>
                    <div className="min-w-0 flex-1">
                        {toast.title && (
                            <p className="text-sm font-semibold tracking-[-0.01em] text-ink">{toast.title}</p>
                        )}
                        <p className="text-sm leading-snug text-ink-soft">{toast.message}</p>
                    </div>
                    <button
                        type="button"
                        aria-label="Tutup pemberitahuan"
                        onClick={() => dismissToast(toast.id)}
                        className="-mr-1 -mt-1 grid size-7 shrink-0 place-items-center rounded-full text-ink-faint transition-colors duration-150 hover:bg-line-soft hover:text-ink"
                    >
                        <X className="size-4" />
                    </button>
                </div>
            ))}
        </div>
    );
}
