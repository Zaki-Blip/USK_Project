import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
    SESSION_KEY,
    STATUS_META,
    STORAGE_KEY,
    STORE_VERSION,
    buildSeed,
    toLocalISO,
} from '../data/seed.js';

const AppContext = createContext(null);

const ICON_BY_CATEGORY = {
    'Teknologi Digital': 'code',
    'Ekonomi Kreatif': 'palette',
    'Bisnis & Manajemen': 'briefcase',
};

function loadStore() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (
                parsed &&
                parsed.version === STORE_VERSION &&
                Array.isArray(parsed.skemas) &&
                Array.isArray(parsed.pesertas) &&
                Array.isArray(parsed.accounts)
            ) {
                return {
                    ...buildSeed(),
                    ...parsed,
                };
            }
        }
    } catch {
        // Penyimpanan lokal tidak tersedia atau datanya tidak terbaca.
    }
    return buildSeed();
}

function loadSession() {
    try {
        return window.localStorage.getItem(SESSION_KEY);
    } catch {
        return null;
    }
}

function nextPesertaId(pesertas) {
    const numbers = pesertas.map((item) => Number(String(item.id).replace(/\D/g, '')) || 0);
    return `P-${Math.max(1000, ...numbers) + 1}`;
}

function nextSkemaId(skemas) {
    const numbers = skemas.map((item) => Number(String(item.id).replace(/\D/g, '')) || 0);
    return `S-${String(Math.max(0, ...numbers) + 1).padStart(2, '0')}`;
}

function nextAccountId(accounts) {
    const numbers = accounts.map((item) => Number(String(item.id).replace(/\D/g, '')) || 0);
    return `U-${String(Math.max(0, ...numbers) + 1).padStart(2, '0')}`;
}

export function AppProvider({ children }) {
    const [store, setStore] = useState(loadStore);
    const [sessionId, setSessionId] = useState(loadSession);
    const [toasts, setToasts] = useState([]);
    const toastId = useRef(0);

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
        } catch {
            // Lewati penyimpanan bila kuota atau akses penyimpanan tidak tersedia.
        }
    }, [store]);

    useEffect(() => {
        try {
            if (sessionId) {
                window.localStorage.setItem(SESSION_KEY, sessionId);
            } else {
                window.localStorage.removeItem(SESSION_KEY);
            }
        } catch {
            // Lewati penyimpanan sesi bila penyimpanan lokal tidak tersedia.
        }
    }, [sessionId]);

    const account = useMemo(
        () => store.accounts.find((item) => item.id === sessionId) ?? null,
        [store.accounts, sessionId],
    );

    const dismissToast = useCallback((id) => {
        setToasts((current) => current.filter((item) => item.id !== id));
    }, []);

    const notify = useCallback(
        (message, tone = 'success', title) => {
            toastId.current += 1;
            const id = toastId.current;
            setToasts((current) => [...current.slice(-3), { id, message, tone, title }]);
            window.setTimeout(() => {
                setToasts((current) => current.filter((item) => item.id !== id));
            }, 4200);
        },
        [],
    );

    const login = useCallback(
        (email, password) => {
            const normalized = String(email ?? '').trim().toLowerCase();
            const found = store.accounts.find((item) => item.email.toLowerCase() === normalized);
            if (!found) {
                return { ok: false, error: 'Email belum terdaftar. Periksa kembali atau daftar akun baru.' };
            }
            if (found.password !== password) {
                return { ok: false, error: 'Kata sandi belum sesuai. Coba periksa kembali.' };
            }
            setSessionId(found.id);
            notify(`Selamat datang kembali, ${found.name.split(' ')[0]}.`);
            return { ok: true, account: found };
        },
        [notify, store.accounts],
    );

    const quickLogin = useCallback(
        (role) => {
            const preferred = role === 'admin' ? 'U-01' : 'U-02';
            const found =
                store.accounts.find((item) => item.id === preferred) ??
                store.accounts.find((item) => item.role === role && (role === 'admin' || item.pesertaId));
            if (!found) {
                return { ok: false, error: 'Akun untuk peran tersebut belum tersedia.' };
            }
            setSessionId(found.id);
            notify(`Masuk sebagai ${found.role === 'admin' ? 'admin' : 'peserta'}.`);
            return { ok: true, account: found };
        },
        [notify, store.accounts],
    );

    const register = useCallback(
        ({ name, email, password, skema_id }) => {
            const normalizedEmail = String(email ?? '').trim().toLowerCase();
            const emailTaken =
                store.accounts.some((item) => item.email.toLowerCase() === normalizedEmail) ||
                store.pesertas.some((item) => item.email.toLowerCase() === normalizedEmail);
            if (emailTaken) {
                return { ok: false, error: 'Email sudah digunakan. Gunakan email lain atau masuk ke akunmu.' };
            }
            const scheme = store.skemas.find((item) => item.id === skema_id);
            if (!scheme) {
                return { ok: false, error: 'Pilih skema sertifikasi yang tersedia.' };
            }

            const newAccount = {
                id: nextAccountId(store.accounts),
                name: String(name).trim(),
                email: normalizedEmail,
                password,
                role: 'peserta',
                title: 'Peserta',
            };

            const newPeserta = {
                id: nextPesertaId(store.pesertas),
                nik: '',
                nama: String(name).trim(),
                email: normalizedEmail,
                no_hp: '',
                asal_sekolah: '',
                alamat: '',
                skema_id,
                tanggal_daftar: toLocalISO(new Date()),
                status: 'Menunggu berkas',
            };
            newAccount.pesertaId = newPeserta.id;

            setStore((current) => ({
                ...current,
                accounts: [...current.accounts, newAccount],
                pesertas: [newPeserta, ...current.pesertas],
            }));
            setSessionId(newAccount.id);
            notify(`Akun berhasil dibuat. Selamat datang, ${newAccount.name.split(' ')[0]}.`);
            return { ok: true, account: newAccount, peserta: newPeserta };
        },
        [notify, store.accounts, store.pesertas, store.skemas],
    );

    const logout = useCallback(() => {
        setSessionId(null);
        notify('Kamu telah keluar dari akun.', 'info');
    }, [notify]);

    const updateAccount = useCallback((accountId, data) => {
        setStore((current) => ({
            ...current,
            accounts: current.accounts.map((item) =>
                item.id === accountId
                    ? {
                          ...item,
                          name: data.name !== undefined ? String(data.name).trim() : item.name,
                          email: data.email !== undefined ? String(data.email).trim().toLowerCase() : item.email,
                      }
                    : item,
            ),
        }));
    }, []);

    const addPeserta = useCallback(
        (data) => {
            const created = {
                ...data,
                id: nextPesertaId(store.pesertas),
                nik: String(data.nik ?? '').trim(),
                nama: String(data.nama ?? '').trim(),
                email: String(data.email ?? '').trim().toLowerCase(),
            };
            setStore((current) => ({ ...current, pesertas: [created, ...current.pesertas] }));
            return { ok: true, peserta: created };
        },
        [store.pesertas],
    );

    const updatePeserta = useCallback((id, data) => {
        setStore((current) => {
            const nextPesertas = current.pesertas.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          ...data,
                          nik: data.nik !== undefined ? String(data.nik).trim() : item.nik,
                          nama: data.nama !== undefined ? String(data.nama).trim() : item.nama,
                          email: data.email !== undefined ? String(data.email).trim().toLowerCase() : item.email,
                      }
                    : item,
            );
            const nextAccounts = current.accounts.map((item) => {
                if (item.pesertaId !== id) return item;
                const updated = nextPesertas.find((p) => p.id === id);
                return {
                    ...item,
                    name: updated?.nama ?? item.name,
                    email: updated?.email ?? item.email,
                };
            });
            return { ...current, pesertas: nextPesertas, accounts: nextAccounts };
        });
        return { ok: true };
    }, []);

    const deletePeserta = useCallback(
        (id) => {
            const linked = store.accounts.some((item) => item.pesertaId === id);
            if (linked) {
                return {
                    ok: false,
                    error: 'Peserta ini terhubung dengan akun aktif. Nonaktifkan keterkaitan akun terlebih dahulu.',
                };
            }
            setStore((current) => ({
                ...current,
                pesertas: current.pesertas.filter((item) => item.id !== id),
            }));
            return { ok: true };
        },
        [store.accounts],
    );

    const addSkema = useCallback(
        (data) => {
            const created = {
                ...data,
                id: nextSkemaId(store.skemas),
                kode_skema: String(data.kode_skema ?? '').trim().toUpperCase(),
                nama_skema: String(data.nama_skema ?? '').trim(),
                icon: ICON_BY_CATEGORY[data.kategori] ?? 'code',
            };
            setStore((current) => ({ ...current, skemas: [...current.skemas, created] }));
            return { ok: true, skema: created };
        },
        [store.skemas],
    );

    const updateSkema = useCallback((id, data) => {
        setStore((current) => ({
            ...current,
            skemas: current.skemas.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          ...data,
                          kode_skema: String(data.kode_skema ?? item.kode_skema).trim().toUpperCase(),
                          nama_skema: String(data.nama_skema ?? item.nama_skema).trim(),
                          icon: data.kategori ? ICON_BY_CATEGORY[data.kategori] ?? item.icon : item.icon,
                      }
                    : item,
            ),
        }));
        return { ok: true };
    }, []);

    const deleteSkema = useCallback(
        (id) => {
            const total = store.pesertas.filter((item) => item.skema_id === id).length;
            if (total > 0) {
                return {
                    ok: false,
                    error: `Skema tidak dapat dihapus karena masih digunakan oleh ${total} peserta.`,
                };
            }
            setStore((current) => ({
                ...current,
                skemas: current.skemas.filter((item) => item.id !== id),
                agendas: current.agendas.filter((item) => item.skema_id !== id),
            }));
            return { ok: true };
        },
        [store.pesertas],
    );

    const markNotificationRead = useCallback((id) => {
        setStore((current) => ({
            ...current,
            notifications: current.notifications.map((item) =>
                item.id === id ? { ...item, read: true } : item,
            ),
        }));
    }, []);

    const markAllNotificationsRead = useCallback(() => {
        if (!account) return;
        setStore((current) => ({
            ...current,
            notifications: current.notifications.map((item) =>
                item.audience === account.role ? { ...item, read: true } : item,
            ),
        }));
    }, [account]);

    const notifications = useMemo(() => {
        if (!account) return [];
        return store.notifications
            .filter((item) => item.audience === account.role)
            .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    }, [account, store.notifications]);

    const value = useMemo(
        () => ({
            skemas: store.skemas,
            pesertas: store.pesertas,
            agendas: store.agendas,
            accounts: store.accounts,
            notifications,
            unreadCount: notifications.filter((item) => !item.read).length,
            account,
            isAuthenticated: Boolean(account),
            statusMeta: STATUS_META,
            toasts,
            notify,
            dismissToast,
            login,
            quickLogin,
            register,
            logout,
            updateAccount,
            addPeserta,
            updatePeserta,
            deletePeserta,
            addSkema,
            updateSkema,
            deleteSkema,
            markNotificationRead,
            markAllNotificationsRead,
        }),
        [
            account,
            addPeserta,
            addSkema,
            deletePeserta,
            deleteSkema,
            dismissToast,
            login,
            logout,
            markAllNotificationsRead,
            markNotificationRead,
            notifications,
            notify,
            quickLogin,
            register,
            store.accounts,
            store.agendas,
            store.pesertas,
            store.skemas,
            toasts,
            updateAccount,
            updatePeserta,
            updateSkema,
        ],
    );

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp harus dipakai di dalam AppProvider.');
    }
    return context;
}
