import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    ArrowLeftRight,
    BadgeCheck,
    Bell,
    CalendarDays,
    CheckCheck,
    ChevronDown,
    FileText,
    GraduationCap,
    LayoutDashboard,
    Layers3,
    LogOut,
    Menu,
    ShieldCheck,
    UserRound,
    Users,
    X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { Logo } from './Logo.jsx';
import { Avatar, Badge, IconButton, StatusBadge } from './ui.jsx';
import { useClickOutside } from '../lib/hooks.js';
import { cn, formatDate, relativeTime } from '../lib/utils.js';

const ADMIN_NAV = [
    { to: '/panel', label: 'Ringkasan', icon: LayoutDashboard, end: true },
    { to: '/panel/peserta', label: 'Peserta', icon: Users },
    { to: '/panel/skema', label: 'Skema', icon: Layers3 },
    { to: '/panel/profil', label: 'Profil', icon: UserRound },
];

const PESERTA_NAV = [
    { to: '/panel', label: 'Ringkasan', icon: LayoutDashboard, end: true },
    { to: '/panel/skema', label: 'Skema', icon: Layers3 },
    { to: '/panel/profil', label: 'Profil', icon: UserRound },
];

const CRUMBS = {
    '/panel': 'Ringkasan',
    '/panel/peserta': 'Peserta',
    '/panel/skema': 'Skema',
    '/panel/profil': 'Profil',
};

const NOTIF_TONES = {
    green: { icon: BadgeCheck, box: 'bg-brand-soft text-brand' },
    amber: { icon: FileText, box: 'bg-amber-soft text-amber' },
    blue: { icon: CalendarDays, box: 'bg-sky-soft text-sky' },
};

export default function AppShell() {
    const { account, quickLogin, notifications, unreadCount, markNotificationRead, markAllNotificationsRead, skemas, pesertas, statusMeta } =
        useApp();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [userOpen, setUserOpen] = useState(false);
    const notifRef = useRef(null);
    const userRef = useRef(null);

    useClickOutside(notifRef, () => setNotifOpen(false), notifOpen);
    useClickOutside(userRef, () => setUserOpen(false), userOpen);

    useEffect(() => {
        setSidebarOpen(false);
        setNotifOpen(false);
        setUserOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!sidebarOpen) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, [sidebarOpen]);

    if (!account) return null;

    const isAdmin = account.role === 'admin';
    const navItems = isAdmin ? ADMIN_NAV : PESERTA_NAV;
    const currentCrumb = CRUMBS[location.pathname] ?? 'Ringkasan';
    const today = formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    const myPeserta = !isAdmin ? pesertas.find((item) => item.id === account.pesertaId) : null;
    const myScheme = myPeserta ? skemas.find((item) => item.id === myPeserta.skema_id) : null;

    const verified = pesertas.filter((item) => item.status === 'Terverifikasi').length;
    const pending = pesertas.filter((item) => item.status === 'Menunggu berkas').length;
    const percent = pesertas.length ? Math.round((verified / pesertas.length) * 100) : 0;

    const handleSwitchRole = () => {
        const targetRole = isAdmin ? 'peserta' : 'admin';
        const result = quickLogin(targetRole);
        if (result.ok) {
            setUserOpen(false);
            navigate('/panel');
        }
    };

    const handleLogout = () => {
        setUserOpen(false);
        navigate('/keluar', { replace: true });
    };

    return (
        <div className="min-h-screen bg-canvas">
            {sidebarOpen && (
                <div
                    className="animate-overlay fixed inset-0 z-[55] bg-brand-deep/45 backdrop-blur-[2px] lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}

            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-[60] flex w-[264px] flex-col border-r border-line bg-white transition-transform duration-300 ease-out lg:translate-x-0',
                    sidebarOpen ? 'translate-x-0 shadow-float' : '-translate-x-full',
                )}
                aria-label="Navigasi ruang kerja"
            >
                <div className="flex h-[68px] items-center justify-between px-5">
                    <Link to="/" aria-label="Sertifikasi Siswa — Beranda" className="rounded-xl">
                        <Logo />
                    </Link>
                    <IconButton label="Tutup menu" onClick={() => setSidebarOpen(false)} className="lg:hidden">
                        <X className="size-[18px]" />
                    </IconButton>
                </div>

                <div className="flex-1 overflow-y-auto px-3 pt-3">
                    <p className="px-3 pb-2 text-xs font-medium text-ink-faint">Menu utama</p>
                    <nav className="space-y-1" aria-label="Menu ruang kerja">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                className={({ isActive }) =>
                                    cn(
                                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-150',
                                        isActive
                                            ? 'bg-brand text-white shadow-[0_8px_20px_-12px_rgba(15,92,67,0.7)]'
                                            : 'text-ink-soft hover:bg-canvas hover:text-ink',
                                    )
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <item.icon
                                            className={cn('size-[18px]', isActive ? 'text-white' : 'text-ink-faint')}
                                            strokeWidth={1.9}
                                        />
                                        {item.label}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="mt-6 px-3">
                        <div className="rounded-2xl border border-line-soft bg-canvas p-4">
                            {isAdmin ? (
                                <>
                                    <div className="flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-ink">
                                        <BadgeCheck className="size-4 text-brand" /> Verifikasi peserta
                                    </div>
                                    <p className="mt-3 text-sm text-ink-soft">
                                        <span className="tabular font-semibold text-ink">{verified}</span> dari{' '}
                                        <span className="tabular font-semibold text-ink">{pesertas.length}</span> peserta
                                        terverifikasi
                                    </p>
                                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
                                        <div
                                            className="h-full rounded-full bg-brand transition-[width] duration-500 ease-out"
                                            style={{ width: `${percent}%` }}
                                        />
                                    </div>
                                    <p className="mt-2.5 text-xs leading-relaxed text-ink-soft">
                                        {pending > 0
                                            ? `${pending} peserta masih menunggu kelengkapan berkas.`
                                            : 'Semua berkas peserta sudah lengkap.'}
                                    </p>
                                </>
                            ) : (
                                <>
                                    <div className="flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-ink">
                                        <GraduationCap className="size-4 text-brand" /> Status pendaftaran
                                    </div>
                                    {myPeserta ? (
                                        <>
                                            <div className="mt-3">
                                                <StatusBadge status={myPeserta.status} />
                                            </div>
                                            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                                                {statusMeta[myPeserta.status]?.description ??
                                                    'Pantau perkembangan pendaftaranmu di halaman ringkasan.'}
                                            </p>
                                            {myScheme && (
                                                <p className="mt-2.5 text-xs font-medium text-ink">{myScheme.nama_skema}</p>
                                            )}
                                        </>
                                    ) : (
                                        <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                                            Data pendaftaran belum tersedia. Lengkapi profil untuk memulai.
                                        </p>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="border-t border-line-soft px-5 py-4">
                    <div className="flex items-center gap-3">
                        <Avatar name={account.name} size="sm" />
                        <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold tracking-[-0.01em] text-ink">{account.name}</p>
                            <p className="text-xs text-ink-soft">{isAdmin ? 'Admin' : 'Peserta'}</p>
                        </div>
                    </div>
                </div>
            </aside>

            <div className="min-h-screen lg:pl-[264px]">
                <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-xl">
                    <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <IconButton label="Buka menu" onClick={() => setSidebarOpen(true)} className="lg:hidden">
                                <Menu className="size-5" />
                            </IconButton>
                            <div className="hidden items-center gap-2 text-sm sm:flex">
                                <span className="text-ink-faint">Ruang kerja</span>
                                <span className="text-ink-faint">/</span>
                                <span className="font-medium text-ink">{currentCrumb}</span>
                            </div>
                            <span className="truncate text-[15px] font-semibold tracking-[-0.02em] text-ink sm:hidden">
                                {currentCrumb}
                            </span>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2.5">
                            <p className="mr-2 hidden text-[13px] text-ink-soft xl:block">{today}</p>

                            <div className="relative" ref={notifRef}>
                                <button
                                    type="button"
                                    aria-label={`Notifikasi${unreadCount ? `, ${unreadCount} belum dibaca` : ''}`}
                                    aria-expanded={notifOpen}
                                    onClick={() => {
                                        setNotifOpen((value) => !value);
                                        setUserOpen(false);
                                    }}
                                    className={cn(
                                        'relative grid size-10 place-items-center rounded-full border transition-colors duration-150',
                                        notifOpen
                                            ? 'border-brand/30 bg-white text-brand'
                                            : 'border-line bg-white/80 text-ink-soft hover:border-[#CBD5CC] hover:text-ink',
                                    )}
                                >
                                    <Bell className="size-[18px]" strokeWidth={1.9} />
                                    {unreadCount > 0 && (
                                        <span className="absolute right-2 top-2 size-2 rounded-full bg-amber ring-2 ring-white" />
                                    )}
                                </button>

                                {notifOpen && (
                                    <div className="animate-menu absolute right-0 top-[calc(100%+10px)] z-50 w-[min(370px,calc(100vw-2rem))] overflow-hidden rounded-[24px] border border-line bg-white shadow-float">
                                        <div className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-3.5">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-semibold tracking-[-0.01em] text-ink">Notifikasi</p>
                                                {unreadCount > 0 && (
                                                    <Badge tone="amber" className="px-2 py-0.5 text-[11px]">
                                                        {unreadCount} baru
                                                    </Badge>
                                                )}
                                            </div>
                                            {unreadCount > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={markAllNotificationsRead}
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:text-brand-dark"
                                                >
                                                    <CheckCheck className="size-3.5" /> Tandai dibaca
                                                </button>
                                            )}
                                        </div>

                                        {notifications.length > 0 ? (
                                            <ul className="thin-scrollbar max-h-[360px] divide-y divide-line-soft overflow-y-auto">
                                                {notifications.map((item) => {
                                                    const tone = NOTIF_TONES[item.tone] ?? NOTIF_TONES.green;
                                                    const ToneIcon = tone.icon;
                                                    return (
                                                        <li key={item.id}>
                                                            <button
                                                                type="button"
                                                                onClick={() => markNotificationRead(item.id)}
                                                                className={cn(
                                                                    'flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-paper',
                                                                    !item.read && 'bg-brand-soft/25',
                                                                )}
                                                            >
                                                                <span
                                                                    className={cn(
                                                                        'mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl',
                                                                        tone.box,
                                                                    )}
                                                                >
                                                                    <ToneIcon className="size-4" strokeWidth={1.9} />
                                                                </span>
                                                                <span className="min-w-0 flex-1">
                                                                    <span className="flex items-start justify-between gap-3">
                                                                        <span className="text-[13px] font-semibold tracking-[-0.01em] text-ink">
                                                                            {item.title}
                                                                        </span>
                                                                        {!item.read && (
                                                                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber" />
                                                                        )}
                                                                    </span>
                                                                    <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
                                                                        {item.message}
                                                                    </span>
                                                                    <span className="mt-1.5 block text-[11px] text-ink-faint">
                                                                        {relativeTime(item.time)}
                                                                    </span>
                                                                </span>
                                                            </button>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        ) : (
                                            <p className="px-4 py-8 text-center text-sm text-ink-soft">
                                                Belum ada notifikasi baru untukmu.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="relative" ref={userRef}>
                                <button
                                    type="button"
                                    aria-expanded={userOpen}
                                    aria-haspopup="menu"
                                    onClick={() => {
                                        setUserOpen((value) => !value);
                                        setNotifOpen(false);
                                    }}
                                    className={cn(
                                        'flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 transition-colors duration-150 sm:pr-3',
                                        userOpen
                                            ? 'border-brand/30 bg-white'
                                            : 'border-line bg-white/80 hover:border-[#CBD5CC]',
                                    )}
                                >
                                    <Avatar name={account.name} size="sm" />
                                    <span className="hidden max-w-[120px] truncate text-left text-[13px] font-medium tracking-[-0.01em] text-ink sm:block">
                                        {account.name.split(' ')[0]}
                                    </span>
                                    <ChevronDown
                                        className={cn(
                                            'hidden size-3.5 text-ink-faint transition-transform duration-200 sm:block',
                                            userOpen && 'rotate-180',
                                        )}
                                    />
                                </button>

                                {userOpen && (
                                    <div
                                        role="menu"
                                        className="animate-menu absolute right-0 top-[calc(100%+10px)] z-50 w-[270px] overflow-hidden rounded-[24px] border border-line bg-white p-2 shadow-float"
                                    >
                                        <div className="flex items-center gap-3 px-2.5 py-2.5">
                                            <Avatar name={account.name} size="md" />
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold tracking-[-0.01em] text-ink">
                                                    {account.name}
                                                </p>
                                                <p className="truncate text-xs text-ink-soft">{account.email}</p>
                                            </div>
                                        </div>
                                        <div className="my-1.5 h-px bg-line-soft" />
                                        <Link
                                            to="/panel/profil"
                                            role="menuitem"
                                            onClick={() => setUserOpen(false)}
                                            className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-sm text-ink-soft transition-colors hover:bg-canvas hover:text-ink"
                                        >
                                            <UserRound className="size-4 text-ink-faint" /> Profil saya
                                        </Link>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={handleSwitchRole}
                                            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-sm text-ink-soft transition-colors hover:bg-canvas hover:text-ink"
                                        >
                                            <ArrowLeftRight className="size-4 text-ink-faint" />
                                            Tampilan {isAdmin ? 'peserta' : 'admin'}
                                        </button>
                                        <div className="my-1.5 h-px bg-line-soft" />
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-sm text-rose transition-colors hover:bg-rose-soft"
                                        >
                                            <LogOut className="size-4" /> Keluar
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-[1320px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
