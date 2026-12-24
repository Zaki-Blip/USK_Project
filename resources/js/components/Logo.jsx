import { cn } from '../lib/utils.js';

export function Logo({ light = false, compact = false, className }) {
    return (
        <span className={cn('inline-flex items-center gap-2.5', className)}>
            <span
                aria-hidden="true"
                className={cn(
                    'relative grid size-9 shrink-0 place-items-center rounded-[11px]',
                    light ? 'bg-mint text-brand-deep' : 'bg-brand text-white',
                )}
            >
                <svg viewBox="0 0 24 24" className="size-[19px]" fill="none">
                    <path
                        d="M7.2 12.4l3.1 3.1 6.6-6.9"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
                <span
                    aria-hidden="true"
                    className={cn(
                        'absolute -right-0.5 -top-0.5 size-2.5 rounded-full ring-2',
                        light ? 'bg-white ring-brand-deep' : 'bg-mint ring-canvas',
                    )}
                />
            </span>
            {!compact && (
                <span
                    className={cn(
                        'text-[17px] font-semibold leading-none tracking-[-0.025em]',
                        light ? 'text-white' : 'text-ink',
                    )}
                >
                    Sertifikasi
                    <span className={cn('font-normal', light ? 'text-white/60' : 'text-ink-soft')}> Siswa</span>
                </span>
            )}
        </span>
    );
}
