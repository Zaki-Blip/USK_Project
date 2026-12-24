import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { Logo } from '../components/Logo.jsx';
import { buttonStyles } from '../components/ui.jsx';
import { usePageTitle } from '../lib/hooks.js';

export default function NotFound() {
    usePageTitle('Halaman tidak ditemukan');
    const { isAuthenticated } = useApp();

    return (
        <div className="relative flex min-h-dvh flex-col overflow-hidden bg-canvas">
            <div aria-hidden="true" className="fine-grid pointer-events-none absolute inset-0 opacity-60" />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-32 -top-32 size-[460px] rounded-full bg-[radial-gradient(closest-side,rgba(203,237,131,0.35),rgba(203,237,131,0))]"
            />

            <header className="relative mx-auto flex w-full max-w-[1160px] items-center justify-between px-5 py-6 sm:px-8">
                <Link to="/" aria-label="Kembali ke beranda">
                    <Logo />
                </Link>
            </header>

            <main className="relative mx-auto flex w-full max-w-[720px] flex-1 flex-col items-center justify-center px-5 pb-24 text-center sm:px-8">
                <span className="grid size-14 place-items-center rounded-2xl border border-line bg-white text-brand shadow-card">
                    <Compass className="size-6" strokeWidth={1.7} />
                </span>
                <p className="mt-7 text-[13px] font-medium uppercase tracking-[0.16em] text-brand">404</p>
                <h1 className="mt-3 text-[34px] font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[48px]">
                    Halaman yang kamu cari tidak ditemukan.
                </h1>
                <p className="mt-4 max-w-[480px] text-[15.5px] leading-relaxed text-ink-soft">
                    Tautan mungkin sudah berubah atau halaman sudah dipindahkan. Kembali ke beranda untuk
                    melanjutkan.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
                    <Link to="/" className={buttonStyles({ size: 'lg' })}>
                        <ArrowLeft className="size-4" /> Kembali ke beranda
                    </Link>
                    <Link
                        to={isAuthenticated ? '/panel' : '/masuk'}
                        className={buttonStyles({ variant: 'secondary', size: 'lg' })}
                    >
                        {isAuthenticated ? 'Buka panel' : 'Masuk ke akun'}
                    </Link>
                </div>
            </main>
        </div>
    );
}
