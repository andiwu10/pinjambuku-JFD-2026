const express = require('express');
const session = require('express-session');
const fileUpload = require('express-fileupload');
const app = express();
const port = 3000;

// Konfigurasi view & static files
app.set('view engine', 'ejs');
app.set('views', './views_html');
app.use(express.static('public'));

// Parser form & upload
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(fileUpload());

// Konfigurasi session
app.use(session({
    secret: 'pinjambuku-jfd-2026-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 2
    }
}));

// Middleware cek login (guard route)
function cekLogin(req, res, next) {
    if (req.session && req.session.user && req.session.user.length > 0) {
        return next();
    }
    let pesan = encodeURIComponent('Sesi anda habis! silakan login dulu');
    return res.redirect(`/auth/login?notif=${pesan}&alert=warning`);
}

// Controllers
const c_beranda = require('./controllers/c_beranda');
const c_auth = require('./controllers/c_auth');
const c_dashboard = require('./controllers/c_dashboard');
const c_buku = require('./controllers/c_buku');
const c_siswa = require('./controllers/c_siswa');
const c_peminjaman = require('./controllers/c_peminjaman');

// Rute beranda & auth
app.get('/', c_beranda.halaman_awal);
app.get('/auth/login', c_auth.halaman_login);
app.post('/auth/proses-login', c_auth.proses_login);
app.get('/auth/logout', c_auth.logout);

// Rute dashboard
app.get('/dashboard', cekLogin, c_dashboard.halaman_utama);

// Rute master data 1: buku
app.get('/buku', cekLogin, c_buku.halaman_utama);
app.get('/buku/tambah', cekLogin, c_buku.form_tambah);
app.post('/buku/proses-insert', cekLogin, c_buku.proses_insert);
app.get('/buku/edit/:id', cekLogin, c_buku.form_edit);
app.post('/buku/proses-update/:id', cekLogin, c_buku.proses_update);
app.get('/buku/hapus/:id', cekLogin, c_buku.hapus);

// Rute master data 2: siswa
app.get('/siswa', cekLogin, c_siswa.halaman_utama);
app.get('/siswa/tambah', cekLogin, c_siswa.form_tambah);
app.post('/siswa/proses-insert', cekLogin, c_siswa.proses_insert);
app.get('/siswa/edit/:id', cekLogin, c_siswa.form_edit);
app.post('/siswa/proses-update/:id', cekLogin, c_siswa.proses_update);
app.get('/siswa/hapus/:id', cekLogin, c_siswa.hapus);

// Rute transaksi: peminjaman buku
app.get('/peminjaman', cekLogin, c_peminjaman.halaman_utama);
app.post('/peminjaman/proses-pinjam', cekLogin, c_peminjaman.proses_pinjam);
app.post('/peminjaman/proses-kembali/:id', cekLogin, c_peminjaman.proses_kembali);

// Jalankan server
app.listen(port, () => {
    console.log(`PinjamBuku berjalan di http://localhost:${port}`);
});