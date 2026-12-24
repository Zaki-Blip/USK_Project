import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    Check,
    Eye,
    EyeOff,
    GraduationCap,
    Layers3,
    Lock,
    Mail,
    ShieldCheck,
    User,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { Logo } from '../components/Logo.jsx';
import { Avatar, Button, Field, buttonStyles, fieldInput, fieldSelect, selectChevron } from '../components/ui.jsx';
import { usePageTitle } from '../lib/hooks.js';
import { cn } from '../lib/utils.js';

const BENEFITS = [
    'Pantau status verifikasi tanpa perlu bertanya ulang.',
    'Kelola data peserta dan skema dari satu ruang kerja.',
    'Sertifikat digital siap dibagikan begitu terbit.',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage({ mode }) {
    const isLogin = mode === 'login';
    usePageTitle(isLogin ? 'Masuk' : 'Daftar');
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const { login, register, quickLogin, isAuthenticated, skemas, account } = useApp();

    const [form, setForm] = useState({
        name: '',
        email: '',
        skema_id: searchParams.get('skema') ?? '',
        password: '',
        password_confirmation: '',
    });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const redirectTo = useMemo(() => {
        const from = location.state?.from;
        return typeof from === 'string' && from.startsWith('/') ? from : '/panel';
    }, [location.state]);

    useEffect(() => {
        setErrors({});
        setFormError('');
        setShowPassword(false);
        setForm((current) => ({
            ...current,
            password: '',
            password_confirmation: '',
            skema_id: !isLogin ? searchParams.get('skema') ?? current.skema_id : current.skema_id,
        }));
    }, [isLogin, searchParams]);

    if (isAuthenticated) {
        return <Navigate to={redirectTo} replace />;
    }

    const update = (key) => (event) => {
        const value = event.target.value;
        setForm((current) => ({ ...current, [key]: value }));
        setErrors((current) => ({ ...current, [key]: undefined }));
        setFormError('');
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const nextErrors = {};
        const email = form.email.trim().toLowerCase();

        if (!email) nextErrors.email = 'Email wajib diisi.';
        else if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Format email belum tepat.';

        if (!form.password) nextErrors.password = 'Kata sandi wajib diisi.';

        if (!isLogin) {
            if (!form.name.trim()) nextErrors.name = 'Nama lengkap wajib diisi.';
            else if (form.name.trim().length < 2) nextErrors.name = 'Nama terlalu pendek.';
            if (!form.skema_id) nextErrors.skema_id = 'Pilih salah satu skema.';
            if (form.password && form.password.length < 6) nextErrors.password = 'Kata sandi minimal 6 karakter.';
            if (!form.password_confirmation) nextErrors.password_confirmation = 'Konfirmasi kata sandi wajib diisi.';
            else if (form.password !== form.password_confirmation) {
                nextErrors.password_confirmation = 'Konfirmasi kata sandi belum cocok.';
            }
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        if (isLogin) {
            const result = login(email, form.password);
            if (!result.ok) {
                setFormError(result.error);
                return;
            }
            navigate(redirectTo, { replace: true });
            return;
        }

        const result = register({
            name: form.name,
            email,
            password: form.password,
            skema_id: form.skema_id,
        });
        if (!result.ok) {
            setFormError(result.error);
            return;
        }
        navigate('/panel', { replace: true });
    };

    const handleQuickLogin = (role) => {
        const result = quickLogin(role);
        if (!result.ok) {
            setFormError(result.error);
            return;
        }
        const destination = role === 'admin' && redirectTo.startsWith('/panel/peserta') ? redirectTo : '/panel';
        navigate(destination, { replace: true });
    };

    const filledPassword = showPassword ? 'text' : 'password';

    return (
        <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[1fr_0.92fr]">
            <div className="flex min-h-screen flex-col px-5 py-5 sm:px-8 lg:px-12">
                <div className="flex items-center justify-between">
                    <Link to="/" aria-label="Sertifikasi Siswa — Beranda" className="rounded-xl">
                        <Logo />
                    </Link>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-white hover:text-ink"
                    >
                        <ArrowLeft className="size-4" />
                        <span className="hidden sm:inline">Kembali ke beranda</span>
                        <span className="sm:hidden">Beranda</span>
                    </Link>
                </div>

                <main className="flex flex-1 items-center justify-center py-10 sm:py-14">
                    <div className="w-full max-w-[430px]">
                        <p className="text-sm font-medium text-brand">{isLogin ? 'Ruang kerja' : 'Pendaftaran peserta'}</p>
                        <h1 className="mt-2.5 text-[34px] font-semibold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[40px]">
                            {isLogin ? 'Selamat datang kembali.' : 'Mulai perjalanan sertifikasimu.'}
                        </h1>
                        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                            {isLogin
                                ? 'Masuk untuk melanjutkan pendaftaran dan memantau status sertifikasi.'
                                : 'Buat akun peserta, pilih skema, lalu lengkapi biodata di ruang kerja.'}
                        </p>

                        {formError && (
                            <div
                                role="alert"
                                className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose/20 bg-rose-soft px-4 py-3 text-sm text-rose"
                            >
                                <AlertCircle className="mt-0.5 size-[18px] shrink-0" />
                                <p className="leading-snug">{formError}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
                            {!isLogin && (
                                <Field label="Nama lengkap" htmlFor="name" error={errors.name} required>
                                    <div className="relative">
                                        <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                                        <input
                                            id="name"
                                            name="name"
                                            type="text"
                                            autoComplete="name"
                                            placeholder="Nama sesuai ijazah"
                                            value={form.name}
                                            onChange={update('name')}
                                            aria-invalid={Boolean(errors.name)}
                                            className={fieldInput(Boolean(errors.name), 'pl-10')}
                                        />
                                    </div>
                                </Field>
                            )}

                            <Field label="Email" htmlFor="email" error={errors.email} required>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="nama@sekolah.sch.id"
                                        value={form.email}
                                        onChange={update('email')}
                                        aria-invalid={Boolean(errors.email)}
                                        className={fieldInput(Boolean(errors.email), 'pl-10')}
                                    />
                                </div>
                            </Field>

                            {!isLogin && (
                                <Field label="Skema yang diminati" htmlFor="skema_id" error={errors.skema_id} required>
                                    <div className="relative">
                                        <Layers3 className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                                        <select
                                            id="skema_id"
                                            name="skema_id"
                                            value={form.skema_id}
                                            onChange={update('skema_id')}
                                            aria-invalid={Boolean(errors.skema_id)}
                                            style={{ backgroundImage: selectChevron }}
                                            className={fieldSelect(Boolean(errors.skema_id), 'pl-10')}
                                        >
                                            <option value="">Pilih skema sertifikasi</option>
                                            {skemas.map((scheme) => (
                                                <option key={scheme.id} value={scheme.id}>
                                                    {scheme.kode_skema} — {scheme.nama_skema}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </Field>
                            )}

                            <Field label="Kata sandi" htmlFor="password" error={errors.password} required>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                                    <input
                                        id="password"
                                        name="password"
                                        type={filledPassword}
                                        autoComplete={isLogin ? 'current-password' : 'new-password'}
                                        placeholder={isLogin ? 'Masukkan kata sandi' : 'Minimal 6 karakter'}
                                        value={form.password}
                                        onChange={update('password')}
                                        aria-invalid={Boolean(errors.password)}
                                        className={fieldInput(Boolean(errors.password), 'pl-10 pr-11')}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((value) => !value)}
                                        aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                        className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-faint transition-colors hover:bg-line-soft hover:text-ink"
                                    >
                                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>
                                </div>
                            </Field>

                            {!isLogin && (
                                <Field
                                    label="Konfirmasi kata sandi"
                                    htmlFor="password_confirmation"
                                    error={errors.password_confirmation}
                                    required
                                >
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                                        <input
                                            id="password_confirmation"
                                            name="password_confirmation"
                                            type={filledPassword}
                                            autoComplete="new-password"
                                            placeholder="Ulangi kata sandi"
                                            value={form.password_confirmation}
                                            onChange={update('password_confirmation')}
                                            aria-invalid={Boolean(errors.password_confirmation)}
                                            className={fieldInput(Boolean(errors.password_confirmation), 'pl-10')}
                                        />
                                    </div>
                                </Field>
                            )}

                            <Button type="submit" size="lg" className="mt-2 w-full">
                                {isLogin ? 'Masuk ke ruang kerja' : 'Buat akun peserta'}
                                <ArrowRight className="size-4" />
                            </Button>
                        </form>

                        {isLogin && (
                            <>
                                <div className="my-6 flex items-center gap-3">
                                    <span className="h-px flex-1 bg-line" />
                                    <span className="text-xs font-medium text-ink-faint">Akses cepat</span>
                                    <span className="h-px flex-1 bg-line" />
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    <Button
                                        variant="secondary"
                                        className="w-full"
                                        onClick={() => handleQuickLogin('admin')}
                                    >
                                        <ShieldCheck className="size-4 text-brand" /> Admin
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        className="w-full"
                                        onClick={() => handleQuickLogin('peserta')}
                                    >
                                        <GraduationCap className="size-4 text-brand" /> Peserta
                                    </Button>
                                </div>
                                <p className="mt-2.5 text-center text-xs leading-relaxed text-ink-faint">
                                    Pilih peran untuk langsung membuka ruang kerja yang sesuai.
                                </p>
                            </>
                        )}

                        <p className="mt-7 text-center text-sm text-ink-soft">
                            {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
                            <Link
                                to={isLogin ? '/daftar' : '/masuk'}
                                className="font-semibold text-brand transition-colors hover:text-brand-dark"
                            >
                                {isLogin ? 'Daftar sebagai peserta' : 'Masuk sekarang'}
                            </Link>
                        </p>

                        {!isLogin && (
                            <p className="mt-4 text-center text-xs leading-relaxed text-ink-faint">
                                Dengan mendaftar, kamu menyetujui ketentuan layanan dan kebijakan privasi sekolah.
                            </p>
                        )}
                    </div>
                </main>

                <p className="text-center text-xs text-ink-faint lg:text-left">
                    © 2026 Sertifikasi Siswa. Dibangun untuk pendidikan vokasi Indonesia.
                </p>
            </div>

            <aside className="relative m-3 hidden min-h-[calc(100vh-1.5rem)] overflow-hidden rounded-[36px] bg-brand-deep p-12 text-white lg:sticky lg:top-3 lg:flex lg:h-[calc(100vh-1.5rem)] lg:flex-col lg:justify-between">
                <div aria-hidden="true" className="fine-grid pointer-events-none absolute inset-0 opacity-50" />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-28 -top-24 size-[460px] rounded-full bg-[radial-gradient(closest-side,rgba(203,237,131,0.28),rgba(203,237,131,0))]"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-32 -left-24 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.08),rgba(255,255,255,0))]"
                />

                <div className="relative">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-mint">
                        <BadgeCheck className="size-4" /> Ruang kerja sertifikasi
                    </span>
                    <h2 className="mt-7 max-w-[440px] text-[40px] font-semibold leading-[1.02] tracking-[-0.04em] xl:text-[48px]">
                        Satu ruang untuk seluruh perjalanan sertifikasi.
                    </h2>
                    <p className="mt-5 max-w-[390px] font-serif text-[24px] italic leading-snug text-mint/90">
                        Tenang, jelas, dan terdokumentasi.
                    </p>

                    <ul className="mt-9 space-y-3.5">
                        {BENEFITS.map((benefit) => (
                            <li key={benefit} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-white/72">
                                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint/15 text-mint">
                                    <Check className="size-3" strokeWidth={2.6} />
                                </span>
                                {benefit}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="relative rounded-[28px] border border-white/12 bg-white/[0.06] p-5 backdrop-blur-sm">
                    <div className="flex items-start gap-3.5">
                        <Avatar name="Nadia Putri" size="md" />
                        <div>
                            <p className="text-sm leading-relaxed text-white/85">
                                “Semua berkas peserta bisa dilihat statusnya dalam sekali buka. Pendampingan jadi lebih
                                cepat dan terarah.”
                            </p>
                            <div className="mt-3">
                                <p className="text-[13px] font-semibold text-white">Nadia Putri</p>
                                <p className="text-xs text-white/50">Koordinator Sertifikasi</p>
                            </div>
                        </div>
                    </div>
                    <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
                        {[
                            ['24', 'Peserta'],
                            ['6', 'Skema'],
                            ['3', 'Kategori'],
                        ].map(([value, label]) => (
                            <div key={label}>
                                <p className="tabular text-2xl font-semibold tracking-[-0.03em] text-mint">{value}</p>
                                <p className="mt-0.5 text-xs text-white/50">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </aside>
        </div>
    );
}
