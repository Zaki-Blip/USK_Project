import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowUpRight,
    Briefcase,
    Calculator,
    Clock,
    Code2,
    Layers3,
    Megaphone,
    Network,
    Palette,
    Pencil,
    Plus,
    Search,
    SearchX,
    Trash2,
    Users,
} from 'lucide-react';
import { KATEGORI } from '../data/seed.js';
import { useApp } from '../context/AppContext.jsx';
import SchemeFormModal from '../components/SchemeFormModal.jsx';
import {
    Avatar,
    Badge,
    Button,
    ConfirmDialog,
    EmptyState,
    IconButton,
    Modal,
    StatusBadge,
    buttonStyles,
    fieldInput,
} from '../components/ui.jsx';
import { usePageTitle } from '../lib/hooks.js';
import { categoryStyle, cn } from '../lib/utils.js';

const SCHEME_ICONS = {
    code: Code2,
    palette: Palette,
    network: Network,
    briefcase: Briefcase,
    calculator: Calculator,
    megaphone: Megaphone,
};

export default function Schemes() {
    usePageTitle('Skema');
    const { account, skemas, pesertas, addSkema, updateSkema, deleteSkema, notify } = useApp();
    const isAdmin = account?.role === 'admin';

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [detailId, setDetailId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const participantCounts = useMemo(() => {
        const map = new Map();
        pesertas.forEach((item) => {
            map.set(item.skema_id, (map.get(item.skema_id) ?? 0) + 1);
        });
        return map;
    }, [pesertas]);

    const categoryCounts = useMemo(() => {
        const map = new Map();
        skemas.forEach((item) => {
            map.set(item.kategori, (map.get(item.kategori) ?? 0) + 1);
        });
        return map;
    }, [skemas]);

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        return skemas.filter((scheme) => {
            const matchesSearch =
                !query ||
                [scheme.nama_skema, scheme.kode_skema, scheme.kategori, scheme.deskripsi]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase()
                    .includes(query);
            const matchesCategory = category === 'all' || scheme.kategori === category;
            return matchesSearch && matchesCategory;
        });
    }, [category, search, skemas]);

    const detailScheme = detailId ? skemas.find((item) => item.id === detailId) ?? null : null;
    const detailParticipants = useMemo(() => {
        if (!detailScheme) return [];
        return pesertas
            .filter((item) => item.skema_id === detailScheme.id)
            .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
    }, [detailScheme, pesertas]);

    const hasFilter = Boolean(search.trim()) || category !== 'all';
    const resetFilters = () => {
        setSearch('');
        setCategory('all');
    };

    const openAdd = () => {
        setEditing(null);
        setFormOpen(true);
    };

    const openEdit = (scheme) => {
        setEditing(scheme);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditing(null);
    };

    const handleSave = (data) => {
        if (editing) {
            updateSkema(editing.id, data);
            notify(`Skema ${data.nama_skema} berhasil diperbarui.`);
        } else {
            addSkema(data);
            notify(`Skema ${data.nama_skema} berhasil ditambahkan.`);
            setSearch('');
            setCategory('all');
        }
        closeForm();
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        const result = deleteSkema(deleteTarget.id);
        if (result.ok) {
            notify(`Skema ${deleteTarget.nama_skema} berhasil dihapus.`);
            if (detailId === deleteTarget.id) setDetailId(null);
        } else {
            notify(result.error, 'error');
        }
        setDeleteTarget(null);
    };

    const totalKuota = skemas.reduce((sum, item) => sum + Number(item.kuota || 0), 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[32px]">
                            Skema sertifikasi
                        </h1>
                        <Badge tone="neutral">{skemas.length} skema</Badge>
                    </div>
                    <p className="mt-1.5 max-w-[620px] text-[14.5px] text-ink-soft">
                        {isAdmin
                            ? 'Kelola program sertifikasi, kuota, dan peserta yang menempuh setiap skema.'
                            : 'Jelajahi program sertifikasi yang tersedia dan temukan jalur yang paling sesuai untukmu.'}
                    </p>
                </div>
                {isAdmin && (
                    <Button onClick={openAdd}>
                        <Plus className="size-4" /> Tambah skema
                    </Button>
                )}
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-[360px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Cari nama atau kode skema…"
                        aria-label="Cari skema"
                        className={fieldInput(false, 'pl-10')}
                    />
                </div>

                <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-1">
                    <button
                        type="button"
                        onClick={() => setCategory('all')}
                        className={cn(
                            'shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors duration-150',
                            category === 'all'
                                ? 'border-ink bg-ink text-white'
                                : 'border-line bg-white text-ink-soft hover:border-[#C8D2C9] hover:text-ink',
                        )}
                    >
                        Semua · {skemas.length}
                    </button>
                    {KATEGORI.map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setCategory(item)}
                            className={cn(
                                'shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors duration-150',
                                category === item
                                    ? 'border-ink bg-ink text-white'
                                    : 'border-line bg-white text-ink-soft hover:border-[#C8D2C9] hover:text-ink',
                            )}
                        >
                            {item} · {categoryCounts.get(item) ?? 0}
                        </button>
                    ))}
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="rounded-[28px] border border-line bg-white">
                    <EmptyState
                        icon={SearchX}
                        title="Skema tidak ditemukan"
                        description="Coba kata kunci lain atau tampilkan semua kategori untuk melihat skema yang tersedia."
                        action={
                            <Button variant="secondary" onClick={resetFilters}>
                                Hapus filter
                            </Button>
                        }
                    />
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filtered.map((scheme) => {
                        const Icon = SCHEME_ICONS[scheme.icon] ?? Code2;
                        const style = categoryStyle(scheme.kategori);
                        const count = participantCounts.get(scheme.id) ?? 0;
                        const fill = scheme.kuota ? Math.min(100, Math.round((count / scheme.kuota) * 100)) : 0;
                        const remaining = Math.max(0, Number(scheme.kuota) - count);

                        return (
                            <article
                                key={scheme.id}
                                className="group flex flex-col rounded-[28px] border border-line bg-white p-5 transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-brand/20 hover:shadow-card sm:p-6"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <span className={cn('grid size-11 place-items-center rounded-2xl', style.iconBox)}>
                                            <Icon className="size-5" strokeWidth={1.8} />
                                        </span>
                                        <div>
                                            <p className="text-[11px] font-medium text-ink-soft">{scheme.kode_skema}</p>
                                            <p className="mt-0.5 text-xs font-medium text-ink">{scheme.kategori}</p>
                                        </div>
                                    </div>
                                    {isAdmin && (
                                        <div className="flex items-center gap-0.5">
                                            <IconButton
                                                label={`Edit skema ${scheme.nama_skema}`}
                                                onClick={() => openEdit(scheme)}
                                                className="hover:bg-canvas hover:text-ink"
                                            >
                                                <Pencil className="size-4" />
                                            </IconButton>
                                            <IconButton
                                                label={`Hapus skema ${scheme.nama_skema}`}
                                                onClick={() => setDeleteTarget(scheme)}
                                                className="hover:bg-rose-soft hover:text-rose"
                                            >
                                                <Trash2 className="size-4" />
                                            </IconButton>
                                        </div>
                                    )}
                                </div>

                                <h2 className="mt-5 text-[20px] font-semibold leading-snug tracking-[-0.03em] text-ink">
                                    <button
                                        type="button"
                                        onClick={() => setDetailId(scheme.id)}
                                        className="text-left transition-colors hover:text-brand"
                                    >
                                        {scheme.nama_skema}
                                    </button>
                                </h2>
                                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{scheme.deskripsi}</p>

                                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-line-soft pt-4 text-xs text-ink-soft">
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="size-3.5 shrink-0" /> {scheme.durasi_jam} jam
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Layers3 className="size-3.5 shrink-0" /> {scheme.mode}
                                    </div>
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Users className="size-3.5 shrink-0" /> {count} peserta
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-ink-soft">Kuota terisi</span>
                                        <span className="tabular font-medium text-ink">
                                            {count}/{scheme.kuota}
                                        </span>
                                    </div>
                                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-soft">
                                        <div
                                            className={cn('h-full rounded-full', fill >= 100 ? 'bg-amber' : style.bar)}
                                            style={{ width: `${fill}%` }}
                                        />
                                    </div>
                                    <p className="mt-2 text-[11px] text-ink-soft">
                                        {remaining > 0 ? `${remaining} kursi tersisa` : 'Kuota penuh'}
                                    </p>
                                </div>

                                <div className="mt-5 flex items-center gap-2">
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => setDetailId(scheme.id)}
                                    >
                                        Lihat detail
                                    </Button>
                                    {isAdmin && (
                                        <Link
                                            to={`/panel/peserta?skema=${scheme.id}`}
                                            aria-label={`Lihat peserta skema ${scheme.nama_skema}`}
                                            title="Lihat peserta skema"
                                            className={buttonStyles({ variant: 'soft', size: 'icon', className: 'size-9' })}
                                        >
                                            <ArrowUpRight className="size-4" />
                                        </Link>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <p className="text-xs text-ink-soft">
                Total kuota seluruh skema: <span className="font-semibold text-ink">{totalKuota} kursi</span> ·{' '}
                {pesertas.length} peserta terdaftar
            </p>

            {detailScheme && (
                <Modal
                    title="Detail skema"
                    description="Ringkasan program dan peserta yang sedang menempuh skema ini."
                    onClose={() => setDetailId(null)}
                    size="lg"
                    footer={
                        <>
                            <Button variant="secondary" onClick={() => setDetailId(null)}>
                                Tutup
                            </Button>
                            {isAdmin ? (
                                <Link
                                    to={`/panel/peserta?skema=${detailScheme.id}`}
                                    className={buttonStyles({ size: 'md' })}
                                    onClick={() => setDetailId(null)}
                                >
                                    Lihat semua peserta <ArrowUpRight className="size-4" />
                                </Link>
                            ) : (
                                <Link
                                    to="/panel/profil"
                                    className={buttonStyles({ size: 'md' })}
                                    onClick={() => setDetailId(null)}
                                >
                                    Perbarui pilihan skema <ArrowUpRight className="size-4" />
                                </Link>
                            )}
                        </>
                    }
                >
                    {(() => {
                        const Icon = SCHEME_ICONS[detailScheme.icon] ?? Code2;
                        const style = categoryStyle(detailScheme.kategori);
                        const count = participantCounts.get(detailScheme.id) ?? 0;
                        const fill = detailScheme.kuota
                            ? Math.min(100, Math.round((count / detailScheme.kuota) * 100))
                            : 0;
                        return (
                            <>
                                <div className="flex items-start gap-4">
                                    <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl', style.iconBox)}>
                                        <Icon className="size-5" strokeWidth={1.8} />
                                    </span>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge tone="neutral">{detailScheme.kode_skema}</Badge>
                                            <Badge className={style.chip}>{detailScheme.kategori}</Badge>
                                        </div>
                                        <h3 className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] text-ink">
                                            {detailScheme.nama_skema}
                                        </h3>
                                    </div>
                                </div>

                                <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">{detailScheme.deskripsi}</p>

                                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    {[
                                        { label: 'Durasi', value: `${detailScheme.durasi_jam} jam` },
                                        { label: 'Mode', value: detailScheme.mode },
                                        { label: 'Kuota', value: `${detailScheme.kuota} peserta` },
                                        { label: 'Terdaftar', value: `${count} peserta` },
                                    ].map((item) => (
                                        <div key={item.label} className="rounded-2xl border border-line bg-paper px-4 py-3.5">
                                            <p className="text-xs text-ink-soft">{item.label}</p>
                                            <p className="mt-1 text-sm font-semibold tracking-[-0.01em] text-ink">
                                                {item.value}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-5">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-ink-soft">Kuota terisi</span>
                                        <span className="tabular font-medium text-ink">{fill}%</span>
                                    </div>
                                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-soft">
                                        <div className={cn('h-full rounded-full', style.bar)} style={{ width: `${fill}%` }} />
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="text-sm font-semibold tracking-[-0.01em] text-ink">
                                            Peserta terdaftar
                                        </p>
                                        <span className="text-xs text-ink-soft">{count} peserta</span>
                                    </div>
                                    {detailParticipants.length > 0 ? (
                                        <ul className="thin-scrollbar mt-3 max-h-[270px] divide-y divide-line-soft overflow-y-auto rounded-2xl border border-line bg-white">
                                            {detailParticipants.map((participant) => (
                                                <li
                                                    key={participant.id}
                                                    className="flex items-center justify-between gap-3 px-4 py-3"
                                                >
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <Avatar name={participant.nama} size="sm" />
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium text-ink">
                                                                {participant.nama}
                                                            </p>
                                                            <p className="truncate text-xs text-ink-soft">
                                                                {participant.asal_sekolah || participant.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <StatusBadge status={participant.status} />
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="mt-3 rounded-2xl border border-dashed border-line px-4 py-5 text-sm leading-relaxed text-ink-soft">
                                            Belum ada peserta pada skema ini. Peserta yang memilih skema ini akan muncul di
                                            sini.
                                        </p>
                                    )}
                                </div>
                            </>
                        );
                    })()}
                </Modal>
            )}

            {formOpen && (
                <SchemeFormModal
                    key={editing?.id ?? 'new'}
                    scheme={editing}
                    skemas={skemas}
                    onClose={closeForm}
                    onSave={handleSave}
                />
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Hapus skema?"
                    description={`Skema ${deleteTarget.nama_skema} (${deleteTarget.kode_skema}) akan dihapus permanen. Skema yang masih memiliki peserta tidak dapat dihapus.`}
                    confirmLabel="Hapus skema"
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}
