import {
    BadgeCheck,
    Briefcase,
    Calculator,
    CalendarDays,
    Check,
    Circle,
    Clock,
    Clock3,
    Code2,
    Layers3,
    Mail,
    MapPin,
    Megaphone,
    Network,
    Palette,
    Pencil,
    Phone,
    School,
    Trash2,
} from 'lucide-react';
import { Avatar, Button, Drawer, StatusBadge } from './ui.jsx';
import { categoryStyle, cn, formatDate } from '../lib/utils.js';

const SCHEME_ICONS = {
    code: Code2,
    palette: Palette,
    network: Network,
    briefcase: Briefcase,
    calculator: Calculator,
    megaphone: Megaphone,
};

function StatusTracker({ status }) {
    const isVerified = status === 'Terverifikasi';
    const steps = [
        { title: 'Pendaftaran', desc: 'Selesai', state: 'done' },
        {
            title: 'Verifikasi',
            desc: isVerified ? 'Selesai' : status === 'Dalam verifikasi' ? 'Sedang ditinjau' : 'Perlu berkas',
            state: isVerified ? 'done' : 'current',
        },
        {
            title: 'Sertifikat',
            desc: isVerified ? 'Terbit' : 'Menunggu',
            state: isVerified ? 'done' : 'upcoming',
        },
    ];

    return (
        <ol className="grid grid-cols-3">
            {steps.map((step, index) => (
                <li key={step.title} className="relative flex flex-col items-center text-center">
                    {index > 0 && (
                        <span
                            aria-hidden="true"
                            className={cn(
                                'absolute right-1/2 top-3.5 h-px w-full',
                                step.state === 'done' ? 'bg-brand' : step.state === 'current' ? 'bg-brand/30' : 'bg-line',
                            )}
                        />
                    )}
                    <span
                        className={cn(
                            'relative z-10 grid size-7 place-items-center rounded-full border',
                            step.state === 'done' && 'border-brand bg-brand text-white',
                            step.state === 'current' && 'border-brand bg-brand-soft text-brand',
                            step.state === 'upcoming' && 'border-line bg-white text-ink-faint',
                        )}
                    >
                        {step.state === 'done' ? (
                            <Check className="size-3.5" strokeWidth={2.6} />
                        ) : step.state === 'current' ? (
                            <Clock3 className="size-3.5" />
                        ) : (
                            <Circle className="size-3.5" />
                        )}
                    </span>
                    <p
                        className={cn(
                            'mt-2 text-xs font-semibold tracking-[-0.01em]',
                            step.state === 'upcoming' ? 'text-ink-faint' : 'text-ink',
                        )}
                    >
                        {step.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">{step.desc}</p>
                </li>
            ))}
        </ol>
    );
}

export default function ParticipantDrawer({ peserta, scheme, onClose, onEdit, onDelete }) {
    const Icon = SCHEME_ICONS[scheme?.icon] ?? Code2;
    const style = categoryStyle(scheme?.kategori);

    return (
        <Drawer
            title="Detail peserta"
            description={`Nomor peserta ${peserta.id}`}
            onClose={onClose}
            footer={
                <>
                    <Button variant="danger-soft" size="sm" onClick={() => onDelete(peserta)}>
                        <Trash2 className="size-4" /> Hapus
                    </Button>
                    <div className="flex-1" />
                    <Button variant="secondary" size="sm" onClick={onClose}>
                        Tutup
                    </Button>
                    <Button size="sm" onClick={() => onEdit(peserta)}>
                        <Pencil className="size-3.5" /> Edit data
                    </Button>
                </>
            }
        >
            <div className="flex items-start gap-4">
                <Avatar name={peserta.nama} size="xl" />
                <div className="min-w-0 pt-1">
                    <h3 className="text-xl font-semibold leading-tight tracking-[-0.03em] text-ink">{peserta.nama}</h3>
                    <p className="mt-1 truncate text-sm text-ink-soft">{peserta.email}</p>
                    <div className="mt-2.5">
                        <StatusBadge status={peserta.status} />
                    </div>
                </div>
            </div>

            <div className="mt-6 rounded-2xl border border-line-soft bg-paper p-4">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-ink-soft">Perkembangan pendaftaran</p>
                    <span className="inline-flex items-center gap-1 text-[11px] text-ink-soft">
                        <BadgeCheck className="size-3.5 text-brand" /> Terpantau
                    </span>
                </div>
                <div className="mt-4">
                    <StatusTracker status={peserta.status} />
                </div>
            </div>

            <section className="mt-7">
                <h4 className="text-sm font-semibold tracking-[-0.015em] text-ink">Informasi pribadi</h4>
                <dl className="mt-3 grid gap-x-5 gap-y-4 rounded-2xl border border-line-soft p-4 sm:grid-cols-2">
                    <div>
                        <dt className="flex items-center gap-1.5 text-xs text-ink-soft">
                            <BadgeCheck className="size-3.5" /> NIK
                        </dt>
                        <dd className="tabular mt-1 text-sm font-medium text-ink">{peserta.nik || 'Belum diisi'}</dd>
                    </div>
                    <div>
                        <dt className="flex items-center gap-1.5 text-xs text-ink-soft">
                            <Phone className="size-3.5" /> Nomor HP
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-ink">{peserta.no_hp || 'Belum diisi'}</dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="flex items-center gap-1.5 text-xs text-ink-soft">
                            <Mail className="size-3.5" /> Email
                        </dt>
                        <dd className="mt-1 break-all text-sm font-medium text-ink">{peserta.email}</dd>
                    </div>
                    <div>
                        <dt className="flex items-center gap-1.5 text-xs text-ink-soft">
                            <School className="size-3.5" /> Asal sekolah
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-ink">{peserta.asal_sekolah || 'Belum diisi'}</dd>
                    </div>
                    <div>
                        <dt className="flex items-center gap-1.5 text-xs text-ink-soft">
                            <CalendarDays className="size-3.5" /> Tanggal daftar
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-ink">{formatDate(peserta.tanggal_daftar)}</dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="flex items-center gap-1.5 text-xs text-ink-soft">
                            <MapPin className="size-3.5" /> Alamat
                        </dt>
                        <dd className="mt-1 text-sm font-medium leading-relaxed text-ink">{peserta.alamat || 'Belum diisi'}</dd>
                    </div>
                </dl>
            </section>

            <section className="mt-6">
                <h4 className="text-sm font-semibold tracking-[-0.015em] text-ink">Skema sertifikasi</h4>
                {scheme ? (
                    <div className="mt-3 rounded-2xl border border-line-soft p-4">
                        <div className="flex items-start gap-3.5">
                            <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', style.iconBox)}>
                                <Icon className="size-5" strokeWidth={1.8} />
                            </span>
                            <div className="min-w-0">
                                <p className="text-[15px] font-semibold leading-snug tracking-[-0.02em] text-ink">
                                    {scheme.nama_skema}
                                </p>
                                <p className="mt-1 text-xs text-ink-soft">
                                    {scheme.kode_skema} · {scheme.kategori}
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line-soft pt-3.5">
                            <div className="flex items-center gap-2 text-xs text-ink-soft">
                                <Clock className="size-3.5" /> {scheme.durasi_jam} jam
                            </div>
                            <div className="flex items-center gap-2 text-xs text-ink-soft">
                                <Layers3 className="size-3.5" /> {scheme.mode}
                            </div>
                        </div>
                    </div>
                ) : (
                    <p className="mt-3 rounded-2xl border border-dashed border-line px-4 py-4 text-sm text-ink-soft">
                        Skema sertifikasi tidak ditemukan.
                    </p>
                )}
            </section>
        </Drawer>
    );
}
