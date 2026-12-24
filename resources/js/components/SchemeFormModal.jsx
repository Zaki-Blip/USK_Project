import { useState } from 'react';
import { Save } from 'lucide-react';
import { KATEGORI, MODE_SKEMA } from '../data/seed.js';
import { Button, Field, Modal, fieldInput, fieldSelect, fieldTextarea, selectChevron } from './ui.jsx';

const CODE_PATTERN = /^[A-Z]{2,6}-[A-Z0-9]{2,6}-?[0-9]{0,4}$/;

export default function SchemeFormModal({ scheme, skemas, onClose, onSave }) {
    const isEdit = Boolean(scheme);
    const [form, setForm] = useState(() => ({
        kode_skema: scheme?.kode_skema ?? '',
        nama_skema: scheme?.nama_skema ?? '',
        kategori: scheme?.kategori ?? KATEGORI[0],
        durasi_jam: String(scheme?.durasi_jam ?? 36),
        mode: scheme?.mode ?? MODE_SKEMA[0],
        kuota: String(scheme?.kuota ?? 36),
        deskripsi: scheme?.deskripsi ?? '',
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
        const kode = form.kode_skema.trim().toUpperCase();
        const nama = form.nama_skema.trim();
        const durasi = Number(form.durasi_jam);
        const kuota = Number(form.kuota);
        const deskripsi = form.deskripsi.trim();

        if (!kode) nextErrors.kode_skema = 'Kode skema wajib diisi.';
        else if (!CODE_PATTERN.test(kode)) nextErrors.kode_skema = 'Gunakan format seperti JWD-2026 atau SKM-WEB-01.';
        else if (skemas.some((item) => item.kode_skema.toUpperCase() === kode && item.id !== scheme?.id)) {
            nextErrors.kode_skema = 'Kode skema sudah dipakai.';
        }

        if (!nama) nextErrors.nama_skema = 'Nama skema wajib diisi.';
        else if (nama.length > 150) nextErrors.nama_skema = 'Nama skema maksimal 150 karakter.';

        if (!KATEGORI.includes(form.kategori)) nextErrors.kategori = 'Pilih kategori yang tersedia.';
        if (!Number.isFinite(durasi) || durasi < 1 || durasi > 200 || !Number.isInteger(durasi)) {
            nextErrors.durasi_jam = 'Durasi harus bilangan bulat 1–200 jam.';
        }
        if (!MODE_SKEMA.includes(form.mode)) nextErrors.mode = 'Pilih mode pelaksanaan.';
        if (!Number.isFinite(kuota) || kuota < 1 || kuota > 200 || !Number.isInteger(kuota)) {
            nextErrors.kuota = 'Kuota harus bilangan bulat 1–200 peserta.';
        }
        if (deskripsi.length > 500) nextErrors.deskripsi = 'Deskripsi maksimal 500 karakter.';

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        onSave({
            kode_skema: kode,
            nama_skema: nama,
            kategori: form.kategori,
            durasi_jam: durasi,
            mode: form.mode,
            kuota,
            deskripsi,
        });
    };

    return (
        <Modal
            title={isEdit ? 'Edit skema' : 'Tambah skema'}
            description={
                isEdit
                    ? 'Perbarui informasi program sertifikasi yang ditampilkan kepada peserta.'
                    : 'Buat program sertifikasi baru lengkap dengan durasi, mode, dan kuotanya.'
            }
            onClose={onClose}
            size="lg"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="submit" form="scheme-form">
                        <Save className="size-4" />
                        {isEdit ? 'Simpan perubahan' : 'Simpan skema'}
                    </Button>
                </>
            }
        >
            <form id="scheme-form" onSubmit={handleSubmit} noValidate className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                <Field
                    label="Kode skema"
                    htmlFor="sf-kode"
                    error={errors.kode_skema}
                    hint="Huruf kapital, contoh JWD-2026 atau SKM-WEB-01."
                    required
                >
                    <input
                        id="sf-kode"
                        type="text"
                        placeholder="JWD-2026"
                        value={form.kode_skema}
                        onChange={update('kode_skema', (value) => value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20))}
                        aria-invalid={Boolean(errors.kode_skema)}
                        className={fieldInput(Boolean(errors.kode_skema), 'uppercase tracking-wide')}
                    />
                </Field>

                <Field label="Nama skema" htmlFor="sf-nama" error={errors.nama_skema} required>
                    <input
                        id="sf-nama"
                        type="text"
                        placeholder="Junior Web Developer"
                        value={form.nama_skema}
                        onChange={update('nama_skema')}
                        aria-invalid={Boolean(errors.nama_skema)}
                        className={fieldInput(Boolean(errors.nama_skema))}
                    />
                </Field>

                <Field label="Kategori" htmlFor="sf-kategori" error={errors.kategori} required>
                    <select
                        id="sf-kategori"
                        value={form.kategori}
                        onChange={update('kategori')}
                        aria-invalid={Boolean(errors.kategori)}
                        style={{ backgroundImage: selectChevron }}
                        className={fieldSelect(Boolean(errors.kategori))}
                    >
                        {KATEGORI.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field label="Mode pelaksanaan" htmlFor="sf-mode" error={errors.mode} required>
                    <select
                        id="sf-mode"
                        value={form.mode}
                        onChange={update('mode')}
                        aria-invalid={Boolean(errors.mode)}
                        style={{ backgroundImage: selectChevron }}
                        className={fieldSelect(Boolean(errors.mode))}
                    >
                        {MODE_SKEMA.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field label="Durasi (jam)" htmlFor="sf-durasi" error={errors.durasi_jam} required>
                    <input
                        id="sf-durasi"
                        type="number"
                        min="1"
                        max="200"
                        step="1"
                        inputMode="numeric"
                        value={form.durasi_jam}
                        onChange={update('durasi_jam')}
                        aria-invalid={Boolean(errors.durasi_jam)}
                        className={fieldInput(Boolean(errors.durasi_jam))}
                    />
                </Field>

                <Field label="Kuota peserta" htmlFor="sf-kuota" error={errors.kuota} required>
                    <input
                        id="sf-kuota"
                        type="number"
                        min="1"
                        max="200"
                        step="1"
                        inputMode="numeric"
                        value={form.kuota}
                        onChange={update('kuota')}
                        aria-invalid={Boolean(errors.kuota)}
                        className={fieldInput(Boolean(errors.kuota))}
                    />
                </Field>

                <Field
                    label="Deskripsi"
                    htmlFor="sf-deskripsi"
                    error={errors.deskripsi}
                    hint={`${form.deskripsi.length}/500 karakter. Jelaskan kompetensi utama yang diuji.`}
                    className="sm:col-span-2"
                >
                    <textarea
                        id="sf-deskripsi"
                        rows={4}
                        placeholder="Tuliskan ringkasan kompetensi yang menjadi fokus skema ini."
                        value={form.deskripsi}
                        onChange={update('deskripsi')}
                        aria-invalid={Boolean(errors.deskripsi)}
                        className={fieldTextarea(Boolean(errors.deskripsi))}
                    />
                </Field>
            </form>
        </Modal>
    );
}
