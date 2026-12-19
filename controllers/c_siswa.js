const moment = require('moment');
moment.locale('id');

let m_siswa = require('../models/m_siswa');

module.exports = {
    halaman_utama: async (req, res) => {
        try {
            res.render('siswa/index', {
                req: req,
                moment: moment,
                siswa: await m_siswa.getAll()
            });
        } catch (error) {
            console.error(error);
            let pesan = encodeURIComponent(error.message || 'Gagal memuat data siswa');
            return res.redirect(`/dashboard?notif=${pesan}&alert=danger`);
        }
    },

    form_tambah: async (req, res) => {
        try {
            res.render('siswa/form-tambah', {
                req: req,
                moment: moment
            });
        } catch (error) {
            console.error(error);
            let pesan = encodeURIComponent(error.message || 'Gagal membuka form tambah siswa');
            return res.redirect(`/siswa?notif=${pesan}&alert=danger`);
        }
    },

    proses_insert: async (req, res) => {
        try {
            let noHpRaw = req.body.form_no_hp ? req.body.form_no_hp.trim() : '';
            if (noHpRaw !== '' && !/^[0-9]+$/.test(noHpRaw)) {
                let pesan = encodeURIComponent('No. HP harus diisi dengan format angka');
                let tujuan = req.params.id ? `/siswa/edit/${req.params.id}` : '/siswa/tambah';
                return res.redirect(`${tujuan}?notif=${pesan}&alert=warning`);
            }

            let simpan = await m_siswa.insert(req);
            if (!simpan || simpan.affectedRows === 0) {
                let pesan = encodeURIComponent('Gagal menyimpan data siswa');
                return res.redirect(`/siswa?notif=${pesan}&alert=warning`);
            }

            let pesan = encodeURIComponent('Data siswa berhasil ditambahkan');
            return res.redirect(`/siswa?notif=${pesan}&alert=success`);
        } catch (error) {
            console.error(error);
            let teks = 'Gagal menyimpan data siswa';
            if (error.code === 'ER_DUP_ENTRY') {
                teks = 'NIS sudah terdaftar';
            } else if (error.message) {
                teks = error.message;
            }
            let pesan = encodeURIComponent(teks);
            return res.redirect(`/siswa?notif=${pesan}&alert=danger`);
        }
    },



    form_edit: async (req, res) => {
        try {
            let rows = await m_siswa.getOne(req);
            if (!rows || rows.length === 0) {
                let pesan = encodeURIComponent('Data siswa tidak ditemukan');
                return res.redirect(`/siswa?notif=${pesan}&alert=warning`);
            }

            res.render('siswa/form-edit', {
                req: req,
                moment: moment,
                siswa: rows[0]
            });
        } catch (error) {
            console.error(error);
            let pesan = encodeURIComponent(error.message || 'Gagal memuat data siswa');
            return res.redirect(`/siswa?notif=${pesan}&alert=danger`);
        }
    },

    proses_update: async (req, res) => {
        try {
            let noHpRaw = req.body.form_no_hp ? req.body.form_no_hp.trim() : '';
            if (noHpRaw !== '' && !/^[0-9]+$/.test(noHpRaw)) {
            let pesan = encodeURIComponent('No. HP harus diisi dengan format angka');
            let tujuan = req.params.id ? `/siswa/edit/${req.params.id}` : '/siswa/tambah';
            return res.redirect(`${tujuan}?notif=${pesan}&alert=warning`);
            }

            let ubah = await m_siswa.update(req);
            if (!ubah || ubah.affectedRows === 0) {
                let pesan = encodeURIComponent('Data siswa tidak berubah atau tidak ditemukan');
                return res.redirect(`/siswa?notif=${pesan}&alert=warning`);
            }

            let pesan = encodeURIComponent('Data siswa berhasil diperbarui');
            return res.redirect(`/siswa?notif=${pesan}&alert=success`);
        } catch (error) {
            console.error(error);
            let teks = 'Gagal memperbarui data siswa';
            if (error.code === 'ER_DUP_ENTRY') {
                teks = 'NIS sudah terdaftar';
            } else if (error.message) {
                teks = error.message;
            }
            let pesan = encodeURIComponent(teks);
            return res.redirect(`/siswa?notif=${pesan}&alert=danger`);
        }
    },

    hapus: async (req, res) => {
        try {
            let hapusData = await m_siswa.remove(req);
            if (!hapusData || hapusData.affectedRows === 0) {
                let pesan = encodeURIComponent('Data siswa tidak ditemukan');
                return res.redirect(`/siswa?notif=${pesan}&alert=warning`);
            }

            let pesan = encodeURIComponent('Data siswa berhasil dihapus');
            return res.redirect(`/siswa?notif=${pesan}&alert=success`);
        } catch (error) {
            console.error(error);
            let teks = 'Gagal menghapus data siswa';
            if (error.code === 'ER_ROW_IS_REFERENCED_2') {
                teks = 'Siswa tidak bisa dihapus karena masih memiliki riwayat peminjaman buku';
            } else if (error.message) {
                teks = error.message;
            }
            let pesan = encodeURIComponent(teks);
            return res.redirect(`/siswa?notif=${pesan}&alert=danger`);
        }
    }
};