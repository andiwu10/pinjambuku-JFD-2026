const moment = require('moment');
moment.locale('id');

let m_peminjaman = require('../models/m_peminjaman');
let m_buku = require('../models/m_buku');
let m_siswa = require('../models/m_siswa');

module.exports = {
    halaman_utama: async (req, res) => {
        try {
            let transaksi = await m_peminjaman.getAll();
            let daftarBuku = await m_buku.getAll();
            let daftarSiswa = await m_siswa.getAll();

            res.render('peminjaman/index', {
                req: req,
                moment: moment,
                transaksi: transaksi,
                buku: daftarBuku,
                siswa: daftarSiswa
            });
        } catch (error) {
            console.error(error);
            let pesan = encodeURIComponent(error.message || 'Gagal memuat data peminjaman');
            return res.redirect(`/dashboard?notif=${pesan}&alert=danger`);
        }
    },

    proses_pinjam: async (req, res) => {
        try {
            let siswaId = Number(req.body.form_siswa_id);
            let bukuId = Number(req.body.form_buku_id);
            let jumlah = Number(req.body.form_jumlah || 1);

            if (!siswaId || !bukuId || jumlah < 1) {
                let pesan = encodeURIComponent('Pilih siswa, buku, dan jumlah minimal 1');
                return res.redirect(`/peminjaman?notif=${pesan}&alert=warning`);
            }

            let cekSiswa = await m_peminjaman.getSiswaById(siswaId);
            if (!cekSiswa || cekSiswa.length === 0) {
                let pesan = encodeURIComponent('Data siswa tidak ditemukan');
                return res.redirect(`/peminjaman?notif=${pesan}&alert=warning`);
            }

            let cekBuku = await m_peminjaman.getBukuById(bukuId);
            if (!cekBuku || cekBuku.length === 0) {
                let pesan = encodeURIComponent('Data buku tidak ditemukan');
                return res.redirect(`/peminjaman?notif=${pesan}&alert=warning`);
            }

            if (Number(cekBuku[0].stok) < jumlah) {
                let pesan = encodeURIComponent('Stok buku tidak mencukupi untuk dipinjam');
                return res.redirect(`/peminjaman?notif=${pesan}&alert=warning`);
            }

            let kodeTransaksi = 'PJM-' + moment().format('YYYYMMDD-HHmmss');
            let simpan = await m_peminjaman.insertPinjam(req, kodeTransaksi);
            if (!simpan || simpan.affectedRows === 0) {
                let pesan = encodeURIComponent('Gagal mencatat peminjaman buku');
                return res.redirect(`/peminjaman?notif=${pesan}&alert=warning`);
            }

            let updateStok = await m_peminjaman.kurangiStokBuku(bukuId, jumlah);
            if (!updateStok || updateStok.affectedRows === 0) {
                let pesan = encodeURIComponent('Transaksi tercatat, tetapi stok buku gagal dikurangi');
                return res.redirect(`/peminjaman?notif=${pesan}&alert=warning`);
            }

            let pesan = encodeURIComponent(`Peminjaman ${kodeTransaksi} berhasil dicatat`);
            return res.redirect(`/peminjaman?notif=${pesan}&alert=success`);
        } catch (error) {
            console.error(error);
            let pesan = encodeURIComponent(error.message || 'Gagal memproses peminjaman');
            return res.redirect(`/peminjaman?notif=${pesan}&alert=danger`);
        }
    },

    proses_kembali: async (req, res) => {
        try {
            let id = Number(req.params.id);
            let rows = await m_peminjaman.getOne(id);

            if (!rows || rows.length === 0) {
                let pesan = encodeURIComponent('Data transaksi peminjaman tidak ditemukan');
                return res.redirect(`/peminjaman?notif=${pesan}&alert=warning`);
            }

            let dataTransaksi = rows[0];
            if (dataTransaksi.status === 'Dikembalikan') {
                let pesan = encodeURIComponent('Buku pada transaksi ini sudah dikembalikan');
                return res.redirect(`/peminjaman?notif=${pesan}&alert=warning`);
            }

            let updateStatus = await m_peminjaman.tandaiKembali(req, id);
            if (!updateStatus || updateStatus.affectedRows === 0) {
                let pesan = encodeURIComponent('Gagal memperbarui status pengembalian');
                return res.redirect(`/peminjaman?notif=${pesan}&alert=warning`);
            }

            await m_peminjaman.tambahStokBuku(dataTransaksi.buku_id, dataTransaksi.jumlah);

            let pesan = encodeURIComponent('Buku berhasil dikembalikan dan stok sudah diperbarui');
            return res.redirect(`/peminjaman?notif=${pesan}&alert=success`);
        } catch (error) {
            console.error(error);
            let pesan = encodeURIComponent(error.message || 'Gagal memproses pengembalian buku');
            return res.redirect(`/peminjaman?notif=${pesan}&alert=danger`);
        }
    }
};