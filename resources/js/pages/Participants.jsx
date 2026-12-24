import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    ChevronLeft,
    ChevronRight,
    Download,
    Eye,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    SearchX,
    Trash2,
    Users,
} from 'lucide-react';
import { STATUS_PESERTA } from '../data/seed.js';
import { useApp } from '../context/AppContext.jsx';
import ParticipantDrawer from '../components/ParticipantDrawer.jsx';
import ParticipantFormModal from '../components/ParticipantFormModal.jsx';
import {
    Avatar,
    Badge,
    Button,
    ConfirmDialog,
    EmptyState,
    IconButton,
    StatusBadge,
    fieldInput,
    fieldSelect,
    selectChevron,
} from '../components/ui.jsx';
import { usePageTitle } from '../lib/hooks.js';
import { cn, downloadFile, formatShortDate, parseLocalDate, toCsv } from '../lib/utils.js';

const PAGE_SIZE = 8;

const SORT_OPTIONS = [
    { value: 'terbaru', label: 'Terbaru' },
    { value: 'terlama', label: 'Terlama' },
    { value: 'nama', label: 'Nama A–Z' },
    { value: 'skema', label: 'Skema A–Z' },
];

export default function Participants() {
    usePageTitle('Peserta');
    const { skemas, pesertas, addPeserta, updatePeserta, deletePeserta, notify } = useApp();
    const [searchParams, setSearchParams] = useSearchParams();

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('terbaru');
    const [page, setPage] = useState(1);
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const schemeFilter = searchParams.get('skema') ?? 'all';
    const detailId = searchParams.get('detail');
    const addOpen = searchParams.get('tambah') === '1';

    const updateParams = (mutator) => {
        setSearchParams(
            (previous) => {
                const next = new URLSearchParams(previous);
                mutator(next);
                return next;
            },
            { replace: true },
        );
    };

    const openDetail = (id) => updateParams((params) => params.set('detail', id));
    const closeDetail = () => updateParams((params) => params.delete('detail'));
    const openAdd = () => {
        setEditing(null);
        setFormOpen(false);
        updateParams((params) => {
            params.delete('detail');
            params.set('tambah', '1');
        });
    };
    const closeForm = () => {
        setFormOpen(false);
        setEditing(null);
        if (addOpen) updateParams((params) => params.delete('tambah'));
    };
    const openEdit = (participant) => {
        updateParams((params) => params.delete('detail'));
        setEditing(participant);
        setFormOpen(true);
    };

    const schemeById = useMemo(() => new Map(skemas.map((item) => [item.id, item])), [skemas]);

    useEffect(() => {
        setPage(1);
    }, [search, schemeFilter, statusFilter, sortBy]);

    useEffect(() => {
        if (detailId && !pesertas.some((item) => item.id === detailId)) {
            updateParams((params) => params.delete('detail'));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [detailId, pesertas]);

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        const list = pesertas.filter((participant) => {
            const scheme = schemeById.get(participant.skema_id);
            const haystack = [
                participant.nama,
                participant.email,
                participant.nik,
                participant.asal_sekolah,
                scheme?.nama_skema,
                scheme?.kode_skema,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
            const matchesSearch = !query || haystack.includes(query);
            const matchesScheme = schemeFilter === 'all' || participant.skema_id === schemeFilter;
            const matchesStatus = statusFilter === 'all' || participant.status === statusFilter;
            return matchesSearch && matchesScheme && matchesStatus;
        });

        return list.sort((a, b) => {
            if (sortBy === 'terlama') {
                return (
                    (parseLocalDate(a.tanggal_daftar)?.getTime() ?? 0) -
                    (parseLocalDate(b.tanggal_daftar)?.getTime() ?? 0)
                );
            }
            if (sortBy === 'nama') return a.nama.localeCompare(b.nama, 'id');
            if (sortBy === 'skema') {
                const schemeA = schemeById.get(a.skema_id)?.nama_skema ?? '';
                const schemeB = schemeById.get(b.skema_id)?.nama_skema ?? '';
                return schemeA.localeCompare(schemeB, 'id') || a.nama.localeCompare(b.nama, 'id');
            }
            return (
                (parseLocalDate(b.tanggal_daftar)?.getTime() ?? 0) -
                (parseLocalDate(a.tanggal_daftar)?.getTime() ?? 0)
            );
        });
    }, [pesertas, schemeById, schemeFilter, search, sortBy, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
    const startRow = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
    const endRow = Math.min(safePage * PAGE_SIZE, filtered.length);

    const activeFilterCount =
        (search.trim() ? 1 : 0) + (schemeFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);
    const hasActiveFilter = activeFilterCount > 0 || sortBy !== 'terbaru';
    const detailPeserta = detailId ? pesertas.find((item) => item.id === detailId) ?? null : null;

    const resetFilters = () => {
        setSearch('');
        setStatusFilter('all');
        setSortBy('terbaru');
        setPage(1);
        updateParams((params) => params.delete('skema'));
    };

    const handleExport = () => {
        if (filtered.length === 0) {
            notify('Tidak ada data peserta untuk diekspor.', 'info');
            return;
        }
        const rows = [
            ['NIK', 'Nama', 'Email', 'Nomor HP', 'Asal Sekolah', 'Skema', 'Kode Skema', 'Tanggal Daftar', 'Status'],
            ...filtered.map((participant) => {
                const scheme = schemeById.get(participant.skema_id);
                return [
                    participant.nik,
                    participant.nama,
                    participant.email,
                    participant.no_hp,
                    participant.asal_sekolah,
                    scheme?.nama_skema ?? '',
                    scheme?.kode_skema ?? '',
                    participant.tanggal_daftar,
                    participant.status,
                ];
            }),
        ];
        downloadFile('data-peserta-sertifikasi.csv', `\uFEFF${toCsv(rows)}`, 'text/csv;charset=utf-8');
        notify(`${filtered.length} data peserta berhasil diekspor ke CSV.`);
    };

    const handleSave = (data) => {
        if (editing) {
            updatePeserta(editing.id, data);
            notify('Data peserta berhasil diperbarui.');
        } else {
            addPeserta(data);
            notify(`${data.nama} berhasil ditambahkan ke daftar peserta.`);
            setPage(1);
        }
        closeForm();
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        const result = deletePeserta(deleteTarget.id);
        if (result.ok) {
            notify(`${deleteTarget.nama} telah dihapus dari daftar peserta.`);
            if (detailId === deleteTarget.id) closeDetail();
        } else {
            notify(result.error, 'error');
        }
        setDeleteTarget(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[32px]">
                            Peserta
                        </h1>
                        <Badge tone="neutral">
                            {filtered.length === pesertas.length
                                ? `${pesertas.length} peserta`
                                : `${filtered.length} dari ${pesertas.length}`}
                        </Badge>
                    </div>
                    <p className="mt-1.5 text-[14.5px] text-ink-soft">
                        Kelola data, skema, dan status verifikasi seluruh peserta sertifikasi.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <Button variant="secondary" onClick={handleExport}>
                        <Download className="size-4" /> Ekspor CSV
                    </Button>
                    <Button onClick={openAdd}>
                        <Plus className="size-4" /> Tambah peserta
                    </Button>
                </div>
            </div>

            <div className="overflow-hidden rounded-[28px] border border-line bg-white">
                <div className="border-b border-line-soft p-4 sm:p-5">
                    <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
                        <div className="relative min-w-0 flex-1">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari nama, NIK, email, atau sekolah…"
                                aria-label="Cari peserta"
                                className={fieldInput(false, 'pl-10')}
                            />
                        </div>

                        <select
                            value={schemeFilter}
                            onChange={(event) =>
                                updateParams((params) => {
                                    if (event.target.value === 'all') params.delete('skema');
                                    else params.set('skema', event.target.value);
                                })
                            }
                            aria-label="Filter skema"
                            style={{ backgroundImage: selectChevron }}
                            className={fieldSelect(false, 'lg:w-[190px]')}
                        >
                            <option value="all">Semua skema</option>
                            {skemas.map((scheme) => (
                                <option key={scheme.id} value={scheme.id}>
                                    {scheme.nama_skema}
                                </option>
                            ))}
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            aria-label="Filter status verifikasi"
                            style={{ backgroundImage: selectChevron }}
                            className={fieldSelect(false, 'lg:w-[170px]')}
                        >
                            <option value="all">Semua status</option>
                            {STATUS_PESERTA.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>

                        <select
                            value={sortBy}
                            onChange={(event) => setSortBy(event.target.value)}
                            aria-label="Urutkan peserta"
                            style={{ backgroundImage: selectChevron }}
                            className={fieldSelect(false, 'lg:w-[150px]')}
                        >
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>

                        {hasActiveFilter && (
                            <Button variant="ghost" onClick={resetFilters} className="shrink-0">
                                <RotateCcw className="size-4" /> Reset
                            </Button>
                        )}
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <EmptyState
                        icon={pesertas.length === 0 ? Users : SearchX}
                        title={pesertas.length === 0 ? 'Belum ada peserta' : 'Peserta tidak ditemukan'}
                        description={
                            pesertas.length === 0
                                ? 'Tambahkan peserta pertama untuk mulai mengelola data sertifikasi.'
                                : 'Coba ubah kata kunci pencarian atau hapus beberapa filter yang aktif.'
                        }
                        action={
                            pesertas.length === 0 ? (
                                <Button onClick={openAdd}>
                                    <Plus className="size-4" /> Tambah peserta
                                </Button>
                            ) : (
                                <Button variant="secondary" onClick={resetFilters}>
                                    <RotateCcw className="size-4" /> Hapus semua filter
                                </Button>
                            )
                        }
                    />
                ) : (
                    <>
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full min-w-[900px] text-left">
                                <thead>
                                    <tr className="border-b border-line-soft bg-paper/60 text-xs text-ink-soft">
                                        <th className="px-6 py-3 font-medium">Peserta</th>
                                        <th className="px-4 py-3 font-medium">NIK</th>
                                        <th className="px-4 py-3 font-medium">Skema</th>
                                        <th className="px-4 py-3 font-medium">Tanggal daftar</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-6 py-3 text-right font-medium">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginated.map((participant) => {
                                        const scheme = schemeById.get(participant.skema_id);
                                        return (
                                            <tr
                                                key={participant.id}
                                                className="border-b border-line-soft transition-colors duration-150 last:border-b-0 hover:bg-paper/60"
                                            >
                                                <td className="px-6 py-3.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openDetail(participant.id)}
                                                        className="group flex items-center gap-3 text-left"
                                                    >
                                                        <Avatar name={participant.nama} size="md" />
                                                        <span className="min-w-0">
                                                            <span className="block max-w-[220px] truncate text-[14px] font-semibold tracking-[-0.015em] text-ink transition-colors group-hover:text-brand">
                                                                {participant.nama}
                                                            </span>
                                                            <span className="mt-0.5 block max-w-[220px] truncate text-xs text-ink-soft">
                                                                {participant.email}
                                                            </span>
                                                        </span>
                                                    </button>
                                                </td>
                                                <td className="tabular px-4 py-3.5 text-[13px] text-ink-soft">
                                                    {participant.nik || '—'}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <p className="max-w-[200px] truncate text-[13px] font-medium text-ink">
                                                        {scheme?.nama_skema ?? '—'}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-ink-soft">
                                                        {scheme?.kode_skema ?? '—'}
                                                    </p>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-ink-soft">
                                                    {formatShortDate(participant.tanggal_daftar)}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <StatusBadge status={participant.status} />
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <div className="flex items-center justify-end gap-0.5">
                                                        <IconButton
                                                            label={`Lihat detail ${participant.nama}`}
                                                            onClick={() => openDetail(participant.id)}
                                                            className="hover:bg-brand-soft hover:text-brand"
                                                        >
                                                            <Eye className="size-4" />
                                                        </IconButton>
                                                        <IconButton
                                                            label={`Edit data ${participant.nama}`}
                                                            onClick={() => openEdit(participant)}
                                                            className="hover:bg-canvas hover:text-ink"
                                                        >
                                                            <Pencil className="size-4" />
                                                        </IconButton>
                                                        <IconButton
                                                            label={`Hapus ${participant.nama}`}
                                                            onClick={() => setDeleteTarget(participant)}
                                                            className="hover:bg-rose-soft hover:text-rose"
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </IconButton>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <ul className="divide-y divide-line-soft lg:hidden">
                            {paginated.map((participant) => {
                                const scheme = schemeById.get(participant.skema_id);
                                return (
                                    <li key={participant.id} className="p-4 sm:p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={() => openDetail(participant.id)}
                                                className="flex min-w-0 items-center gap-3 text-left"
                                            >
                                                <Avatar name={participant.nama} size="md" />
                                                <span className="min-w-0">
                                                    <span className="block truncate text-sm font-semibold tracking-[-0.015em] text-ink">
                                                        {participant.nama}
                                                    </span>
                                                    <span className="mt-0.5 block truncate text-xs text-ink-soft">
                                                        {participant.email}
                                                    </span>
                                                </span>
                                            </button>
                                            <StatusBadge status={participant.status} />
                                        </div>
                                        <div className="mt-3 rounded-xl bg-paper px-3.5 py-3">
                                            <p className="text-[13px] font-medium text-ink">{scheme?.nama_skema ?? '—'}</p>
                                            <p className="mt-1 text-xs text-ink-soft">
                                                {scheme?.kode_skema ?? '—'} · Terdaftar{' '}
                                                {formatShortDate(participant.tanggal_daftar)}
                                            </p>
                                        </div>
                                        <div className="mt-3 flex items-center gap-2">
                                            <Button variant="secondary" size="sm" onClick={() => openDetail(participant.id)}>
                                                <Eye className="size-3.5" /> Lihat detail
                                            </Button>
                                            <IconButton
                                                label={`Edit data ${participant.nama}`}
                                                variant="secondary"
                                                onClick={() => openEdit(participant)}
                                            >
                                                <Pencil className="size-4" />
                                            </IconButton>
                                            <IconButton
                                                label={`Hapus ${participant.nama}`}
                                                variant="secondary"
                                                onClick={() => setDeleteTarget(participant)}
                                                className="hover:border-rose/30 hover:bg-rose-soft hover:text-rose"
                                            >
                                                <Trash2 className="size-4" />
                                            </IconButton>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>

                        <div className="flex flex-col items-center justify-between gap-3 border-t border-line-soft px-4 py-3.5 sm:flex-row sm:px-6">
                            <p className="text-xs text-ink-soft">
                                Menampilkan{' '}
                                <span className="font-semibold text-ink">
                                    {startRow}–{endRow}
                                </span>{' '}
                                dari <span className="font-semibold text-ink">{filtered.length}</span> peserta
                            </p>
                            <div className="flex items-center gap-1">
                                <IconButton
                                    label="Halaman sebelumnya"
                                    onClick={() => setPage(Math.max(1, safePage - 1))}
                                    disabled={safePage === 1}
                                    className="hover:bg-canvas hover:text-ink"
                                >
                                    <ChevronLeft className="size-4" />
                                </IconButton>
                                {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                                    <button
                                        key={number}
                                        type="button"
                                        onClick={() => setPage(number)}
                                        aria-label={`Halaman ${number}`}
                                        aria-current={number === safePage ? 'page' : undefined}
                                        className={cn(
                                            'size-9 rounded-full text-xs font-medium transition-colors duration-150',
                                            number === safePage
                                                ? 'bg-brand text-white'
                                                : 'text-ink-soft hover:bg-canvas hover:text-ink',
                                        )}
                                    >
                                        {number}
                                    </button>
                                ))}
                                <IconButton
                                    label="Halaman berikutnya"
                                    onClick={() => setPage(Math.min(totalPages, safePage + 1))}
                                    disabled={safePage === totalPages}
                                    className="hover:bg-canvas hover:text-ink"
                                >
                                    <ChevronRight className="size-4" />
                                </IconButton>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {detailPeserta && (
                <ParticipantDrawer
                    peserta={detailPeserta}
                    scheme={schemeById.get(detailPeserta.skema_id)}
                    onClose={closeDetail}
                    onEdit={openEdit}
                    onDelete={(participant) => setDeleteTarget(participant)}
                />
            )}

            {(addOpen || formOpen) && (
                <ParticipantFormModal
                    key={formOpen ? editing?.id ?? 'edit' : 'new'}
                    peserta={formOpen ? editing : null}
                    skemas={skemas}
                    pesertas={pesertas}
                    onClose={closeForm}
                    onSave={handleSave}
                />
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Hapus peserta?"
                    description={`Data ${deleteTarget.nama} akan dihapus permanen dari daftar peserta. Tindakan ini tidak dapat dibatalkan.`}
                    confirmLabel="Hapus peserta"
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}
