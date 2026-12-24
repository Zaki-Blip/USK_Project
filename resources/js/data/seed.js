export const STORAGE_KEY = 'sertifikasi-siswa.store.v1';
export const SESSION_KEY = 'sertifikasi-siswa.session.v1';
export const STORE_VERSION = 2;

export const KATEGORI = ['Teknologi Digital', 'Ekonomi Kreatif', 'Bisnis & Manajemen'];
export const STATUS_PESERTA = ['Terverifikasi', 'Dalam verifikasi', 'Menunggu berkas'];
export const MODE_SKEMA = ['Tatap muka', 'Daring', 'Hibrida'];

export const STATUS_META = {
    Terverifikasi: {
        tone: 'green',
        description: 'Berkas lengkap dan kompetensi sudah diverifikasi.',
    },
    'Dalam verifikasi': {
        tone: 'blue',
        description: 'Berkas sedang ditinjau oleh tim verifikasi.',
    },
    'Menunggu berkas': {
        tone: 'amber',
        description: 'Masih ada berkas yang perlu dilengkapi.',
    },
};

export function toLocalISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function atNoon(offsetDays = 0) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offsetDays);
    return date;
}

export function dateDaysAgo(days) {
    return toLocalISO(atNoon(-days));
}

export function dateInDays(days) {
    return toLocalISO(atNoon(days));
}

function hoursAgo(hours) {
    const date = new Date();
    date.setHours(date.getHours() - hours, 0, 0, 0);
    return date.toISOString();
}

export function buildSeed() {
    const skemas = [
        {
            id: 'S-01',
            kode_skema: 'JWD-2026',
            nama_skema: 'Junior Web Developer',
            kategori: 'Teknologi Digital',
            deskripsi:
                'Membangun antarmuka web yang responsif, mengelola basis data, dan menerapkan praktik pengembangan yang rapi.',
            durasi_jam: 40,
            mode: 'Hibrida',
            kuota: 48,
            icon: 'code',
        },
        {
            id: 'S-02',
            kode_skema: 'DGM-2026',
            nama_skema: 'Desainer Grafis Muda',
            kategori: 'Ekonomi Kreatif',
            deskripsi:
                'Menyusun identitas visual, tata letak, dan materi promosi yang komunikatif untuk berbagai media.',
            durasi_jam: 32,
            mode: 'Tatap muka',
            kuota: 36,
            icon: 'palette',
        },
        {
            id: 'S-03',
            kode_skema: 'TJK-2026',
            nama_skema: 'Teknisi Jaringan Komputer',
            kategori: 'Teknologi Digital',
            deskripsi:
                'Mengonfigurasi perangkat jaringan, menangani konektivitas, dan melakukan perawatan dasar infrastruktur.',
            durasi_jam: 48,
            mode: 'Hibrida',
            kuota: 40,
            icon: 'network',
        },
        {
            id: 'S-04',
            kode_skema: 'ADM-2026',
            nama_skema: 'Administrasi Perkantoran',
            kategori: 'Bisnis & Manajemen',
            deskripsi:
                'Mengelola dokumen, korespondensi, arsip, dan agenda kerja dengan standar administrasi modern.',
            durasi_jam: 36,
            mode: 'Tatap muka',
            kuota: 32,
            icon: 'briefcase',
        },
        {
            id: 'S-05',
            kode_skema: 'AKM-2026',
            nama_skema: 'Akuntansi Komputer',
            kategori: 'Bisnis & Manajemen',
            deskripsi:
                'Mencatat transaksi, menyusun laporan keuangan, dan mengoperasikan aplikasi akuntansi secara tepat.',
            durasi_jam: 40,
            mode: 'Hibrida',
            kuota: 36,
            icon: 'calculator',
        },
        {
            id: 'S-06',
            kode_skema: 'DMP-2026',
            nama_skema: 'Digital Marketing Pratama',
            kategori: 'Ekonomi Kreatif',
            deskripsi:
                'Merancang konten, mengelola kanal digital, dan membaca data kampanye untuk mencapai target pemasaran.',
            durasi_jam: 36,
            mode: 'Daring',
            kuota: 50,
            icon: 'megaphone',
        },
    ];

    const rawPesertas = [
        ['P-1001', 'Raka Pratama', 'raka.pratama@siswa.sch.id', 'S-01', 'Terverifikasi', 1, 'SMK Negeri 2 Banda Aceh', 'Lamnyong, Banda Aceh'],
        ['P-1002', 'Salsabila Zahra', 'salsabila.zahra@siswa.sch.id', 'S-02', 'Terverifikasi', 2, 'SMK Negeri 1 Banda Aceh', 'Darussalam, Banda Aceh'],
        ['P-1003', 'Muhammad Farhan', 'muhammad.farhan@siswa.sch.id', 'S-03', 'Dalam verifikasi', 4, 'SMK Negeri 5 Banda Aceh', 'Ulee Kareng, Banda Aceh'],
        ['P-1004', 'Cut Alya Raisa', 'cut.alya@siswa.sch.id', 'S-04', 'Terverifikasi', 6, 'SMK Negeri 1 Banda Aceh', 'Jeulingke, Banda Aceh'],
        ['P-1005', 'Naufal Hakim', 'naufal.hakim@siswa.sch.id', 'S-05', 'Menunggu berkas', 9, 'SMK Negeri 1 Aceh Besar', 'Lamdom, Aceh Besar'],
        ['P-1006', 'Intan Permata Sari', 'intan.permata@siswa.sch.id', 'S-06', 'Terverifikasi', 12, 'SMK Negeri 3 Banda Aceh', 'Ateuk Jawo, Banda Aceh'],
        ['P-1007', 'Teuku Rizky Maulana', 'teuku.rizky@siswa.sch.id', 'S-01', 'Dalam verifikasi', 16, 'SMK Negeri 2 Banda Aceh', 'Peuniti, Banda Aceh'],
        ['P-1008', 'Aisyah Humaira', 'aisyah.humaira@siswa.sch.id', 'S-02', 'Terverifikasi', 19, 'SMK Negeri 4 Banda Aceh', 'Cot Mesjid, Banda Aceh'],
        ['P-1009', 'Bagas Pratama', 'bagas.pratama@siswa.sch.id', 'S-03', 'Terverifikasi', 24, 'SMK Negeri 5 Banda Aceh', 'Lueng Bata, Banda Aceh'],
        ['P-1010', 'Dinda Ayu Lestari', 'dinda.ayu@siswa.sch.id', 'S-04', 'Menunggu berkas', 29, 'SMK Negeri 1 Banda Aceh', 'Rukoh, Banda Aceh'],
        ['P-1011', 'Fikri Haikal', 'fikri.haikal@siswa.sch.id', 'S-05', 'Dalam verifikasi', 35, 'SMK Negeri 1 Aceh Besar', 'Baet, Aceh Besar'],
        ['P-1012', 'Ghina Raudhatul', 'ghina.raudhatul@siswa.sch.id', 'S-01', 'Terverifikasi', 41, 'SMK Negeri 2 Banda Aceh', 'Ie Masen, Banda Aceh'],
        ['P-1013', 'Hafizh Al-Farisi', 'hafizh.farisi@siswa.sch.id', 'S-01', 'Terverifikasi', 46, 'SMK Negeri 2 Banda Aceh', 'Alue Deah Teungoh, Banda Aceh'],
        ['P-1014', 'Izzatul Munawarah', 'izzatul.munawarah@siswa.sch.id', 'S-02', 'Dalam verifikasi', 52, 'SMK Negeri 4 Banda Aceh', 'Cot Gue, Aceh Besar'],
        ['P-1015', 'Keumala Sari', 'keumala.sari@siswa.sch.id', 'S-04', 'Terverifikasi', 58, 'SMK Negeri 1 Banda Aceh', 'Lambada Lhok, Aceh Besar'],
        ['P-1016', 'Luthfi Alfarizi', 'luthfi.alfarizi@siswa.sch.id', 'S-03', 'Menunggu berkas', 67, 'SMK Negeri 5 Banda Aceh', 'Ulee Kareng, Banda Aceh'],
        ['P-1017', 'Miftahul Jannah', 'miftahul.jannah@siswa.sch.id', 'S-05', 'Terverifikasi', 78, 'SMK Negeri 1 Aceh Besar', 'Lamdom, Aceh Besar'],
        ['P-1018', 'Nabila Syakira', 'nabila.syakira@siswa.sch.id', 'S-01', 'Dalam verifikasi', 89, 'SMK Negeri 2 Banda Aceh', 'Darussalam, Banda Aceh'],
        ['P-1019', 'Omar Abdurrahman', 'omar.abdurrahman@siswa.sch.id', 'S-01', 'Terverifikasi', 101, 'SMK Negeri 2 Banda Aceh', 'Jeulingke, Banda Aceh'],
        ['P-1020', 'Putri Balqis', 'putri.balqis@siswa.sch.id', 'S-02', 'Terverifikasi', 114, 'SMK Negeri 4 Banda Aceh', 'Peuniti, Banda Aceh'],
        ['P-1021', 'Qausar Zulkarnain', 'qausar.zulkarnain@siswa.sch.id', 'S-03', 'Dalam verifikasi', 127, 'SMK Negeri 5 Banda Aceh', 'Lueng Bata, Banda Aceh'],
        ['P-1022', 'Rahmat Hidayat', 'rahmat.hidayat@siswa.sch.id', 'S-06', 'Terverifikasi', 139, 'SMK Negeri 3 Banda Aceh', 'Rukoh, Banda Aceh'],
        ['P-1023', 'Siti Sarah', 'siti.sarah@siswa.sch.id', 'S-02', 'Terverifikasi', 153, 'SMK Negeri 4 Banda Aceh', 'Ateuk Jawo, Banda Aceh'],
        ['P-1024', 'Taufiq Hidayat', 'taufiq.hidayat@siswa.sch.id', 'S-06', 'Menunggu berkas', 164, 'SMK Negeri 3 Banda Aceh', 'Cot Mesjid, Banda Aceh'],
    ];

    const pesertas = rawPesertas.map(([id, nama, email, skema_id, status, daysAgo, asal_sekolah, alamat], index) => ({
        id,
        nik: `117101${String(1080000 + index + 1).padStart(10, '0')}`,
        nama,
        email,
        no_hp: `0812-7710-${String(1001 + index)}`,
        asal_sekolah,
        alamat,
        skema_id,
        tanggal_daftar: dateDaysAgo(daysAgo),
        status,
    }));

    const agendas = [
        {
            id: 'A-01',
            judul: 'Asesmen Junior Web Developer',
            skema_id: 'S-01',
            tanggal: dateInDays(4),
            waktu: '08.30 WIB',
            lokasi: 'Laboratorium Komputer 2',
            mode: 'Hibrida',
        },
        {
            id: 'A-02',
            judul: 'Asesmen Desainer Grafis Muda',
            skema_id: 'S-02',
            tanggal: dateInDays(9),
            waktu: '09.00 WIB',
            lokasi: 'Studio Desain',
            mode: 'Tatap muka',
        },
        {
            id: 'A-03',
            judul: 'Asesmen Akuntansi Komputer',
            skema_id: 'S-05',
            tanggal: dateInDays(16),
            waktu: '08.00 WIB',
            lokasi: 'Laboratorium Akuntansi',
            mode: 'Hibrida',
        },
        {
            id: 'A-04',
            judul: 'Asesmen Teknisi Jaringan Komputer',
            skema_id: 'S-03',
            tanggal: dateInDays(23),
            waktu: '08.30 WIB',
            lokasi: 'Laboratorium Jaringan',
            mode: 'Hibrida',
        },
    ];

    const notifications = [
        {
            id: 'N-01',
            audience: 'admin',
            title: 'Pendaftaran baru',
            message: 'Cut Alya Raisa memilih skema Administrasi Perkantoran.',
            time: hoursAgo(2),
            read: false,
            tone: 'green',
        },
        {
            id: 'N-02',
            audience: 'admin',
            title: 'Berkas menunggu verifikasi',
            message: 'Tiga peserta mengirimkan kelengkapan berkas hari ini.',
            time: hoursAgo(5),
            read: false,
            tone: 'amber',
        },
        {
            id: 'N-03',
            audience: 'admin',
            title: 'Jadwal asesmen diperbarui',
            message: 'Asesmen Junior Web Developer dijadwalkan ulang ke pekan depan.',
            time: hoursAgo(26),
            read: true,
            tone: 'blue',
        },
        {
            id: 'N-04',
            audience: 'admin',
            title: 'Deskripsi skema diperbarui',
            message: 'Informasi skema Digital Marketing Pratama telah disempurnakan.',
            time: hoursAgo(72),
            read: true,
            tone: 'green',
        },
        {
            id: 'N-05',
            audience: 'peserta',
            title: 'Lengkapi berkas pendaftaran',
            message: 'Pastikan seluruh dokumen sudah sesuai sebelum jadwal verifikasi.',
            time: hoursAgo(3),
            read: false,
            tone: 'amber',
        },
        {
            id: 'N-06',
            audience: 'peserta',
            title: 'Panduan asesmen tersedia',
            message: 'Pelajari alur dan persyaratan asesmen pada halaman skema.',
            time: hoursAgo(28),
            read: true,
            tone: 'blue',
        },
        {
            id: 'N-07',
            audience: 'peserta',
            title: 'Selamat datang di Sertifikasi Siswa',
            message: 'Akunmu sudah aktif dan siap digunakan.',
            time: hoursAgo(96),
            read: true,
            tone: 'green',
        },
    ];

    const accounts = [
        {
            id: 'U-01',
            name: 'Nadia Putri',
            email: 'admin@sertifikasi.sch.id',
            password: 'sertifikasi2026',
            role: 'admin',
            title: 'Koordinator Sertifikasi',
        },
        {
            id: 'U-02',
            name: 'Raka Pratama',
            email: 'raka.pratama@siswa.sch.id',
            password: 'sertifikasi2026',
            role: 'peserta',
            title: 'Peserta',
            pesertaId: 'P-1001',
        },
    ];

    return {
        version: STORE_VERSION,
        skemas,
        pesertas,
        agendas,
        notifications,
        accounts,
    };
}
