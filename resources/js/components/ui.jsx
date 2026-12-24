import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { avatarTone, cn, initials } from '../lib/utils.js';

const BUTTON_VARIANTS = {
    primary: 'bg-brand text-white hover:bg-brand-dark shadow-[0_1px_2px_rgba(10,66,49,0.2)]',
    dark: 'bg-ink text-white hover:bg-brand-deep',
    secondary: 'border border-line bg-white text-ink hover:border-[#C8D2C9] hover:bg-paper',
    ghost: 'text-ink-soft hover:bg-line-soft hover:text-ink',
    soft: 'bg-brand-soft text-brand-dark hover:bg-[#D9E9DF]',
    danger: 'bg-rose text-white hover:bg-[#8E3737]',
    'danger-soft': 'bg-rose-soft text-rose hover:bg-[#F4DAD7]',
    lime: 'bg-mint text-brand-deep hover:bg-[#D7F39A]',
};

const BUTTON_SIZES = {
    sm: 'h-9 px-3.5 text-[13px] gap-1.5',
    md: 'h-10 px-4.5 text-sm gap-2',
    lg: 'h-12 px-6 text-[15px] gap-2',
    icon: 'size-9 p-0',
};

export function buttonStyles({ variant = 'primary', size = 'md', className } = {}) {
    return cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-medium tracking-[-0.01em] transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
        BUTTON_VARIANTS[variant] ?? BUTTON_VARIANTS.primary,
        BUTTON_SIZES[size] ?? BUTTON_SIZES.md,
        className,
    );
}

export function Button({ variant, size, className, type = 'button', children, ...props }) {
    return (
        <button type={type} className={buttonStyles({ variant, size, className })} {...props}>
            {children}
        </button>
    );
}

export function IconButton({ label, variant = 'ghost', size = 'icon', className, children, ...props }) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            className={buttonStyles({ variant, size, className: cn('rounded-full', className) })}
            {...props}
        >
            {children}
        </button>
    );
}

const BADGE_TONES = {
    green: 'bg-brand-soft text-brand-dark',
    blue: 'bg-sky-soft text-sky',
    amber: 'bg-amber-soft text-amber',
    rose: 'bg-rose-soft text-rose',
    neutral: 'border border-line bg-paper text-ink-soft',
};

const DOT_TONES = {
    green: 'bg-brand',
    blue: 'bg-sky',
    amber: 'bg-amber',
    rose: 'bg-rose',
    neutral: 'bg-ink-faint',
};

export function Badge({ tone = 'neutral', dot = false, className, children }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium leading-none',
                BADGE_TONES[tone] ?? BADGE_TONES.neutral,
                className,
            )}
        >
            {dot && <span className={cn('size-1.5 rounded-full', DOT_TONES[tone] ?? DOT_TONES.neutral)} />}
            {children}
        </span>
    );
}

export const STATUS_TONES = {
    Terverifikasi: 'green',
    'Dalam verifikasi': 'blue',
    'Menunggu berkas': 'amber',
};

export function StatusBadge({ status, className }) {
    const tone = STATUS_TONES[status] ?? 'neutral';
    return (
        <Badge tone={tone} dot className={className}>
            {status}
        </Badge>
    );
}

export function Avatar({ name, size = 'md', className }) {
    const sizes = {
        sm: 'size-8 text-[11px]',
        md: 'size-10 text-xs',
        lg: 'size-14 text-base',
        xl: 'size-20 text-xl',
    };
    return (
        <span
            aria-hidden="true"
            className={cn(
                'inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-[-0.02em] ring-1 ring-black/[0.04]',
                sizes[size] ?? sizes.md,
                avatarTone(name),
                className,
            )}
        >
            {initials(name)}
        </span>
    );
}

export const inputBase =
    'h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-ink placeholder:text-ink-faint/75 transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-4';

export function fieldInput(invalid = false, extra = '') {
    return cn(
        inputBase,
        invalid
            ? 'border-rose focus:border-rose focus:ring-rose/10'
            : 'border-line hover:border-[#CBD5CC] focus:border-brand focus:ring-brand/10',
        extra,
    );
}

export function fieldSelect(invalid = false, extra = '') {
    return cn(fieldInput(invalid, 'appearance-none bg-[length:16px] bg-[right_0.9rem_center] bg-no-repeat pr-9'), extra);
}

export const selectChevron =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%235B675F' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

export function fieldTextarea(invalid = false, extra = '') {
    return cn(fieldInput(invalid, 'h-auto min-h-[96px] resize-y py-2.5 leading-relaxed'), extra);
}

export function Field({ label, htmlFor, error, hint, required, className, children }) {
    return (
        <div className={cn('space-y-1.5', className)}>
            <label htmlFor={htmlFor} className="flex items-center gap-1 text-[13px] font-medium text-ink">
                {label}
                {required && <span className="text-rose">*</span>}
            </label>
            {children}
            {error ? (
                <p className="text-xs font-medium text-rose" role="alert">
                    {error}
                </p>
            ) : hint ? (
                <p className="text-xs leading-relaxed text-ink-soft">{hint}</p>
            ) : null}
        </div>
    );
}

export function useLockBody(active = true) {
    useEffect(() => {
        if (!active) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, [active]);
}

export function useEscape(onEscape, active = true) {
    useEffect(() => {
        if (!active) return undefined;
        const handler = (event) => {
            if (event.key === 'Escape') onEscape();
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [active, onEscape]);
}

const MODAL_SIZES = {
    sm: 'sm:max-w-md',
    md: 'sm:max-w-xl',
    lg: 'sm:max-w-2xl',
    xl: 'sm:max-w-3xl',
};

export function Modal({ title, description, onClose, children, footer, size = 'md', hideHeader = false }) {
    const titleId = useId();
    const panelRef = useRef(null);
    useLockBody(true);
    useEscape(onClose, true);

    useEffect(() => {
        const panel = panelRef.current;
        if (!panel) return;
        const previous = document.activeElement;
        panel.focus({ preventScroll: true });
        return () => {
            if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
        };
    }, []);

    return createPortal(
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-5">
            <div
                className="animate-overlay absolute inset-0 bg-brand-deep/45 backdrop-blur-[3px]"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                ref={panelRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby={hideHeader ? undefined : titleId}
                className={cn(
                    'animate-pop relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-float outline-none sm:rounded-[28px]',
                    MODAL_SIZES[size] ?? MODAL_SIZES.md,
                )}
            >
                {!hideHeader && (
                    <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-5 sm:px-7 sm:pt-7">
                        <div className="min-w-0">
                            <h2 id={titleId} className="text-lg font-semibold tracking-[-0.025em] text-ink sm:text-xl">
                                {title}
                            </h2>
                            {description && (
                                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{description}</p>
                            )}
                        </div>
                        <IconButton label="Tutup" onClick={onClose} className="-mr-1 -mt-1">
                            <X className="size-[18px]" />
                        </IconButton>
                    </div>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5">{children}</div>
                {footer && (
                    <div className="flex flex-col-reverse gap-2 border-t border-line-soft bg-paper/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body,
    );
}

export function Drawer({ title, description, onClose, children, footer }) {
    const titleId = useId();
    const panelRef = useRef(null);
    useLockBody(true);
    useEscape(onClose, true);

    useEffect(() => {
        const panel = panelRef.current;
        if (!panel) return;
        const previous = document.activeElement;
        panel.focus({ preventScroll: true });
        return () => {
            if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
        };
    }, []);

    return createPortal(
        <div className="fixed inset-0 z-[65] flex justify-end">
            <div
                className="animate-overlay absolute inset-0 bg-brand-deep/40 backdrop-blur-[2px]"
                onClick={onClose}
                aria-hidden="true"
            />
            <aside
                ref={panelRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="animate-drawer relative flex h-full w-full max-w-[460px] flex-col bg-white shadow-float outline-none"
            >
                <div className="flex items-start justify-between gap-4 border-b border-line-soft px-5 py-5 sm:px-6">
                    <div>
                        <h2 id={titleId} className="text-lg font-semibold tracking-[-0.025em] text-ink">
                            {title}
                        </h2>
                        {description && <p className="mt-1 text-[13px] text-ink-soft">{description}</p>}
                    </div>
                    <IconButton label="Tutup panel" onClick={onClose} className="-mr-1 -mt-1">
                        <X className="size-[18px]" />
                    </IconButton>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
                {footer && (
                    <div className="flex flex-wrap items-center gap-2 border-t border-line-soft bg-paper/70 px-5 py-4 sm:px-6">
                        {footer}
                    </div>
                )}
            </aside>
        </div>,
        document.body,
    );
}

export function ConfirmDialog({
    title,
    description,
    confirmLabel = 'Hapus',
    cancelLabel = 'Batal',
    tone = 'danger',
    onConfirm,
    onClose,
    busy = false,
}) {
    return (
        <Modal
            title={title}
            description={description}
            onClose={onClose}
            size="sm"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={busy}>
                        {cancelLabel}
                    </Button>
                    <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} disabled={busy}>
                        {confirmLabel}
                    </Button>
                </>
            }
        >
            <div
                className={cn(
                    'flex size-12 items-center justify-center rounded-2xl',
                    tone === 'danger' ? 'bg-rose-soft text-rose' : 'bg-brand-soft text-brand',
                )}
            >
                <AlertCircle className="size-6" />
            </div>
        </Modal>
    );
}

export function EmptyState({ icon: Icon, title, description, action }) {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            {Icon && (
                <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-canvas text-ink-soft">
                    <Icon className="size-5" />
                </div>
            )}
            <h3 className="text-base font-semibold tracking-[-0.02em] text-ink">{title}</h3>
            {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-soft">{description}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function ToastIcon({ tone }) {
    if (tone === 'error') return <AlertCircle className="size-[18px] text-rose" />;
    if (tone === 'info') return <Info className="size-[18px] text-sky" />;
    return <CheckCircle2 className="size-[18px] text-brand" />;
}
