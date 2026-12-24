import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    Award,
    BadgeCheck,
    Briefcase,
    Calculator,
    Check,
    ChevronDown,
    Clock,
    Code2,
    FileCheck2,
    GraduationCap,
    Layers3,
    Megaphone,
    Menu,
    Network,
    Palette,
    Plus,
    Quote,
    ShieldCheck,
    Users,
    X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { Logo } from '../components/Logo.jsx';
import { Avatar, Badge, Button, Modal, StatusBadge, buttonStyles } from '../components/ui.jsx';
import { usePageTitle, useReveal } from '../lib/hooks.js';
import { categoryStyle, cn, formatDate, formatNumber } from '../lib/utils.js';

const SCHEME_ICONS = {
    code: Code2,
    palette: Palette,
    network: Network,
    briefcase: Briefcase,
    calculator: Calculator,
    megaphone: Megaphone,
};

const NAV_LINKS = [
    { href: '#beranda', label: 'Beranda' },
    { href: '#skema', label: 'Skema' },
    { href: '#alur', label: 'Alur' },
    { href: '#tanya-jawab', label: 'Tanya jawab' },
];

const STEPS = [
    {
        number: '01',
        title: 'Buat akun peserta',
        description: 'Isi data diri dan pilih skema yang paling dekat dengan minat serta rencana kariermu.',
        meta: 'Sekitar 2 menit',
        icon: GraduationCap,
    },
    {
        number: '02',
        title: 'Lengkapi berkas',
        description: 'Perbarui biodata dan dokumen pendukung. Tim verifikasi meninjau berkas dalam 1–2 hari kerja.',
        meta: 'Verifikasi 1–2 hari',
        icon: FileCheck2,
    },
    {
        number: '03',
        title: 'Pantau hingga terbit',
        description: 'Ikuti jadwal asesmen dan dapatkan sertifikat digital begitu kompetensimu dinyatakan memenuhi standar.',
        meta: 'Sertifikat digital',
        icon: Award,
    },
];

const FEATURES = [
    {
        icon: Layers3,
        title: 'Satu sumber data',
        description:
            'Data peserta, skema, dan status verifikasi tersimpan rapi dalam satu tempat yang mudah dicari dan ditelusuri.',
    },
    {
        icon: ShieldCheck,
        title: 'Status yang transparan',
        description:
            'Peserta selalu tahu posisi berkasnya, sementara admin tahu persis apa yang perlu ditindaklanjuti hari ini.',
    },
    {
        icon: BadgeCheck,
        title: 'Siap untuk pertumbuhan',
        description:
            'Struktur data mengikuti alur sertifikasi yang nyata, dari pendaftaran, verifikasi, asesmen, hingga sertifikat terbit.',
    },
];

const FAQS = [
    {
        question: 'Apakah pendaftaran sertifikasi dikenakan biaya?',
        answer:
            'Pendaftaran melalui sekolah mitra tidak dikenakan biaya. Untuk pendaftar mandiri, rincian biaya akan diinformasikan oleh admin setelah data pendaftaran diverifikasi.',
    },
    {
        question: 'Dokumen apa saja yang perlu disiapkan?',
        answer:
            'Siapkan kartu identitas pelajar atau KTP, pas foto berlatar merah, rapor atau transkrip nilai terakhir, dan surat keterangan dari sekolah. Dokumen diunggah setelah akun aktif.',
    },
    {
        question: 'Berapa lama proses verifikasi berkas?',
        answer:
            'Tim verifikasi meninjau berkas dalam 1–2 hari kerja. Kamu dapat memantau perubahan status langsung dari halaman ringkasan peserta.',
    },
    {
        question: 'Apakah sertifikat diakui oleh industri?',
        answer:
            'Skema disusun bersama praktisi dan mengacu pada standar kompetensi nasional. Sertifikat dilengkapi kode unik yang dapat diverifikasi oleh sekolah maupun mitra industri.',
    },
    {
        question: 'Bisakah sekolah mendaftarkan banyak siswa sekaligus?',
        answer:
            'Bisa. Koordinator sekolah dapat mengelola pendaftaran seluruh siswa dari satu ruang kerja admin, termasuk memantau status verifikasi tiap peserta.',
    },
];

function CertificateVisual({ sample, countLabel }) {
    return (
        <div className="relative mx-auto w-full max-w-[520px] px-2 sm:px-5">
            <div
                aria-hidden="true"
                className="absolute inset-x-8 top-8 bottom-8 rotate-[5deg] rounded-[36px] bg-brand-soft"
            />
            <div
                aria-hidden="true"
                className="dot-grid absolute -inset-4 rounded-[44px] opacity-50 [mask-image:radial-gradient(closest-side,black,transparent)]"
            />

            <div className="animate-rise relative rotate-[-1.8deg] rounded-[28px] border border-line bg-white p-2.5 shadow-float">
                <div className="paper-lines relative overflow-hidden rounded-[21px] border border-brand/15 bg-paper px-6 py-7 sm:px-9 sm:py-9">
                    <div className="flex items-start justify-between gap-4">
                        <Logo />
                        <span className="rounded-full border border-brand/20 px-3 py-1 text-[11px] font-medium text-brand">
                            Kompetensi 2026
                        </span>
                    </div>

                    <div className="mt-8 border-t border-brand/15 pt-7 text-center">
                        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-faint">
                            Sertifikat Kompetensi
                        </p>
                        <p className="mt-5 text-xs text-ink-soft">Diberikan dengan bangga kepada</p>
                        <p className="mt-1.5 font-serif text-[38px] italic leading-tight tracking-[-0.01em] text-brand-deep sm:text-[44px]">
                            {sample?.nama ?? 'Raka Pratama'}
                        </p>
                        <div className="mx-auto mt-3 h-px w-24 bg-brand/25" />
                        <p className="mt-4 text-[15px] font-semibold tracking-[-0.02em] text-ink">
                            {sample?.skema?.nama_skema ?? 'Junior Web Developer'}
                        </p>
                        <p className="mt-1 text-xs text-ink-soft">
                            Kode skema {sample?.skema?.kode_skema ?? 'JWD-2026'} · Banda Aceh
                        </p>
                    </div>

                    <div className="mt-8 flex items-end justify-between gap-4 border-t border-brand/10 pt-5">
                        <div>
                            <div className="font-serif text-xl italic leading-none text-ink">Nadia Putri</div>
                            <div className="mt-1.5 h-px w-28 bg-ink/25" />
                            <p className="mt-1.5 text-[10px] text-ink-faint">Koordinator Sertifikasi</p>
                        </div>
                        <div className="grid size-[68px] -rotate-6 place-items-center rounded-full border border-dashed border-brand/40 text-center">
                            <div className="grid size-[56px] place-items-center rounded-full bg-brand-soft/80">
                                <BadgeCheck className="size-7 text-brand" strokeWidth={1.6} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="animate-float absolute -right-1 top-8 hidden items-center gap-3 rounded-2xl border border-line bg-white/95 px-3.5 py-3 shadow-card backdrop-blur sm:flex lg:-right-6">
                <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-brand">
                    <Check className="size-[18px]" strokeWidth={2.4} />
                </span>
                <div>
                    <p className="text-[12px] font-semibold tracking-[-0.01em] text-ink">Terverifikasi</p>
                    <p className="mt-0.5 text-[11px] text-ink-soft">Berkas lengkap dan sah</p>
                </div>
            </div>

            <div
                className="animate-float absolute -bottom-6 left-0 w-[210px] rounded-2xl border border-line bg-white/95 p-4 shadow-card backdrop-blur sm:-left-4"
                style={{ animationDelay: '-2.8s' }}
            >
                <div className="flex items-center justify-between">
                    <p className="text-[12px] font-medium text-ink">Progres asesmen</p>
                    <span className="text-[12px] font-semibold text-brand">78%</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line-soft">
                    <div className="h-full w-[78%] rounded-full bg-brand" />
                </div>
                <p className="mt-2.5 text-[11px] text-ink-soft">{countLabel}</p>
            </div>
        </div>
    );
}

function SchemeCard({ scheme, count, onOpen, index }) {
    const Icon = SCHEME_ICONS[scheme.icon] ?? Code2;
    const style = categoryStyle(scheme.kategori);

    return (
        <article
            className="reveal group flex flex-col rounded-[26px] border border-line bg-white p-6 transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-brand/25 hover:shadow-card"
            style={{ '--reveal-delay': `${(index % 3) * 70}ms` }}
        >
            <div className="flex items-center justify-between gap-3">
                <span className={cn('grid size-11 place-items-center rounded-2xl', style.iconBox)}>
                    <Icon className="size-5" strokeWidth={1.8} />
                </span>
                <span className="rounded-full border border-line bg-paper px-3 py-1 text-[11px] font-medium text-ink-soft">
                    {scheme.kode_skema}
                </span>
            </div>

            <p className="mt-5 text-xs font-medium text-ink-soft">{scheme.kategori}</p>
            <h3 className="mt-1.5 text-[21px] font-semibold leading-snug tracking-[-0.03em] text-ink">
                <button type="button" onClick={() => onOpen(scheme)} className="text-left hover:text-brand">
                    {scheme.nama_skema}
                </button>
            </h3>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-soft">{scheme.deskripsi}</p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5" /> {scheme.durasi_jam} jam
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <Users className="size-3.5" /> {count} peserta
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <Layers3 className="size-3.5" /> {scheme.mode}
                </span>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-line-soft pt-4">
                <button
                    type="button"
                    onClick={() => onOpen(scheme)}
                    className="text-sm font-medium text-brand transition-colors duration-150 hover:text-brand-dark"
                >
                    Lihat detail
                </button>
                <button
                    type="button"
                    onClick={() => onOpen(scheme)}
                    aria-label={`Lihat detail ${scheme.nama_skema}`}
                    className="grid size-9 place-items-center rounded-full bg-paper text-ink transition-[background-color,color,transform] duration-200 ease-out group-hover:bg-brand group-hover:text-white active:scale-95"
                >
                    <ArrowUpRight className="size-4" />
                </button>
            </div>
        </article>
    );
}

function FaqItem({ item, index, open, onToggle }) {
    const contentId = `faq-content-${index}`;
    const buttonId = `faq-button-${index}`;
    return (
        <div className="border-b border-line">
            <h3>
                <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={contentId}
                    onClick={onToggle}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left"
                >
                    <span className="text-[16px] font-medium tracking-[-0.02em] text-ink sm:text-[17px]">
                        {item.question}
                    </span>
                    <span
                        className={cn(
                            'grid size-8 shrink-0 place-items-center rounded-full border border-line text-ink-soft transition-[transform,background-color,color,border-color] duration-200 ease-out',
                            open && 'rotate-45 border-brand bg-brand text-white',
                        )}
                    >
                        <Plus className="size-4" />
                    </span>
                </button>
            </h3>
            <div
                id={contentId}
                role="region"
                aria-labelledby={buttonId}
                className={cn(
                    'grid transition-[grid-template-rows] duration-300 ease-out',
                    open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                )}
            >
                <div className="overflow-hidden">
                    <p className="max-w-[66ch] pb-6 pr-8 text-[14.5px] leading-relaxed text-ink-soft">{item.answer}</p>
                </div>
            </div>
        </div>
    );
}

export default function Landing() {
    usePageTitle(null);
    useReveal();
    const { skemas, pesertas, isAuthenticated, account } = useApp();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [selectedScheme, setSelectedScheme] = useState(null);
    const [openFaq, setOpenFaq] = useState(0);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 12);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const stats = useMemo(() => {
        const verified = pesertas.filter((item) => item.status === 'Terverifikasi').length;
        const percent = pesertas.length ? Math.round((verified / pesertas.length) * 100) : 0;
        const categories = new Set(skemas.map((item) => item.kategori)).size;
        return { verified, percent, categories };
    }, [pesertas, skemas]);

    const schemeCounts = useMemo(() => {
        const map = new Map();
        pesertas.forEach((item) => {
            map.set(item.skema_id, (map.get(item.skema_id) ?? 0) + 1);
        });
        return map;
    }, [pesertas]);

    const sample = useMemo(() => {
        const first = pesertas.find((item) => item.status === 'Terverifikasi') ?? pesertas[0];
        if (!first) return null;
        return { ...first, skema: skemas.find((item) => item.id === first.skema_id) ?? null };
    }, [pesertas, skemas]);

    const selectedParticipants = useMemo(() => {
        if (!selectedScheme) return [];
        return pesertas.filter((item) => item.skema_id === selectedScheme.id).slice(0, 4);
    }, [pesertas, selectedScheme]);

    const SelectedIcon = selectedScheme ? SCHEME_ICONS[selectedScheme.icon] ?? Code2 : Code2;

    return (
        <div className="min-h-screen overflow-x-clip bg-canvas text-ink">
            <header
                className={cn(
                    'sticky top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300',
                    scrolled || mobileOpen
                        ? 'border-line/80 bg-canvas/88 backdrop-blur-xl'
                        : 'border-transparent bg-canvas/60 backdrop-blur-sm',
                )}
            >
                <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
                    <Link to="/" aria-label="Sertifikasi Siswa — Beranda" className="rounded-xl">
                        <Logo />
                    </Link>

                    <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
                        {NAV_LINKS.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                className="rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition-colors duration-150 hover:bg-white/70 hover:text-ink"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="hidden items-center gap-2.5 lg:flex">
                        {isAuthenticated ? (
                            <Link to="/panel" className={buttonStyles({ size: 'md' })}>
                                Buka ruang kerja
                                <ArrowUpRight className="size-4" />
                            </Link>
                        ) : (
                            <>
                                <Link to="/masuk" className={buttonStyles({ variant: 'ghost', size: 'md' })}>
                                    Masuk
                                </Link>
                                <Link to="/daftar" className={buttonStyles({ size: 'md' })}>
                                    Daftar sekarang
                                </Link>
                            </>
                        )}
                    </div>

                    <button
                        type="button"
                        aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                        aria-expanded={mobileOpen}
                        aria-controls="menu-mobile"
                        onClick={() => setMobileOpen((value) => !value)}
                        className="grid size-10 place-items-center rounded-full border border-line bg-white text-ink lg:hidden"
                    >
                        {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                    </button>
                </div>

                {mobileOpen && (
                    <div id="menu-mobile" className="animate-menu border-t border-line bg-canvas px-5 pb-5 pt-3 lg:hidden">
                        <nav className="flex flex-col" aria-label="Navigasi seluler">
                            {NAV_LINKS.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className="border-b border-line-soft py-3 text-[15px] font-medium text-ink"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </nav>
                        <div className="mt-4 grid grid-cols-2 gap-2.5">
                            {isAuthenticated ? (
                                <Link
                                    to="/panel"
                                    className={buttonStyles({ size: 'lg', className: 'col-span-2' })}
                                    onClick={() => setMobileOpen(false)}
                                >
                                    Buka ruang kerja <ArrowUpRight className="size-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        to="/masuk"
                                        className={buttonStyles({ variant: 'secondary', size: 'lg' })}
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        to="/daftar"
                                        className={buttonStyles({ size: 'lg' })}
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </header>

            <main>
                {/* Hero */}
                <section id="beranda" className="relative overflow-hidden scroll-mt-24">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-40 -top-32 h-[620px] w-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(203,237,131,0.32),rgba(203,237,131,0))]"
                    />
                    <div className="relative mx-auto max-w-[1200px] px-5 pb-16 pt-10 sm:px-8 sm:pt-16 lg:pb-24 lg:pt-20">
                        <div className="grid items-center gap-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
                            <div>
                                <div className="animate-rise inline-flex items-center gap-2.5 rounded-full border border-brand/15 bg-white/80 py-1.5 pl-2 pr-3.5 text-xs font-medium text-ink-soft shadow-[0_1px_0_rgba(18,25,21,0.03)]">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-semibold text-brand-dark">
                                        <span className="relative flex size-1.5">
                                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60" />
                                            <span className="relative inline-flex size-1.5 rounded-full bg-brand" />
                                        </span>
                                        Gelombang II
                                    </span>
                                    Pendaftaran dibuka hingga 15 Januari 2027
                                </div>

                                <h1
                                    className="animate-rise mt-7 text-[44px] font-semibold leading-[0.98] tracking-[-0.045em] text-ink sm:text-[60px] lg:text-[74px]"
                                    style={{ animationDelay: '60ms' }}
                                >
                                    Keahlian yang tercatat dan diakui.
                                </h1>
                                <p
                                    className="animate-rise mt-5 font-serif text-2xl italic leading-snug text-brand sm:text-[30px]"
                                    style={{ animationDelay: '110ms' }}
                                >
                                    Dari ruang kelas menuju dunia kerja.
                                </p>
                                <p
                                    className="animate-rise mt-6 max-w-[510px] text-[15.5px] leading-relaxed text-ink-soft sm:text-base"
                                    style={{ animationDelay: '160ms' }}
                                >
                                    Satu tempat untuk mendaftar, memantau, dan menyelesaikan sertifikasi siswa. Rapi untuk
                                    sekolah, jelas untuk peserta, dan siap untuk industri.
                                </p>

                                <div
                                    className="animate-rise mt-8 flex flex-wrap items-center gap-3"
                                    style={{ animationDelay: '210ms' }}
                                >
                                    <Link
                                        to={isAuthenticated ? '/panel' : '/daftar'}
                                        className={buttonStyles({ size: 'lg', className: 'px-6' })}
                                    >
                                        {isAuthenticated ? 'Buka ruang kerja' : 'Mulai pendaftaran'}
                                        <ArrowUpRight className="size-[18px]" />
                                    </Link>
                                    <a href="#skema" className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
                                        Lihat skema
                                        <ArrowDown className="size-4" />
                                    </a>
                                </div>

                                <div
                                    className="animate-rise mt-9 flex flex-wrap items-center gap-x-4 gap-y-2.5"
                                    style={{ animationDelay: '260ms' }}
                                >
                                    <div className="flex -space-x-2.5">
                                        {pesertas.slice(0, 4).map((item) => (
                                            <Avatar key={item.id} name={item.nama} size="sm" className="ring-2 ring-canvas" />
                                        ))}
                                    </div>
                                    <p className="text-[13px] text-ink-soft">
                                        <span className="font-semibold text-ink">{formatNumber(pesertas.length)} peserta</span>{' '}
                                        telah bergabung · {skemas.length} skema aktif
                                    </p>
                                </div>
                            </div>

                            <CertificateVisual sample={sample} countLabel={`${stats.percent}% peserta terverifikasi`} />
                        </div>
                    </div>
                </section>

                {/* Stats */}
                <section aria-label="Ringkasan data sertifikasi" className="border-y border-line bg-paper/70">
                    <div className="mx-auto grid max-w-[1200px] grid-cols-2 px-5 sm:px-8 md:grid-cols-4">
                        {[
                            { value: formatNumber(pesertas.length), label: 'Peserta terdaftar', hint: 'Aktif di semua skema' },
                            { value: skemas.length, label: 'Skema sertifikasi', hint: 'Selaras kebutuhan industri' },
                            { value: `${stats.percent}%`, label: 'Sudah terverifikasi', hint: `${stats.verified} peserta lolos verifikasi` },
                            { value: stats.categories, label: 'Kategori keahlian', hint: 'Teknologi, kreatif, bisnis' },
                        ].map((item, index) => (
                            <div
                                key={item.label}
                                className={cn(
                                    'py-7 pr-4 sm:py-8',
                                    index % 2 === 1 && 'border-l border-line pl-5 sm:pl-7',
                                    'md:border-l md:border-line md:pl-8',
                                    index === 0 && 'md:border-l-0 md:pl-0',
                                )}
                            >
                                <p className="tabular text-[32px] font-semibold leading-none tracking-[-0.04em] text-ink sm:text-[38px]">
                                    {item.value}
                                </p>
                                <p className="mt-2.5 text-sm font-medium text-ink">{item.label}</p>
                                <p className="mt-1 text-xs text-ink-soft">{item.hint}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Schemes */}
                <section id="skema" className="scroll-mt-24 py-20 sm:py-28">
                    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
                        <div className="reveal flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                            <div className="max-w-[640px]">
                                <p className="text-sm font-medium text-brand">Skema sertifikasi</p>
                                <h2 className="mt-3 text-[34px] font-semibold leading-[1.06] tracking-[-0.04em] text-ink sm:text-[46px]">
                                    Pilih jalur keahlian yang paling dekat denganmu.
                                </h2>
                            </div>
                            <p className="max-w-[340px] text-[15px] leading-relaxed text-ink-soft">
                                Enam skema unggulan yang disusun bersama praktisi. Setiap skema punya jalur asesmen yang
                                jelas dan pendampingan dari sekolah.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {skemas.map((scheme, index) => (
                                <SchemeCard
                                    key={scheme.id}
                                    scheme={scheme}
                                    count={schemeCounts.get(scheme.id) ?? 0}
                                    onOpen={setSelectedScheme}
                                    index={index}
                                />
                            ))}
                        </div>
                    </div>
                </section>

                {/* Process */}
                <section id="alur" className="scroll-mt-24 pb-20 sm:pb-28">
                    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
                        <div className="reveal relative overflow-hidden rounded-[34px] bg-brand-deep px-6 py-12 text-white sm:rounded-[40px] sm:px-12 sm:py-16 lg:px-16 lg:py-20">
                            <div aria-hidden="true" className="fine-grid pointer-events-none absolute inset-0 opacity-60" />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-24 -top-32 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(203,237,131,0.24),rgba(203,237,131,0))]"
                            />

                            <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
                                <div className="max-w-[620px]">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-mint">
                                        Alur pendaftaran
                                    </span>
                                    <h2 className="mt-5 text-[34px] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-[48px]">
                                        Tiga langkah, tanpa kebingungan.
                                    </h2>
                                </div>
                                <p className="max-w-[330px] text-[15px] leading-relaxed text-white/65">
                                    Setiap tahap punya status yang jelas. Kamu bisa melihat apa yang sudah selesai dan apa
                                    yang perlu disiapkan berikutnya.
                                </p>
                            </div>

                            <div className="relative mt-12 grid gap-10 border-t border-white/12 pt-10 md:grid-cols-3 md:gap-8">
                                {STEPS.map((step) => (
                                    <div key={step.number} className="relative">
                                        <div className="flex items-center justify-between">
                                            <span className="font-serif text-[32px] italic leading-none text-mint">
                                                {step.number}
                                            </span>
                                            <span className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/[0.05] text-white/80">
                                                <step.icon className="size-[18px]" strokeWidth={1.7} />
                                            </span>
                                        </div>
                                        <h3 className="mt-5 text-xl font-semibold tracking-[-0.025em]">{step.title}</h3>
                                        <p className="mt-2.5 max-w-[320px] text-[14.5px] leading-relaxed text-white/65">
                                            {step.description}
                                        </p>
                                        <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-mint/90">
                                            <Check className="size-3.5" /> {step.meta}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="relative mt-12 flex flex-wrap items-center gap-4">
                                <Link
                                    to={isAuthenticated ? '/panel' : '/daftar'}
                                    className={buttonStyles({ variant: 'lime', size: 'lg' })}
                                >
                                    {isAuthenticated ? 'Buka ruang kerja' : 'Mulai langkah pertama'}
                                    <ArrowRight className="size-4" />
                                </Link>
                                <span className="text-sm text-white/55">Butuh bantuan? Tanyakan kepada koordinator sekolahmu.</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features */}
                <section className="border-t border-line py-20 sm:py-28">
                    <div className="mx-auto grid max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
                        <div className="reveal self-start lg:sticky lg:top-28">
                            <p className="text-sm font-medium text-brand">Cara kerja ruang kerja</p>
                            <h2 className="mt-3 max-w-[460px] text-[34px] font-semibold leading-[1.06] tracking-[-0.04em] text-ink sm:text-[44px]">
                                Dibangun untuk sekolah, dirapikan untuk peserta.
                            </h2>
                            <p className="mt-5 max-w-[420px] text-[15px] leading-relaxed text-ink-soft">
                                Mengelola sertifikasi tidak harus rumit. Kami menyatukan pencatatan, verifikasi, dan
                                komunikasi dalam satu alur yang tenang dan mudah dipahami.
                            </p>
                            <div className="mt-8 flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-[0_1px_0_rgba(18,25,21,0.03)]">
                                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                                    <Users className="size-5" strokeWidth={1.8} />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold tracking-[-0.01em] text-ink">
                                        {formatNumber(pesertas.length)} peserta dalam satu pandangan
                                    </p>
                                    <p className="mt-0.5 text-[13px] text-ink-soft">
                                        Cari, filter, dan tinjau status tanpa berpindah aplikasi.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="reveal">
                            {FEATURES.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="grid grid-cols-[48px_1fr] gap-5 border-t border-line py-8 last:border-b sm:gap-7 sm:py-9"
                                >
                                    <span className="grid size-11 place-items-center rounded-2xl border border-line bg-white text-brand">
                                        <feature.icon className="size-5" strokeWidth={1.8} />
                                    </span>
                                    <div>
                                        <h3 className="text-[21px] font-semibold tracking-[-0.03em] text-ink">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-2 max-w-[520px] text-[15px] leading-relaxed text-ink-soft">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Quote */}
                <section className="border-y border-line bg-white py-16 sm:py-20">
                    <div className="reveal mx-auto max-w-[1000px] px-5 text-center sm:px-8">
                        <Quote className="mx-auto size-7 text-brand/30" />
                        <blockquote className="mt-5 font-serif text-[27px] italic leading-[1.25] tracking-[-0.01em] text-ink sm:text-[38px]">
                            “Catatan yang rapi membuat pendampingan lebih tepat sasaran. Peserta merasa dibimbing,
                            sekolah punya kendali.”
                        </blockquote>
                        <div className="mt-7 flex items-center justify-center gap-3">
                            <Avatar name="Nadia Putri" size="sm" />
                            <div className="text-left">
                                <p className="text-sm font-semibold tracking-[-0.01em] text-ink">Nadia Putri</p>
                                <p className="text-xs text-ink-soft">Koordinator Sertifikasi</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section id="tanya-jawab" className="scroll-mt-24 py-20 sm:py-28">
                    <div className="mx-auto grid max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
                        <div className="reveal self-start">
                            <p className="text-sm font-medium text-brand">Tanya jawab</p>
                            <h2 className="mt-3 text-[34px] font-semibold leading-[1.06] tracking-[-0.04em] text-ink sm:text-[42px]">
                                Hal yang sering ditanyakan.
                            </h2>
                            <p className="mt-5 max-w-[320px] text-[15px] leading-relaxed text-ink-soft">
                                Belum menemukan jawabannya? Hubungi koordinator sertifikasi di sekolahmu atau kirim pesan
                                ke tim kami.
                            </p>
                            <a
                                href="mailto:halo@sertifikasi.sch.id"
                                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-dark"
                            >
                                halo@sertifikasi.sch.id <ArrowUpRight className="size-4" />
                            </a>
                        </div>

                        <div className="reveal border-t border-line">
                            {FAQS.map((item, index) => (
                                <FaqItem
                                    key={item.question}
                                    item={item}
                                    index={index}
                                    open={openFaq === index}
                                    onToggle={() => setOpenFaq((current) => (current === index ? -1 : index))}
                                />
                            ))}
                        </div>
                    </div>
                </section>

                {/* Closing CTA */}
                <section className="pb-20 sm:pb-28">
                    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
                        <div className="reveal relative overflow-hidden rounded-[34px] bg-mint px-6 py-12 text-brand-deep sm:rounded-[40px] sm:px-14 sm:py-16 lg:px-16">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-20 -top-24 size-[360px] rounded-full border border-brand-deep/10"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-6 -top-10 size-[270px] rounded-full border border-brand-deep/10"
                            />
                            <div className="relative flex flex-col justify-between gap-9 lg:flex-row lg:items-end">
                                <div className="max-w-[680px]">
                                    <p className="text-sm font-medium text-brand-dark/75">Mulai dari langkah pertama</p>
                                    <h2 className="mt-3 text-[36px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[54px]">
                                        Siap mencatat pencapaian berikutnya?
                                    </h2>
                                    <p className="mt-5 max-w-[520px] text-[15px] leading-relaxed text-brand-deep/70">
                                        Daftar sekarang, pilih skema, dan biarkan tim sertifikasi mendampingi setiap
                                        tahapnya hingga sertifikat terbit.
                                    </p>
                                </div>
                                <div className="flex shrink-0 flex-wrap items-center gap-3">
                                    <Link
                                        to={isAuthenticated ? '/panel' : '/daftar'}
                                        className={buttonStyles({ variant: 'dark', size: 'lg', className: 'px-6' })}
                                    >
                                        {isAuthenticated ? 'Buka ruang kerja' : 'Daftar sekarang'}
                                        <ArrowUpRight className="size-[18px]" />
                                    </Link>
                                    {!isAuthenticated && (
                                        <Link to="/masuk" className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
                                            Masuk
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-line bg-paper/60">
                <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
                    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.9fr]">
                        <div>
                            <Logo />
                            <p className="mt-4 max-w-[300px] text-sm leading-relaxed text-ink-soft">
                                Ruang kerja sertifikasi siswa yang rapi, transparan, dan siap mendampingi perjalanan
                                kompetensi dari sekolah hingga dunia kerja.
                            </p>
                        </div>

                        <div>
                            <p className="text-[13px] font-semibold text-ink">Jelajahi</p>
                            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                                {NAV_LINKS.map((link) => (
                                    <li key={link.href}>
                                        <a href={link.href} className="transition-colors hover:text-brand">
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <p className="text-[13px] font-semibold text-ink">Skema populer</p>
                            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                                {skemas.slice(0, 3).map((scheme) => (
                                    <li key={scheme.id}>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedScheme(scheme)}
                                            className="text-left transition-colors hover:text-brand"
                                        >
                                            {scheme.nama_skema}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <p className="text-[13px] font-semibold text-ink">Kontak</p>
                            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                                <li>
                                    <a href="mailto:halo@sertifikasi.sch.id" className="transition-colors hover:text-brand">
                                        halo@sertifikasi.sch.id
                                    </a>
                                </li>
                                <li>Banda Aceh, Indonesia</li>
                                <li>Senin–Jumat, 08.00–16.00 WIB</li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
                        <p>© 2026 Sertifikasi Siswa. Seluruh hak cipta dilindungi.</p>
                        <p>Dibangun untuk pendidikan vokasi Indonesia.</p>
                    </div>
                </div>
            </footer>

            {selectedScheme && (
                <Modal
                    title="Detail skema"
                    description="Ringkasan program dan peserta yang sedang menempuh skema ini."
                    onClose={() => setSelectedScheme(null)}
                    size="lg"
                    footer={
                        <>
                            <Button variant="secondary" onClick={() => setSelectedScheme(null)}>
                                Tutup
                            </Button>
                            <Link
                                to={
                                    isAuthenticated
                                        ? account?.role === 'admin'
                                            ? `/panel/peserta?skema=${selectedScheme.id}`
                                            : '/panel/skema'
                                        : `/daftar?skema=${selectedScheme.id}`
                                }
                                className={buttonStyles({ size: 'md' })}
                                onClick={() => setSelectedScheme(null)}
                            >
                                {isAuthenticated
                                    ? account?.role === 'admin'
                                        ? 'Lihat peserta skema'
                                        : 'Buka katalog skema'
                                    : 'Daftar skema ini'}
                                <ArrowUpRight className="size-4" />
                            </Link>
                        </>
                    }
                >
                    <div className="flex items-start gap-4">
                        <span
                            className={cn(
                                'grid size-12 shrink-0 place-items-center rounded-2xl',
                                categoryStyle(selectedScheme.kategori).iconBox,
                            )}
                        >
                            <SelectedIcon className="size-5" strokeWidth={1.8} />
                        </span>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge tone="neutral">{selectedScheme.kode_skema}</Badge>
                                <Badge className={categoryStyle(selectedScheme.kategori).chip}>
                                    {selectedScheme.kategori}
                                </Badge>
                            </div>
                            <h3 className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] text-ink">
                                {selectedScheme.nama_skema}
                            </h3>
                        </div>
                    </div>

                    <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">{selectedScheme.deskripsi}</p>

                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                            { label: 'Durasi', value: `${selectedScheme.durasi_jam} jam` },
                            { label: 'Mode', value: selectedScheme.mode },
                            { label: 'Kuota', value: `${selectedScheme.kuota} peserta` },
                            { label: 'Terdaftar', value: `${schemeCounts.get(selectedScheme.id) ?? 0} peserta` },
                        ].map((item) => (
                            <div key={item.label} className="rounded-2xl border border-line bg-paper px-4 py-3.5">
                                <p className="text-xs text-ink-soft">{item.label}</p>
                                <p className="mt-1 text-sm font-semibold tracking-[-0.01em] text-ink">{item.value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6">
                        <p className="text-sm font-semibold tracking-[-0.01em] text-ink">Peserta terdaftar</p>
                        {selectedParticipants.length > 0 ? (
                            <ul className="mt-3 divide-y divide-line-soft rounded-2xl border border-line bg-white">
                                {selectedParticipants.map((participant) => (
                                    <li key={participant.id} className="flex items-center justify-between gap-3 px-4 py-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <Avatar name={participant.nama} size="sm" />
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-ink">{participant.nama}</p>
                                                <p className="truncate text-xs text-ink-soft">{participant.asal_sekolah}</p>
                                            </div>
                                        </div>
                                        <StatusBadge status={participant.status} />
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-3 rounded-2xl border border-dashed border-line px-4 py-5 text-sm text-ink-soft">
                                Belum ada peserta pada skema ini. Jadilah yang pertama mendaftar.
                            </p>
                        )}
                    </div>
                </Modal>
            )}
        </div>
    );
}
