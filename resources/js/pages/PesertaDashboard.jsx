import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    Briefcase,
    CalendarDays,
    Calculator,
    Check,
    Circle,
    Clock,
    Code2,
    Download,
    GraduationCap,
    Layers3,
    Mail,
    MapPin,
    Megaphone,
    Network,
    Palette,
    Pencil,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { Avatar, Badge, StatusBadge, buttonStyles } from '../components/ui.jsx';
import { usePageTitle } from '../lib/hooks.js';
import {
    categoryStyle,
    cn,
    downloadFile,
    formatDate,
    formatShortDate,
    parseLocalDate,
} from '../lib/utils.js';

const SCHEME_ICONS = {
    code: Code2,
    palette: Palette,
    network: Network,
    briefcase: Briefcase,
    calculator: Calculator,
    megaphone: Megaphone,
};

const STATUS_COPY = {
    'Menunggu berkas': {
        title: 'Lengkapi berkas pendaftaranmu.',
        description:
            'Tim verifikasi membutuhkan data diri dan dokumen pendukung sebelum proses asesmen dimulai. Perbarui profilmu bila ada data yang belum terisi.',
    },
    'Dalam verifikasi': {
        title: 'Berkasmu sedang ditinjau.',
        description:
            'Tim verifikasi sedang memeriksa kelengkapan data. Proses ini biasanya selesai dalam 1–2 hari kerja dan status akan diperbarui di halaman ini.',
    },
    Terverifikasi: {
        title: 'Kompetensimu sudah terverifikasi.',
        description:
            'Seluruh berkas telah diperiksa dan dinyatakan lengkap. Sertifikat digitalmu sudah terbit dan dapat diunduh kapan saja.',
    },
};

const DOCUMENTS = ['Kartu pelajar atau KTP', 'Pas foto 3 × 4', 'Transkrip nilai terakhir', 'Surat keterangan sekolah'];

function addDays(value, days) {
    const date = parseLocalDate(value);
    if (!date) return null;
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
}

export default function PesertaDashboard() {
    usePageTitle('Ringkasan');
    const { account, pesertas, skemas, agendas, notify } = useApp();

    const myPeserta = useMemo(() => {
        return (
            pesertas.find((item) => item.id === account?.pesertaId) ??
            pesertas.find((item) => item.email?.toLowerCase() === account?.email?.toLowerCase()) ??
            null
        );
    }, [account, pesertas]);

    const scheme = useMemo(
        () => skemas.find((item) => item.id === myPeserta?.skema_id) ?? null,
        [myPeserta, skemas],
    );

    const agenda = useMemo(() => {
        if (!scheme) return agendas[0] ?? null;
        return agendas.find((item) => item.skema_id === scheme.id) ?? agendas[0] ?? null;
    }, [agendas, scheme]);

    const recommended = useMemo(() => {
        if (!scheme) return skemas.slice(0, 2);
        const sameCategory = skemas.filter((item) => item.kategori === scheme.kategori && item.id !== scheme.id);
        const others = skemas.filter((item) => item.kategori !== scheme.kategori && item.id !== scheme.id);
        return [...sameCategory, ...others].slice(0, 2);
    }, [scheme, skemas]);

    if (!myPeserta) {
        return (
            <div className="rounded-[28px] border border-line bg-white p-8 text-center">
                <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
                    <GraduationCap className="size-6" />
                </div>
                <h1 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-ink">Data peserta belum tersedia.</h1>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                    Akunmu sudah aktif, tetapi data pendaftaran belum terhubung. Buka halaman profil untuk melengkapi
                    informasi atau hubungi koordinator sertifikasi di sekolahmu.
                </p>
                <Link to="/panel/profil" className={buttonStyles({ size: 'md', className: 'mt-5' })}>
                    Lengkapi profil <ArrowRight className="size-4" />
                </Link>
            </div>
        );
    }

    const status = myPeserta.status;
    const copy = STATUS_COPY[status] ?? STATUS_COPY['Menunggu berkas'];
    const isVerified = status === 'Terverifikasi';
    const isReview = status === 'Dalam verifikasi';
    const SchemeIcon = SCHEME_ICONS[scheme?.icon] ?? Code2;
    const style = categoryStyle(scheme?.kategori);
    const firstName = account?.name?.split(' ')[0] ?? myPeserta.nama.split(' ')[0];

    const steps = [
        {
            title: 'Pendaftaran',
            description: 'Akun dan skema dipilih',
            state: 'done',
        },
        {
            title: 'Verifikasi berkas',
            description: isVerified ? 'Berkas lengkap dan sah' : isReview ? 'Sedang ditinjau tim' : 'Menunggu kelengkapan',
            state: isVerified ? 'done' : 'current',
        },
        {
            title: 'Asesmen',
            description: isVerified ? 'Kompetensi terverifikasi' : 'Setelah verifikasi berkas',
            state: isVerified ? 'done' : 'upcoming',
        },
        {
            title: 'Sertifikat',
            description: isVerified ? 'Siap diunduh' : 'Terbit setelah asesmen',
            state: isVerified ? 'done' : 'upcoming',
        },
    ];

    const fields = [
        { label: 'NIK', value: myPeserta.nik, span: false },
        { label: 'Email', value: myPeserta.email, span: false },
        { label: 'Nomor HP', value: myPeserta.no_hp, span: false },
        { label: 'Asal sekolah', value: myPeserta.asal_sekolah, span: false },
        { label: 'Alamat', value: myPeserta.alamat, span: true },
    ];
    const filled = fields.filter((item) => item.value && String(item.value).trim().length > 0).length;
    const completeness = Math.round((filled / fields.length) * 100);

    const issuedDate = addDays(myPeserta.tanggal_daftar, 14);
    const doneDocuments = isVerified ? 4 : isReview ? 3 : 2;

    const handleDownloadReceipt = () => {
        const content = [
            'BUKTI PENDAFTARAN SERTIFIKASI SISWA',
            '====================================',
            `Nomor peserta : ${myPeserta.id}`,
            `Nama          : ${myPeserta.nama}`,
            `NIK           : ${myPeserta.nik || '-'}`,
            `Email         : ${myPeserta.email}`,
            `Asal sekolah  : ${myPeserta.asal_sekolah || '-'}`,
            `Skema         : ${scheme ? `${scheme.nama_skema} (${scheme.kode_skema})` : '-'}`,
            `Tanggal daftar: ${formatDate(myPeserta.tanggal_daftar)}`,
            `Status        : ${status}`,
            '',
            'Dokumen ini dihasilkan dari ruang kerja Sertifikasi Siswa.',
        ].join('\n');
        downloadFile(`bukti-pendaftaran-${myPeserta.id}.txt`, content);
        notify('Bukti pendaftaran berhasil diunduh.', 'success');
    };

    const handleDownloadCertificate = () => {
        const content = [
            'SERTIFIKAT KOMPETENSI',
            'Sertifikasi Siswa',
            '====================================',
            `Diberikan kepada : ${myPeserta.nama}`,
            `Nomor peserta    : ${myPeserta.id}`,
            `Skema            : ${scheme?.nama_skema ?? '-'}`,
            `Kode skema       : ${scheme?.kode_skema ?? '-'}`,
            `Tanggal terbit   : ${issuedDate ? formatDate(issuedDate) : '-'}`,
            `Status           : ${status}`,
            '',
            'Sertifikat ini menyatakan bahwa pemilik telah memenuhi standar kompetensi',
            'yang ditetapkan untuk skema di atas.',
            '',
            'Koordinator Sertifikasi: Nadia Putri',
        ].join('\n');
        downloadFile(`sertifikat-${myPeserta.id}.txt`, content);
        notify('Sertifikat digital berhasil diunduh.', 'success');
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[32px]">
                        Halo, {firstName}.
                    </h1>
                    <p className="mt-1.5 text-[14.5px] text-ink-soft">
                        Pantau perjalanan sertifikasi dan kelengkapan datamu di satu tempat.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <Link to="/panel/profil" className={buttonStyles({ variant: 'secondary', size: 'md' })}>
                        <Pencil className="size-4" /> Edit profil
                    </Link>
                    <button
                        type="button"
                        onClick={handleDownloadReceipt}
                        className={buttonStyles({ size: 'md' })}
                    >
                        <Download className="size-4" /> Unduh bukti
                    </button>
                </div>
            </div>

            <section className="relative overflow-hidden rounded-[32px] bg-brand-deep p-6 text-white sm:p-8">
                <div aria-hidden="true" className="fine-grid pointer-events-none absolute inset-0 opacity-45" />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 -top-28 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(203,237,131,0.26),rgba(203,237,131,0))]"
                />

                <div className="relative grid gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <p className="text-xs font-medium text-white/55">Status pendaftaran</p>
                            <span className="text-white/25">·</span>
                            <p className="text-xs text-white/70">Nomor {myPeserta.id}</p>
                        </div>
                        <div className="mt-3">
                            <StatusBadge status={status} />
                        </div>
                        <h2 className="mt-5 max-w-[520px] text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] sm:text-[36px]">
                            {copy.title}
                        </h2>
                        <p className="mt-4 max-w-[540px] text-[14.5px] leading-relaxed text-white/65">
                            {copy.description}
                        </p>
                        <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/50">
                            <span>Terdaftar {formatDate(myPeserta.tanggal_daftar)}</span>
                            <span>{myPeserta.asal_sekolah || 'Asal sekolah belum diisi'}</span>
                        </p>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/[0.06] p-5 backdrop-blur-sm">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-xs font-medium text-white/60">Skema yang diikuti</p>
                            {scheme && (
                                <span className="rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white/75">
                                    {scheme.kode_skema}
                                </span>
                            )}
                        </div>
                        {scheme ? (
                            <>
                                <div className="mt-4 flex items-start gap-3.5">
                                    <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', style.iconBox)}>
                                        <SchemeIcon className="size-5" strokeWidth={1.8} />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-[18px] font-semibold leading-snug tracking-[-0.025em]">
                                            {scheme.nama_skema}
                                        </p>
                                        <p className="mt-1 text-xs text-white/55">{scheme.kategori}</p>
                                    </div>
                                </div>
                                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/65">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock className="size-3.5" /> {scheme.durasi_jam} jam
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Layers3 className="size-3.5" /> {scheme.mode}
                                    </span>
                                </div>
                                <Link
                                    to="/panel/skema"
                                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-mint transition-colors hover:text-white"
                                >
                                    Lihat katalog skema <ArrowUpRight className="size-4" />
                                </Link>
                            </>
                        ) : (
                            <p className="mt-4 text-sm text-white/65">Skema belum dipilih. Buka halaman skema untuk melihat pilihan.</p>
                        )}
                    </div>
                </div>

                <div className="relative mt-9 grid gap-4 border-t border-white/10 pt-7 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step, index) => (
                        <div key={step.title} className="relative flex gap-3 sm:block">
                            <div className="flex flex-col items-center sm:flex-row sm:gap-3">
                                <span
                                    className={cn(
                                        'grid size-8 shrink-0 place-items-center rounded-full border text-[11px]',
                                        step.state === 'done' && 'border-mint bg-mint text-brand-deep',
                                        step.state === 'current' && 'border-mint bg-mint/10 text-mint',
                                        step.state === 'upcoming' && 'border-white/15 bg-white/[0.04] text-white/35',
                                    )}
                                >
                                    {step.state === 'done' ? (
                                        <Check className="size-4" strokeWidth={2.6} />
                                    ) : step.state === 'current' ? (
                                        <Clock className="size-4" />
                                    ) : (
                                        <Circle className="size-3.5" />
                                    )}
                                </span>
                                <span className="text-[11px] font-medium tabular text-white/35 sm:hidden">
                                    Tahap {index + 1}
                                </span>
                            </div>
                            <div className="pb-1 sm:mt-3">
                                <p
                                    className={cn(
                                        'text-sm font-semibold tracking-[-0.01em]',
                                        step.state === 'upcoming' ? 'text-white/50' : 'text-white',
                                    )}
                                >
                                    {step.title}
                                </p>
                                <p
                                    className={cn(
                                        'mt-1 text-xs leading-relaxed',
                                        step.state === 'current'
                                            ? 'text-mint/85'
                                            : step.state === 'upcoming'
                                              ? 'text-white/35'
                                              : 'text-white/55',
                                    )}
                                >
                                    {step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="grid gap-4 xl:grid-cols-[1.12fr_0.88fr]">
                <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Data diri</h2>
                            <p className="mt-1 text-[13px] text-ink-soft">Informasi yang tercatat pada pendaftaranmu</p>
                        </div>
                        <Link
                            to="/panel/profil"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark"
                        >
                            <Pencil className="size-3.5" /> Ubah
                        </Link>
                    </div>

                    <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                        {fields.map((item) => (
                            <div key={item.label} className={cn(item.span && 'sm:col-span-2')}>
                                <dt className="text-xs text-ink-soft">{item.label}</dt>
                                <dd className="mt-1.5 text-[14.5px] font-medium leading-snug tracking-[-0.01em] text-ink">
                                    {item.value ? (
                                        item.value
                                    ) : (
                                        <span className="font-normal text-ink-faint">Belum diisi</span>
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-7 border-t border-line-soft pt-5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-ink-soft">Kelengkapan data diri</span>
                            <span className="font-semibold text-ink">{completeness}%</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-soft">
                            <div
                                className={cn(
                                    'h-full rounded-full transition-[width] duration-500 ease-out',
                                    completeness === 100 ? 'bg-brand' : completeness >= 60 ? 'bg-[#6C9A82]' : 'bg-amber',
                                )}
                                style={{ width: `${completeness}%` }}
                            />
                        </div>
                        {completeness < 100 && (
                            <p className="mt-2.5 text-xs leading-relaxed text-ink-soft">
                                Lengkapi data yang belum terisi agar proses verifikasi berjalan lebih cepat.
                            </p>
                        )}
                    </div>
                </div>

                <div className="space-y-4">
                    {isVerified ? (
                        <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Sertifikat digital</h2>
                                    <p className="mt-1 text-[13px] text-ink-soft">Siap dibagikan dan diverifikasi</p>
                                </div>
                                <Badge tone="green" dot>
                                    Terbit
                                </Badge>
                            </div>

                            <div className="paper-lines relative mt-5 overflow-hidden rounded-[22px] border border-brand/15 bg-paper px-5 py-6 text-center">
                                <span className="mx-auto grid size-10 place-items-center rounded-full bg-brand-soft text-brand">
                                    <BadgeCheck className="size-5" strokeWidth={1.8} />
                                </span>
                                <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.2em] text-ink-faint">
                                    Sertifikat Kompetensi
                                </p>
                                <p className="mt-2 font-serif text-[32px] italic leading-tight text-brand-deep">
                                    {myPeserta.nama}
                                </p>
                                <p className="mt-1.5 text-sm font-semibold tracking-[-0.01em] text-ink">
                                    {scheme?.nama_skema}
                                </p>
                                <p className="mt-1 text-xs text-ink-soft">
                                    {scheme?.kode_skema} · Terbit {issuedDate ? formatShortDate(issuedDate) : '—'}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleDownloadCertificate}
                                className={buttonStyles({ size: 'md', className: 'mt-4 w-full' })}
                            >
                                <Download className="size-4" /> Unduh sertifikat
                            </button>
                        </div>
                    ) : (
                        <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Jadwal asesmen</h2>
                                    <p className="mt-1 text-[13px] text-ink-soft">Agenda terdekat untuk skemamu</p>
                                </div>
                                <span className="grid size-9 place-items-center rounded-full bg-canvas text-ink-soft">
                                    <CalendarDays className="size-4" strokeWidth={1.9} />
                                </span>
                            </div>

                            {agenda ? (
                                <>
                                    <div className="mt-5 flex gap-4 rounded-2xl border border-line-soft bg-paper p-4">
                                        <div className="flex h-[66px] w-[58px] shrink-0 flex-col items-center justify-center rounded-2xl bg-white shadow-[0_1px_0_rgba(18,25,21,0.04)]">
                                            <span className="text-[10px] font-medium uppercase tracking-wide text-ink-soft">
                                                {parseLocalDate(agenda.tanggal)
                                                    ? new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(
                                                          parseLocalDate(agenda.tanggal),
                                                      )
                                                    : ''}
                                            </span>
                                            <span className="tabular text-2xl font-semibold leading-tight tracking-[-0.03em] text-ink">
                                                {parseLocalDate(agenda.tanggal)
                                                    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric' }).format(
                                                          parseLocalDate(agenda.tanggal),
                                                      )
                                                    : ''}
                                            </span>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[14.5px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                                                {agenda.judul}
                                            </p>
                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
                                                <Clock className="size-3.5" /> {agenda.waktu} · {agenda.mode}
                                            </p>
                                            <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
                                                <MapPin className="size-3.5" /> {agenda.lokasi}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="mt-4 text-xs leading-relaxed text-ink-soft">
                                        Hadir 15 menit lebih awal dan bawa kartu identitas. Jadwal dapat menyesuaikan hasil
                                        verifikasi berkas.
                                    </p>
                                </>
                            ) : (
                                <p className="mt-5 rounded-2xl border border-dashed border-line px-4 py-5 text-sm leading-relaxed text-ink-soft">
                                    Jadwal asesmen akan diumumkan setelah verifikasi berkas selesai.
                                </p>
                            )}
                        </div>
                    )}

                    <div className="flex items-start gap-3.5 rounded-[28px] border border-line bg-white p-5 sm:p-6">
                        <Avatar name="Nadia Putri" size="md" />
                        <div className="min-w-0">
                            <p className="text-sm font-semibold tracking-[-0.01em] text-ink">Butuh bantuan?</p>
                            <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                                Hubungi koordinator sertifikasi di sekolahmu untuk pertanyaan seputar berkas dan jadwal
                                asesmen.
                            </p>
                            <a
                                href="mailto:halo@sertifikasi.sch.id"
                                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark"
                            >
                                <Mail className="size-3.5" /> halo@sertifikasi.sch.id
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.12fr_0.88fr]">
                <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Kelengkapan berkas</h2>
                            <p className="mt-1 text-[13px] text-ink-soft">Persyaratan yang perlu disiapkan</p>
                        </div>
                        <Badge tone={isVerified ? 'green' : isReview ? 'blue' : 'amber'}>
                            {doneDocuments} dari {DOCUMENTS.length} selesai
                        </Badge>
                    </div>

                    <ul className="mt-5 divide-y divide-line-soft">
                        {DOCUMENTS.map((document, index) => {
                            const done = index < doneDocuments;
                            const waiting = !done && index === doneDocuments;
                            const label = done
                                ? 'Selesai'
                                : waiting && isReview
                                  ? 'Sedang ditinjau'
                                  : waiting
                                    ? 'Perlu dilengkapi'
                                    : 'Belum diunggah';
                            return (
                                <li key={document} className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span
                                            className={cn(
                                                'grid size-7 shrink-0 place-items-center rounded-full',
                                                done
                                                    ? 'bg-brand-soft text-brand'
                                                    : waiting
                                                      ? isReview
                                                          ? 'bg-sky-soft text-sky'
                                                          : 'bg-amber-soft text-amber'
                                                      : 'bg-canvas text-ink-faint',
                                            )}
                                        >
                                            {done ? <Check className="size-3.5" strokeWidth={2.5} /> : <Circle className="size-3.5" />}
                                        </span>
                                        <span
                                            className={cn(
                                                'truncate text-sm',
                                                done ? 'text-ink' : waiting ? 'font-medium text-ink' : 'text-ink-soft',
                                            )}
                                        >
                                            {document}
                                        </span>
                                    </div>
                                    <span
                                        className={cn(
                                            'shrink-0 text-xs',
                                            done
                                                ? 'text-brand'
                                                : waiting
                                                  ? isReview
                                                      ? 'text-sky'
                                                      : 'text-amber'
                                                  : 'text-ink-faint',
                                        )}
                                    >
                                        {label}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Skema lain untukmu</h2>
                            <p className="mt-1 text-[13px] text-ink-soft">Pilihan yang dekat dengan minatmu</p>
                        </div>
                    </div>

                    <div className="mt-5 space-y-3">
                        {recommended.map((item) => {
                            const ItemIcon = SCHEME_ICONS[item.icon] ?? Code2;
                            const itemStyle = categoryStyle(item.kategori);
                            return (
                                <Link
                                    key={item.id}
                                    to="/panel/skema"
                                    className="group flex items-center gap-3.5 rounded-2xl border border-line-soft p-3.5 transition-[border-color,background-color] duration-150 hover:border-brand/25 hover:bg-paper"
                                >
                                    <span
                                        className={cn(
                                            'grid size-10 shrink-0 place-items-center rounded-xl',
                                            itemStyle.chip,
                                        )}
                                    >
                                        <ItemIcon className="size-[18px]" strokeWidth={1.8} />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-semibold tracking-[-0.01em] text-ink">
                                            {item.nama_skema}
                                        </span>
                                        <span className="mt-0.5 block text-xs text-ink-soft">
                                            {item.durasi_jam} jam · {item.mode}
                                        </span>
                                    </span>
                                    <ArrowUpRight className="size-4 shrink-0 text-ink-faint transition-colors group-hover:text-brand" />
                                </Link>
                            );
                        })}
                    </div>

                    <Link
                        to="/panel/skema"
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark"
                    >
                        Jelajahi semua skema <ArrowRight className="size-4" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
