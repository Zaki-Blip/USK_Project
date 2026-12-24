import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowUpRight,
    BadgeCheck,
    CalendarDays,
    ChevronRight,
    Clock,
    Clock3,
    Layers3,
    MapPin,
    Plus,
    TrendingUp,
    Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { Avatar, Badge, StatusBadge, buttonStyles } from '../components/ui.jsx';
import { usePageTitle } from '../lib/hooks.js';
import {
    categoryStyle,
    cn,
    formatDate,
    formatShortDate,
    lastMonths,
    monthKey,
    parseLocalDate,
} from '../lib/utils.js';

function greetingForNow() {
    const hour = new Date().getHours();
    if (hour < 11) return 'Selamat pagi';
    if (hour < 15) return 'Selamat siang';
    if (hour < 18) return 'Selamat sore';
    return 'Selamat malam';
}

function smoothLinePath(points) {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i += 1) {
        const p0 = points[i - 1] ?? points[i];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2] ?? p2;
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return path;
}

function RegistrationChart({ pesertas }) {
    const data = useMemo(() => {
        const months = lastMonths(6);
        const map = new Map(months.map((month) => [month.key, 0]));
        pesertas.forEach((item) => {
            const key = monthKey(item.tanggal_daftar);
            if (map.has(key)) map.set(key, map.get(key) + 1);
        });
        return months.map((month) => ({ ...month, value: map.get(month.key) ?? 0 }));
    }, [pesertas]);

    const [active, setActive] = useState(data.length - 1);
    const activeIndex = Math.min(Math.max(active, 0), data.length - 1);

    const width = 640;
    const height = 250;
    const padLeft = 30;
    const padRight = 12;
    const padTop = 22;
    const padBottom = 34;
    const maxValue = Math.max(4, Math.ceil(Math.max(...data.map((item) => item.value), 1) / 2) * 2);
    const stepX = (width - padLeft - padRight) / Math.max(1, data.length - 1);

    const points = data.map((item, index) => ({
        ...item,
        x: padLeft + index * stepX,
        y: padTop + (1 - item.value / maxValue) * (height - padTop - padBottom),
    }));

    const linePath = smoothLinePath(points);
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padBottom} L ${points[0].x} ${height - padBottom} Z`;
    const activePoint = points[activeIndex];
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const thisMonth = data[data.length - 1]?.value ?? 0;

    return (
        <div className="flex h-full flex-col rounded-[28px] border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                    <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Tren pendaftaran</h2>
                    <p className="mt-1 text-[13px] text-ink-soft">Peserta baru dalam enam bulan terakhir</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-dark">
                        <TrendingUp className="size-3.5" /> +{thisMonth} bulan ini
                    </span>
                    <span className="hidden rounded-full border border-line bg-paper px-3 py-1 text-xs text-ink-soft md:inline-flex md:items-center md:gap-1.5">
                        <span>{activePoint.longLabel}</span>
                        <span className="font-semibold text-ink">{activePoint.value} peserta</span>
                    </span>
                </div>
            </div>

            <div className="mt-5 flex-1">
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="h-auto w-full overflow-visible"
                    role="img"
                    aria-label={`Grafik pendaftaran enam bulan terakhir, total ${total} peserta, bulan terakhir ${thisMonth} peserta.`}
                >
                    <defs>
                        <linearGradient id="registration-area" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0f5c43" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#0f5c43" stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    {[1, 0.5, 0].map((fraction) => {
                        const y = padTop + (1 - fraction) * (height - padTop - padBottom);
                        return (
                            <g key={fraction}>
                                <line
                                    x1={padLeft}
                                    x2={width - padRight}
                                    y1={y}
                                    y2={y}
                                    stroke="#e7ece6"
                                    strokeDasharray={fraction === 0 ? undefined : '3 5'}
                                />
                                <text x={padLeft - 8} y={y + 3.5} textAnchor="end" fontSize="10" fill="#88938c">
                                    {Math.round(maxValue * fraction)}
                                </text>
                            </g>
                        );
                    })}

                    <path d={areaPath} fill="url(#registration-area)" />
                    <path
                        d={linePath}
                        fill="none"
                        stroke="#0f5c43"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {activePoint && (
                        <g>
                            <line
                                x1={activePoint.x}
                                x2={activePoint.x}
                                y1={activePoint.y}
                                y2={height - padBottom}
                                stroke="#0f5c43"
                                strokeOpacity="0.2"
                                strokeDasharray="3 4"
                            />
                            <circle cx={activePoint.x} cy={activePoint.y} r="7" fill="#cbed83" fillOpacity="0.55" />
                            <circle cx={activePoint.x} cy={activePoint.y} r="4" fill="#ffffff" stroke="#0f5c43" strokeWidth="2.5" />
                        </g>
                    )}

                    {points.map((point, index) => (
                        <g key={point.key}>
                            <text
                                x={point.x}
                                y={height - 10}
                                textAnchor="middle"
                                fontSize="11"
                                fontWeight={index === activeIndex ? 600 : 400}
                                fill={index === activeIndex ? '#121915' : '#88938c'}
                            >
                                {point.label}
                            </text>
                            <rect
                                x={point.x - stepX / 2}
                                y={padTop - 10}
                                width={Math.max(stepX, 34)}
                                height={height - padTop - padBottom + 32}
                                fill="transparent"
                                tabIndex={0}
                                role="button"
                                aria-label={`${point.longLabel}: ${point.value} peserta`}
                                onMouseEnter={() => setActive(index)}
                                onFocus={() => setActive(index)}
                                className="cursor-default outline-none"
                            />
                        </g>
                    ))}
                </svg>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line-soft pt-4 text-xs text-ink-soft">
                <span>
                    Total <span className="font-semibold text-ink">{total} peserta</span> dalam 6 bulan
                </span>
                <span className="hidden sm:inline">
                    Rata-rata <span className="font-semibold text-ink">{(total / data.length).toFixed(1)}</span> peserta per
                    bulan
                </span>
            </div>
        </div>
    );
}

function SchemeDistribution({ skemas, pesertas }) {
    const rows = useMemo(() => {
        const map = new Map(skemas.map((scheme) => [scheme.id, 0]));
        pesertas.forEach((item) => {
            if (map.has(item.skema_id)) map.set(item.skema_id, map.get(item.skema_id) + 1);
        });
        const total = pesertas.length || 1;
        return skemas
            .map((scheme) => ({
                ...scheme,
                count: map.get(scheme.id) ?? 0,
                percent: Math.round(((map.get(scheme.id) ?? 0) / total) * 100),
            }))
            .sort((a, b) => b.count - a.count);
    }, [pesertas, skemas]);

    return (
        <div className="flex h-full flex-col rounded-[28px] border border-line bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Sebaran peserta</h2>
                    <p className="mt-1 text-[13px] text-ink-soft">Berdasarkan skema sertifikasi</p>
                </div>
                <span className="grid size-9 place-items-center rounded-full bg-canvas text-ink-soft">
                    <Layers3 className="size-4" strokeWidth={1.9} />
                </span>
            </div>

            <div className="mt-6 flex-1 space-y-5">
                {rows.map((scheme) => {
                    const style = categoryStyle(scheme.kategori);
                    return (
                        <div key={scheme.id}>
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-2">
                                    <span className={cn('size-1.5 shrink-0 rounded-full', style.dot)} />
                                    <p className="truncate text-[13px] font-medium text-ink">{scheme.nama_skema}</p>
                                </div>
                                <p className="shrink-0 text-xs text-ink-soft">
                                    <span className="tabular font-semibold text-ink">{scheme.count}</span> · {scheme.percent}%
                                </p>
                            </div>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-soft">
                                <div
                                    className={cn('h-full rounded-full transition-[width] duration-500 ease-out', style.bar)}
                                    style={{ width: `${scheme.percent}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-line-soft pt-4 text-xs text-ink-soft">
                <span>{skemas.length} skema aktif</span>
                <Link to="/panel/skema" className="inline-flex items-center gap-1 font-medium text-brand hover:text-brand-dark">
                    Kelola skema <ArrowUpRight className="size-3.5" />
                </Link>
            </div>
        </div>
    );
}

export default function AdminDashboard() {
    usePageTitle('Ringkasan');
    const navigate = useNavigate();
    const { account, skemas, pesertas, agendas } = useApp();

    const summary = useMemo(() => {
        const nowKey = monthKey(new Date());
        const verified = pesertas.filter((item) => item.status === 'Terverifikasi').length;
        const inReview = pesertas.filter((item) => item.status === 'Dalam verifikasi').length;
        const pending = pesertas.filter((item) => item.status === 'Menunggu berkas').length;
        const newThisMonth = pesertas.filter((item) => monthKey(item.tanggal_daftar) === nowKey).length;
        const percent = pesertas.length ? Math.round((verified / pesertas.length) * 100) : 0;
        return { verified, inReview, pending, newThisMonth, percent };
    }, [pesertas]);

    const recent = useMemo(() => {
        return [...pesertas]
            .sort((a, b) => (parseLocalDate(b.tanggal_daftar)?.getTime() ?? 0) - (parseLocalDate(a.tanggal_daftar)?.getTime() ?? 0))
            .slice(0, 5);
    }, [pesertas]);

    const schemeById = useMemo(() => new Map(skemas.map((item) => [item.id, item])), [skemas]);

    const upcomingAgendas = useMemo(() => {
        return [...agendas]
            .sort((a, b) => (parseLocalDate(a.tanggal)?.getTime() ?? 0) - (parseLocalDate(b.tanggal)?.getTime() ?? 0))
            .slice(0, 4);
    }, [agendas]);

    const firstName = account?.name?.split(' ')[0] ?? 'Admin';

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[32px]">
                        {greetingForNow()}, {firstName}.
                    </h1>
                    <p className="mt-1.5 text-[14.5px] text-ink-soft">
                        Berikut ringkasan sertifikasi siswa yang perlu kamu ketahui hari ini.
                    </p>
                </div>
                <Link to="/panel/peserta?tambah=1" className={buttonStyles({ size: 'md' })}>
                    <Plus className="size-4" /> Tambah peserta
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="relative overflow-hidden rounded-[28px] bg-brand-deep p-5 text-white sm:p-6">
                    <div aria-hidden="true" className="fine-grid pointer-events-none absolute inset-0 opacity-50" />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(closest-side,rgba(203,237,131,0.3),rgba(203,237,131,0))]"
                    />
                    <div className="relative flex items-start justify-between">
                        <p className="text-[13px] text-white/65">Total peserta</p>
                        <span className="grid size-9 place-items-center rounded-full bg-white/10 text-mint">
                            <Users className="size-4" strokeWidth={1.9} />
                        </span>
                    </div>
                    <p className="tabular relative mt-6 text-[46px] font-semibold leading-none tracking-[-0.05em]">
                        {pesertas.length}
                    </p>
                    <div className="relative mt-5 flex items-center justify-between gap-3">
                        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-mint">
                            +{summary.newThisMonth} bulan ini
                        </span>
                        <span className="text-xs text-white/55">Semua skema</span>
                    </div>
                </div>

                <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between">
                        <p className="text-[13px] text-ink-soft">Terverifikasi</p>
                        <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-brand">
                            <BadgeCheck className="size-4" strokeWidth={1.9} />
                        </span>
                    </div>
                    <p className="tabular mt-6 text-[42px] font-semibold leading-none tracking-[-0.05em] text-ink">
                        {summary.verified}
                    </p>
                    <div className="mt-5">
                        <div className="h-1.5 overflow-hidden rounded-full bg-line-soft">
                            <div
                                className="h-full rounded-full bg-brand transition-[width] duration-500 ease-out"
                                style={{ width: `${summary.percent}%` }}
                            />
                        </div>
                        <p className="mt-2.5 text-xs text-ink-soft">
                            <span className="font-semibold text-ink">{summary.percent}%</span> dari total peserta
                        </p>
                    </div>
                </div>

                <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between">
                        <p className="text-[13px] text-ink-soft">Dalam verifikasi</p>
                        <span className="grid size-9 place-items-center rounded-full bg-sky-soft text-sky">
                            <Clock3 className="size-4" strokeWidth={1.9} />
                        </span>
                    </div>
                    <p className="tabular mt-6 text-[42px] font-semibold leading-none tracking-[-0.05em] text-ink">
                        {summary.inReview}
                    </p>
                    <p className="mt-5 text-xs leading-relaxed text-ink-soft">
                        Berkas sedang ditinjau tim verifikasi.
                    </p>
                </div>

                <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between">
                        <p className="text-[13px] text-ink-soft">Skema aktif</p>
                        <span className="grid size-9 place-items-center rounded-full bg-amber-soft text-amber">
                            <Layers3 className="size-4" strokeWidth={1.9} />
                        </span>
                    </div>
                    <p className="tabular mt-6 text-[42px] font-semibold leading-none tracking-[-0.05em] text-ink">
                        {skemas.length}
                    </p>
                    <p className="mt-5 text-xs leading-relaxed text-ink-soft">
                        {summary.pending} peserta menunggu kelengkapan berkas.
                    </p>
                </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
                <RegistrationChart pesertas={pesertas} />
                <SchemeDistribution skemas={skemas} pesertas={pesertas} />
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
                <div className="overflow-hidden rounded-[28px] border border-line bg-white">
                    <div className="flex items-center justify-between gap-4 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
                        <div>
                            <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Peserta terbaru</h2>
                            <p className="mt-1 text-[13px] text-ink-soft">Lima pendaftaran terakhir</p>
                        </div>
                        <Link
                            to="/panel/peserta"
                            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark"
                        >
                            Lihat semua <ChevronRight className="size-4" />
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[620px] text-left">
                            <thead>
                                <tr className="border-y border-line-soft bg-paper/60 text-xs text-ink-soft">
                                    <th className="px-5 py-3 font-medium sm:px-6">Peserta</th>
                                    <th className="px-4 py-3 font-medium">Skema</th>
                                    <th className="px-4 py-3 font-medium">Tanggal</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="w-10 px-4 py-3" aria-label="Buka detail" />
                                </tr>
                            </thead>
                            <tbody>
                                {recent.map((participant) => {
                                    const scheme = schemeById.get(participant.skema_id);
                                    const detailUrl = `/panel/peserta?detail=${participant.id}`;
                                    return (
                                        <tr
                                            key={participant.id}
                                            onClick={() => navigate(detailUrl)}
                                            className="cursor-pointer border-b border-line-soft transition-colors duration-150 last:border-b-0 hover:bg-paper/70"
                                        >
                                            <td className="px-5 py-3.5 sm:px-6">
                                                <div className="flex items-center gap-3">
                                                    <Avatar name={participant.nama} size="sm" />
                                                    <div className="min-w-0">
                                                        <Link
                                                            to={detailUrl}
                                                            onClick={(event) => event.stopPropagation()}
                                                            className="block truncate text-[13.5px] font-semibold tracking-[-0.01em] text-ink hover:text-brand"
                                                        >
                                                            {participant.nama}
                                                        </Link>
                                                        <p className="truncate text-xs text-ink-soft">{participant.asal_sekolah}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="max-w-[190px] truncate text-[13px] font-medium text-ink">
                                                    {scheme?.nama_skema ?? '—'}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-ink-soft">{scheme?.kode_skema ?? '—'}</p>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-ink-soft">
                                                {formatShortDate(participant.tanggal_daftar)}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={participant.status} />
                                            </td>
                                            <td className="px-4 py-3.5 text-ink-faint">
                                                <ChevronRight className="size-4" />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Agenda asesmen</h2>
                            <p className="mt-1 text-[13px] text-ink-soft">Jadwal terdekat yang akan datang</p>
                        </div>
                        <span className="grid size-9 place-items-center rounded-full bg-canvas text-ink-soft">
                            <CalendarDays className="size-4" strokeWidth={1.9} />
                        </span>
                    </div>

                    <div className="mt-5">
                        {upcomingAgendas.map((agenda, index) => {
                            const date = parseLocalDate(agenda.tanggal);
                            const month = date ? new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date) : '';
                            const day = date ? new Intl.DateTimeFormat('id-ID', { day: 'numeric' }).format(date) : '';
                            const scheme = schemeById.get(agenda.skema_id);
                            return (
                                <div
                                    key={agenda.id}
                                    className={cn(
                                        'flex gap-4 border-b border-line-soft py-4 first:pt-1',
                                        index === upcomingAgendas.length - 1 && 'border-b-0 pb-0',
                                    )}
                                >
                                    <div className="flex h-[60px] w-[54px] shrink-0 flex-col items-center justify-center rounded-2xl bg-canvas">
                                        <span className="text-[10px] font-medium uppercase tracking-wide text-ink-soft">
                                            {month}
                                        </span>
                                        <span className="tabular text-xl font-semibold leading-tight tracking-[-0.03em] text-ink">
                                            {day}
                                        </span>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
                                            {agenda.judul}
                                        </p>
                                        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
                                            <span className="inline-flex items-center gap-1.5">
                                                <Clock className="size-3.5" /> {agenda.waktu}
                                            </span>
                                            <span>{scheme?.kode_skema ?? agenda.mode}</span>
                                        </p>
                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
                                            <MapPin className="size-3.5 shrink-0" /> {agenda.lokasi}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <Link
                        to="/panel/skema"
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark"
                    >
                        Lihat semua skema <ArrowUpRight className="size-4" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
