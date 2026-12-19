const moment = require('moment');
moment.locale('id');

let m_buku = require('../models/m_buku');

module.exports = {
    halaman_utama: async (req, res) => {
        try {
            res.render('buku/index', {
                req: req,
                moment: moment,
                buku: await m_buku.getAll()
            });
        } catch (error) {
            console.error(error);
            let pesan = encodeURIComponent(error.message || 'Gagal memuat data buku');
            return res.redirect(`/dashboard?notif=${pesan}&alert=danger`);
        }
    },

    form_tambah: async (req, res) => {
        try {
            res.render('buku/form-tambah', {
                req: req,
                moment: moment
            });
        } catch (error) {
            console.error(error);
            let pesan = encodeURIComponent(error.message || 'Gagal membuka form tambah buku');
            return res.redirect(`/buku?notif=${pesan}&alert=danger`);
        }
    },

    proses_insert: async (req, res) => {
        try {
            let stok = Number(req.body.form_stok);
            if (isNaN(stok) || stok < 1) {
            let pesan = encodeURIComponent('Stok buku minimal 1 dan tidak boleh 0.');
            let tujuan = req.params.id ? `/buku/edit/${req.params.id}` : '/buku/tambah';
            return res.redirect(`${tujuan}?notif=${pesan}&alert=warning`);
            }



            let simpan = await m_buku.insert(req);
            if (!simpan || simpan.affectedRows === 0) {
                let pesan = encodeURIComponent('Gagal menyimpan data buku');
                return res.redirect(`/buku?notif=${pesan}&alert=warning`);
            }

            let pesan = encodeURIComponent('Data buku berhasil ditambahkan');
            return res.redirect(`/buku?notif=${pesan}&alert=success`);
        } catch (error) {
            console.error(error);
            let teks = 'Gagal menyimpan data buku';
            if (error.code === 'ER_DUP_ENTRY') {
                teks = 'Kode buku sudah terdaftar';
            } else if (error.message) {
                teks = error.message;
            }
            let pesan = encodeURIComponent(teks);
            return res.redirect(`/buku?notif=${pesan}&alert=danger`);
        }
    },

    form_edit: async (req, res) => {
        try {
            let rows = await m_buku.getOne(req);
            if (!rows || rows.length === 0) {
                let pesan = encodeURIComponent('Data buku tidak ditemukan');
                return res.redirect(`/buku?notif=${pesan}&alert=warning`);
            }

            res.render('buku/form-edit', {
                req: req,
                moment: moment,
                buku: rows[0]
            });
        } catch (error) {
            console.error(error);
            let pesan = encodeURIComponent(error.message || 'Gagal memuat data buku');
            return res.redirect(`/buku?notif=${pesan}&alert=danger`);
        }
    },

    proses_update: async (req, res) => {
        try {
            let stok = Number(req.body.form_stok);
            if (isNaN(stok) || stok < 1) {
            let pesan = encodeURIComponent('Stok buku minimal 1 dan tidak boleh 0.');
            let tujuan = req.params.id ? `/buku/edit/${req.params.id}` : '/buku/tambah';
            return res.redirect(`${tujuan}?notif=${pesan}&alert=warning`);
            }


            let ubah = await m_buku.update(req);
            if (!ubah || ubah.affectedRows === 0) {
                let pesan = encodeURIComponent('Data buku tidak berubah atau tidak ditemukan');
                return res.redirect(`/buku?notif=${pesan}&alert=warning`);
            }

            let pesan = encodeURIComponent('Data buku berhasil diperbarui');
            return res.redirect(`/buku?notif=${pesan}&alert=success`);
        } catch (error) {
            console.error(error);
            let teks = 'Gagal memperbarui data buku';
            if (error.code === 'ER_DUP_ENTRY') {
                teks = 'Kode buku sudah terdaftar';
            } else if (error.message) {
                teks = error.message;
            }
            let pesan = encodeURIComponent(teks);
            return res.redirect(`/buku?notif=${pesan}&alert=danger`);
        }
    },

    hapus: async (req, res) => {
        try {
            let hapusData = await m_buku.remove(req);
            if (!hapusData || hapusData.affectedRows === 0) {
                let pesan = encodeURIComponent('Data buku tidak ditemukan');
                return res.redirect(`/buku?notif=${pesan}&alert=warning`);
            }

            let pesan = encodeURIComponent('Data buku berhasil dihapus');
            return res.redirect(`/buku?notif=${pesan}&alert=success`);
        } catch (error) {
            console.error(error);
            let teks = 'Gagal menghapus data buku';
            if (error.code === 'ER_ROW_IS_REFERENCED_2') {
                teks = 'Buku tidak bisa dihapus karena masih tercatat di transaksi peminjaman';
            } else if (error.message) {
                teks = error.message;
            }
            let pesan = encodeURIComponent(teks);
            return res.redirect(`/buku?notif=${pesan}&alert=danger`);
        }
    }
};