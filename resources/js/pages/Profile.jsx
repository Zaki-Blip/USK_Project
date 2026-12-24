import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Mail, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import {
    Avatar,
    Badge,
    Button,
    Field,
    StatusBadge,
    fieldInput,
    fieldSelect,
    fieldTextarea,
    selectChevron,
} from '../components/ui.jsx';
import { usePageTitle } from '../lib/hooks.js';
import { formatDate } from '../lib/utils.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Profile() {
    usePageTitle('Profil');
    const { account, skemas, pesertas, accounts, updateAccount, updatePeserta, notify } = useApp();
    const isAdmin = account?.role === 'admin';

    const myPeserta = useMemo(() => {
        if (!account || isAdmin) return null;
        return (
            pesertas.find((item) => item.id === account.pesertaId) ??
            pesertas.find((item) => item.email?.toLowerCase() === account.email?.toLowerCase()) ??
            null
        );
    }, [account, isAdmin, pesertas]);

    const currentScheme = myPeserta ? skemas.find((item) => item.id === myPeserta.skema_id) ?? null : null;

    const buildInitial = () => ({
        name: account?.name ?? '',
        email: account?.email ?? '',
        nik: myPeserta?.nik ?? '',
        no_hp: myPeserta?.no_hp ?? '',
        asal_sekolah: myPeserta?.asal_sekolah ?? '',
        alamat: myPeserta?.alamat ?? '',
        skema_id: myPeserta?.skema_id ?? skemas[0]?.id ?? '',
    });

    const [form, setForm] = useState(buildInitial);
    const [errors, setErrors] = useState({});
    const [savedAt, setSavedAt] = useState(null);

    if (!account) return null;

    const update = (key, transform) => (event) => {
        const raw = event.target.value;
        const value = transform ? transform(raw) : raw;
        setForm((current) => ({ ...current, [key]: value }));
        setErrors((current) => ({ ...current, [key]: undefined }));
        setSavedAt(null);
    };

    const handleReset = () => {
        setForm(buildInitial());
        setErrors({});
        setSavedAt(null);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const nextErrors = {};
        const name = form.name.trim();
        const email = form.email.trim().toLowerCase();

        if (!name) nextErrors.name = 'Nama lengkap wajib diisi.';
        else if (name.length < 2) nextErrors.name = 'Nama terlalu pendek.';

        if (!email) nextErrors.email = 'Email wajib diisi.';
        else if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Format email belum tepat.';
        else {
            const accountTaken = accounts.some(
                (item) => item.email.toLowerCase() === email && item.id !== account.id,
            );
            const pesertaTaken = !isAdmin
                ? pesertas.some((item) => item.email.toLowerCase() === email && item.id !== myPeserta?.id)
                : false;
            if (accountTaken || pesertaTaken) nextErrors.email = 'Email sudah digunakan oleh akun lain.';
        }

        if (!isAdmin) {
            const nik = form.nik.trim();
            const phoneDigits = form.no_hp.replace(/\D/g, '');
            if (!nik) nextErrors.nik = 'NIK wajib diisi.';
            else if (!/^\d{16}$/.test(nik)) nextErrors.nik = 'NIK harus terdiri dari 16 digit angka.';
            if (form.no_hp.trim() && (phoneDigits.length < 9 || phoneDigits.length > 15)) {
                nextErrors.no_hp = 'Nomor HP harus 9–15 digit angka.';
            }
            if (!form.skema_id) nextErrors.skema_id = 'Skema sertifikasi wajib dipilih.';
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        if (isAdmin) {
            updateAccount(account.id, { name, email });
            notify('Informasi akun berhasil diperbarui.');
        } else if (myPeserta) {
            updatePeserta(myPeserta.id, {
                nama: name,
                email,
                nik: form.nik.trim(),
                no_hp: form.no_hp.trim(),
                asal_sekolah: form.asal_sekolah.trim(),
                alamat: form.alamat.trim(),
                skema_id: form.skema_id,
            });
            notify('Profil dan data peserta berhasil diperbarui.');
        } else {
            notify('Data peserta untuk akun ini belum tersedia.', 'error');
            return;
        }
        setSavedAt(new Date());
    };

    const dirty =
        form.name !== (account.name ?? '') ||
        form.email !== (account.email ?? '') ||
        (!isAdmin &&
            (form.nik !== (myPeserta?.nik ?? '') ||
                form.no_hp !== (myPeserta?.no_hp ?? '') ||
                form.asal_sekolah !== (myPeserta?.asal_sekolah ?? '') ||
                form.alamat !== (myPeserta?.alamat ?? '') ||
                form.skema_id !== (myPeserta?.skema_id ?? '')));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[32px]">
                    Profil
                </h1>
                <p className="mt-1.5 text-[14.5px] text-ink-soft">
                    {isAdmin
                        ? 'Kelola informasi akun yang kamu gunakan untuk mengelola sertifikasi siswa.'
                        : 'Perbarui data diri dan skema sertifikasi yang sedang kamu tempuh.'}
                </p>
            </div>

            <div className="grid items-start gap-4 xl:grid-cols-[0.78fr_1.22fr]">
                <div className="space-y-4">
                    <div className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                        <div className="flex items-center gap-4">
                            <Avatar name={account.name} size="xl" />
                            <div className="min-w-0">
                                <h2 className="truncate text-xl font-semibold leading-tight tracking-[-0.03em] text-ink">
                                    {account.name}
                                </h2>
                                <p className="mt-1 truncate text-sm text-ink-soft">{account.email}</p>
                                <div className="mt-2.5">
                                    <Badge tone={isAdmin ? 'green' : 'blue'} dot>
                                        {isAdmin ? 'Admin' : 'Peserta'}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <dl className="mt-6 space-y-3.5 border-t border-line-soft pt-5">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-xs text-ink-soft">Status akun</dt>
                                <dd className="inline-flex items-center gap-1.5 text-[13px] font-medium text-brand">
                                    <span className="size-1.5 rounded-full bg-brand" /> Aktif
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-xs text-ink-soft">ID akun</dt>
                                <dd className="tabular text-[13px] font-medium text-ink">{account.id}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-xs text-ink-soft">Peran</dt>
                                <dd className="text-[13px] font-medium text-ink">
                                    {isAdmin ? account.title ?? 'Administrator' : 'Peserta sertifikasi'}
                                </dd>
                            </div>
                            {!isAdmin && myPeserta && (
                                <>
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-xs text-ink-soft">Nomor peserta</dt>
                                        <dd className="tabular text-[13px] font-medium text-ink">{myPeserta.id}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-xs text-ink-soft">Status pendaftaran</dt>
                                        <dd>
                                            <StatusBadge status={myPeserta.status} />
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-xs text-ink-soft">Terdaftar sejak</dt>
                                        <dd className="text-[13px] font-medium text-ink">
                                            {formatDate(myPeserta.tanggal_daftar, {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </dd>
                                    </div>
                                </>
                            )}
                        </dl>

                        {!isAdmin && currentScheme && (
                            <div className="mt-5 rounded-2xl border border-line-soft bg-paper p-4">
                                <p className="text-xs text-ink-soft">Skema yang sedang ditempuh</p>
                                <p className="mt-1.5 text-sm font-semibold tracking-[-0.015em] text-ink">
                                    {currentScheme.nama_skema}
                                </p>
                                <p className="mt-0.5 text-xs text-ink-soft">
                                    {currentScheme.kode_skema} · {currentScheme.durasi_jam} jam
                                </p>
                                <Link
                                    to="/panel/skema"
                                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:text-brand-dark"
                                >
                                    Lihat detail skema
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="relative overflow-hidden rounded-[28px] bg-brand-deep p-5 text-white sm:p-6">
                        <div aria-hidden="true" className="fine-grid pointer-events-none absolute inset-0 opacity-45" />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-14 -top-16 size-48 rounded-full bg-[radial-gradient(closest-side,rgba(203,237,131,0.26),rgba(203,237,131,0))]"
                        />
                        <div className="relative">
                            <span className="grid size-10 place-items-center rounded-full bg-white/10 text-mint">
                                <ShieldCheck className="size-[18px]" strokeWidth={1.9} />
                            </span>
                            <h3 className="mt-4 text-lg font-semibold tracking-[-0.025em]">
                                Data kamu tersimpan aman.
                            </h3>
                            <p className="mt-2 text-[13px] leading-relaxed text-white/60">
                                Perubahan pada data diri langsung tercermin di halaman peserta dan proses verifikasi
                                sekolah.
                            </p>
                            <a
                                href="mailto:halo@sertifikasi.sch.id"
                                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-mint transition-colors hover:text-white"
                            >
                                <Mail className="size-4" /> hubungi koordinator
                            </a>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} noValidate className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Informasi akun</h2>
                            <p className="mt-1 text-[13px] text-ink-soft">
                                Nama dan email yang digunakan untuk masuk ke ruang kerja.
                            </p>
                        </div>
                        {savedAt && (
                            <Badge tone="green" dot>
                                Tersimpan
                            </Badge>
                        )}
                    </div>

                    <div className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                        <Field label="Nama lengkap" htmlFor="profile-name" error={errors.name} required>
                            <input
                                id="profile-name"
                                type="text"
                                autoComplete="name"
                                value={form.name}
                                onChange={update('name')}
                                aria-invalid={Boolean(errors.name)}
                                className={fieldInput(Boolean(errors.name))}
                            />
                        </Field>
                        <Field label="Email" htmlFor="profile-email" error={errors.email} required>
                            <input
                                id="profile-email"
                                type="email"
                                autoComplete="email"
                                value={form.email}
                                onChange={update('email')}
                                aria-invalid={Boolean(errors.email)}
                                className={fieldInput(Boolean(errors.email))}
                            />
                        </Field>
                    </div>

                    {!isAdmin && (
                        <>
                            <div className="my-7 h-px bg-line-soft" />
                            <div>
                                <h2 className="text-[17px] font-semibold tracking-[-0.025em] text-ink">Data peserta</h2>
                                <p className="mt-1 text-[13px] text-ink-soft">
                                    Pastikan data berikut sesuai dengan dokumen resmimu.
                                </p>
                            </div>

                            <div className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                                <Field label="NIK" htmlFor="profile-nik" error={errors.nik} hint="16 digit angka." required>
                                    <input
                                        id="profile-nik"
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="1171010101080001"
                                        value={form.nik}
                                        onChange={update('nik', (value) => value.replace(/\D/g, '').slice(0, 16))}
                                        aria-invalid={Boolean(errors.nik)}
                                        className={fieldInput(Boolean(errors.nik), 'tabular')}
                                    />
                                </Field>
                                <Field label="Nomor HP" htmlFor="profile-hp" error={errors.no_hp}>
                                    <input
                                        id="profile-hp"
                                        type="tel"
                                        autoComplete="tel"
                                        placeholder="0812-7710-1001"
                                        value={form.no_hp}
                                        onChange={update('no_hp')}
                                        aria-invalid={Boolean(errors.no_hp)}
                                        className={fieldInput(Boolean(errors.no_hp))}
                                    />
                                </Field>
                                <Field label="Asal sekolah" htmlFor="profile-sekolah" error={errors.asal_sekolah}>
                                    <input
                                        id="profile-sekolah"
                                        type="text"
                                        placeholder="SMK Negeri 2 Banda Aceh"
                                        value={form.asal_sekolah}
                                        onChange={update('asal_sekolah')}
                                        className={fieldInput(false)}
                                    />
                                </Field>
                                <Field label="Skema sertifikasi" htmlFor="profile-skema" error={errors.skema_id} required>
                                    <select
                                        id="profile-skema"
                                        value={form.skema_id}
                                        onChange={update('skema_id')}
                                        aria-invalid={Boolean(errors.skema_id)}
                                        style={{ backgroundImage: selectChevron }}
                                        className={fieldSelect(Boolean(errors.skema_id))}
                                    >
                                        <option value="">Pilih skema</option>
                                        {skemas.map((scheme) => (
                                            <option key={scheme.id} value={scheme.id}>
                                                {scheme.kode_skema} — {scheme.nama_skema}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                                <Field label="Alamat" htmlFor="profile-alamat" error={errors.alamat} className="sm:col-span-2">
                                    <textarea
                                        id="profile-alamat"
                                        rows={3}
                                        placeholder="Alamat tempat tinggal saat ini"
                                        value={form.alamat}
                                        onChange={update('alamat')}
                                        className={fieldTextarea(false)}
                                    />
                                </Field>
                            </div>
                        </>
                    )}

                    <div className="mt-7 flex flex-col-reverse gap-2.5 border-t border-line-soft pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs leading-relaxed text-ink-soft">
                            {dirty ? 'Ada perubahan yang belum disimpan.' : 'Semua perubahan sudah tersimpan.'}
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Button variant="secondary" onClick={handleReset} disabled={!dirty}>
                                <RotateCcw className="size-4" /> Batal
                            </Button>
                            <Button type="submit" disabled={!dirty}>
                                <Save className="size-4" /> Simpan perubahan
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
