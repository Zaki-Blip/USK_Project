import { useState } from 'react';
import { Save } from 'lucide-react';
import { STATUS_PESERTA, toLocalISO } from '../data/seed.js';
import { Button, Field, Modal, fieldInput, fieldSelect, fieldTextarea, selectChevron } from './ui.jsx';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ParticipantFormModal({ peserta, skemas, pesertas, onClose, onSave }) {
    const isEdit = Boolean(peserta);
    const [form, setForm] = useState(() => ({
        nama: peserta?.nama ?? '',
        nik: peserta?.nik ?? '',
        email: peserta?.email ?? '',
        no_hp: peserta?.no_hp ?? '',
        asal_sekolah: peserta?.asal_sekolah ?? '',
        alamat: peserta?.alamat ?? '',
        skema_id: peserta?.skema_id ?? skemas[0]?.id ?? '',
        tanggal_daftar: peserta?.tanggal_daftar ?? toLocalISO(new Date()),
        status: peserta?.status ?? 'Menunggu berkas',
    }));
    const [errors, setErrors] = useState({});

    const update = (key, transform) => (event) => {
        const raw = event.target.value;
        const value = transform ? transform(raw) : raw;
        setForm((current) => ({ ...current, [key]: value }));
        setErrors((current) => ({ ...current, [key]: undefined }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const nextErrors = {};
        const nama = form.nama.trim();
        const email = form.email.trim().toLowerCase();
        const nik = form.nik.trim();
        const phoneDigits = form.no_hp.replace(/\D/g, '');

        if (!nama) nextErrors.nama = 'Nama lengkap wajib diisi.';
        else if (nama.length < 2) nextErrors.nama = 'Nama terlalu pendek.';

        if (!nik) nextErrors.nik = 'NIK wajib diisi.';
        else if (!/^\d{16}$/.test(nik)) nextErrors.nik = 'NIK harus terdiri dari 16 digit angka.';

        if (!email) nextErrors.email = 'Email wajib diisi.';
        else if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Format email belum tepat.';
        else {
            const duplicate = pesertas.some(
                (item) => item.email.toLowerCase() === email && item.id !== peserta?.id,
            );
            if (duplicate) nextErrors.email = 'Email sudah dipakai peserta lain.';
        }

        if (form.no_hp.trim() && (phoneDigits.length < 9 || phoneDigits.length > 15)) {
            nextErrors.no_hp = 'Nomor HP harus 9–15 digit angka.';
        }

        if (!form.skema_id) nextErrors.skema_id = 'Skema sertifikasi wajib dipilih.';
        if (!form.tanggal_daftar) nextErrors.tanggal_daftar = 'Tanggal daftar wajib diisi.';
        if (!STATUS_PESERTA.includes(form.status)) nextErrors.status = 'Status tidak dikenali.';

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        onSave({
            nama,
            nik,
            email,
            no_hp: form.no_hp.trim(),
            asal_sekolah: form.asal_sekolah.trim(),
            alamat: form.alamat.trim(),
            skema_id: form.skema_id,
            tanggal_daftar: form.tanggal_daftar,
            status: form.status,
        });
    };

    return (
        <Modal
            title={isEdit ? 'Edit data peserta' : 'Tambah peserta'}
            description={
                isEdit
                    ? 'Perbarui informasi peserta dan status verifikasinya.'
                    : 'Lengkapi data peserta baru, lalu simpan ke daftar sertifikasi.'
            }
            onClose={onClose}
            size="lg"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="submit" form="participant-form">
                        <Save className="size-4" />
                        {isEdit ? 'Simpan perubahan' : 'Simpan peserta'}
                    </Button>
                </>
            }
        >
            <form id="participant-form" onSubmit={handleSubmit} noValidate className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                <Field label="Nama lengkap" htmlFor="pf-nama" error={errors.nama} required>
                    <input
                        id="pf-nama"
                        type="text"
                        placeholder="Nama sesuai ijazah"
                        value={form.nama}
                        onChange={update('nama')}
                        aria-invalid={Boolean(errors.nama)}
                        className={fieldInput(Boolean(errors.nama))}
                    />
                </Field>

                <Field label="NIK" htmlFor="pf-nik" error={errors.nik} hint="16 digit angka sesuai kartu identitas." required>
                    <input
                        id="pf-nik"
                        type="text"
                        inputMode="numeric"
                        placeholder="1171010101080001"
                        value={form.nik}
                        onChange={update('nik', (value) => value.replace(/\D/g, '').slice(0, 16))}
                        aria-invalid={Boolean(errors.nik)}
                        className={fieldInput(Boolean(errors.nik), 'tabular')}
                    />
                </Field>

                <Field label="Email" htmlFor="pf-email" error={errors.email} required>
                    <input
                        id="pf-email"
                        type="email"
                        placeholder="nama@sekolah.sch.id"
                        value={form.email}
                        onChange={update('email')}
                        aria-invalid={Boolean(errors.email)}
                        className={fieldInput(Boolean(errors.email))}
                    />
                </Field>

                <Field label="Nomor HP" htmlFor="pf-hp" error={errors.no_hp}>
                    <input
                        id="pf-hp"
                        type="tel"
                        placeholder="0812-7710-1001"
                        value={form.no_hp}
                        onChange={update('no_hp')}
                        aria-invalid={Boolean(errors.no_hp)}
                        className={fieldInput(Boolean(errors.no_hp))}
                    />
                </Field>

                <Field label="Asal sekolah" htmlFor="pf-sekolah" error={errors.asal_sekolah}>
                    <input
                        id="pf-sekolah"
                        type="text"
                        placeholder="SMK Negeri 2 Banda Aceh"
                        value={form.asal_sekolah}
                        onChange={update('asal_sekolah')}
                        className={fieldInput(false)}
                    />
                </Field>

                <Field label="Skema sertifikasi" htmlFor="pf-skema" error={errors.skema_id} required>
                    <select
                        id="pf-skema"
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

                <Field label="Tanggal daftar" htmlFor="pf-tanggal" error={errors.tanggal_daftar} required>
                    <input
                        id="pf-tanggal"
                        type="date"
                        value={form.tanggal_daftar}
                        onChange={update('tanggal_daftar')}
                        aria-invalid={Boolean(errors.tanggal_daftar)}
                        className={fieldInput(Boolean(errors.tanggal_daftar))}
                    />
                </Field>

                <Field label="Status verifikasi" htmlFor="pf-status" error={errors.status} required>
                    <select
                        id="pf-status"
                        value={form.status}
                        onChange={update('status')}
                        aria-invalid={Boolean(errors.status)}
                        style={{ backgroundImage: selectChevron }}
                        className={fieldSelect(Boolean(errors.status))}
                    >
                        {STATUS_PESERTA.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field label="Alamat" htmlFor="pf-alamat" error={errors.alamat} className="sm:col-span-2">
                    <textarea
                        id="pf-alamat"
                        rows={3}
                        placeholder="Alamat tempat tinggal saat ini"
                        value={form.alamat}
                        onChange={update('alamat')}
                        className={fieldTextarea(false)}
                    />
                </Field>
            </form>
        </Modal>
    );
}
