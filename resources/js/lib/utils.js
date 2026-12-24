export function cn(...values) {
    return values.flat(Infinity).filter(Boolean).join(' ');
}

const DATE_LOCALE = 'id-ID';

export function parseLocalDate(value) {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split('-').map(Number);
        return new Date(year, month - 1, day, 12, 0, 0, 0);
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDate(value, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
    const date = parseLocalDate(value);
    if (!date) return '—';
    return new Intl.DateTimeFormat(DATE_LOCALE, options).format(date);
}

export function formatShortDate(value) {
    return formatDate(value, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatNumber(value) {
    return new Intl.NumberFormat(DATE_LOCALE).format(Number(value) || 0);
}

export function initials(name = '') {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

const AVATAR_TONES = [
    'bg-[#E4F0E7] text-[#0F5C43]',
    'bg-[#F7EEDC] text-[#8A5A16]',
    'bg-[#E7EEF7] text-[#2F5A86]',
    'bg-[#F1E9F4] text-[#6F477D]',
    'bg-[#F7E8E6] text-[#994545]',
    'bg-[#EAF3DA] text-[#4B6B1F]',
];

export function avatarTone(seed = '') {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
        hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    }
    return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function relativeTime(isoString) {
    const then = new Date(isoString).getTime();
    if (Number.isNaN(then)) return '';
    const diff = Math.max(0, Date.now() - then);
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Baru saja';
    if (minutes < 60) return `${minutes} menit lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Kemarin';
    if (days < 7) return `${days} hari lalu`;
    const weeks = Math.floor(days / 7);
    if (weeks < 5) return `${weeks} pekan lalu`;
    return formatShortDate(isoString);
}

export function lastMonths(count = 6) {
    const result = [];
    const now = new Date();
    for (let i = count - 1; i >= 0; i -= 1) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        result.push({
            key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
            label: new Intl.DateTimeFormat(DATE_LOCALE, { month: 'short' }).format(date),
            longLabel: new Intl.DateTimeFormat(DATE_LOCALE, { month: 'long', year: 'numeric' }).format(date),
        });
    }
    return result;
}

export function monthKey(value) {
    const date = parseLocalDate(value);
    if (!date) return '';
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function toCsv(rows) {
    return rows
        .map((row) =>
            row
                .map((cell) => {
                    const text = String(cell ?? '');
                    return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
                })
                .join(';'),
        )
        .join('\r\n');
}

export const CATEGORY_STYLES = {
    'Teknologi Digital': {
        chip: 'bg-brand-soft text-brand-dark',
        iconBox: 'bg-brand text-white',
        bar: 'bg-brand',
        dot: 'bg-brand',
    },
    'Ekonomi Kreatif': {
        chip: 'bg-amber-soft text-amber',
        iconBox: 'bg-[#B16A16] text-white',
        bar: 'bg-[#C98B3A]',
        dot: 'bg-[#C98B3A]',
    },
    'Bisnis & Manajemen': {
        chip: 'bg-sky-soft text-sky',
        iconBox: 'bg-[#2F608C] text-white',
        bar: 'bg-[#3E73A3]',
        dot: 'bg-[#3E73A3]',
    },
};

export function categoryStyle(kategori) {
    return CATEGORY_STYLES[kategori] ?? CATEGORY_STYLES['Teknologi Digital'];
}

export const CHART_COLORS = ['#0F5C43', '#C98B3A', '#3E73A3', '#7FA88E', '#D7B77A', '#8AA4BE'];
