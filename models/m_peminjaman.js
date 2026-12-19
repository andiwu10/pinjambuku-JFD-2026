const moment = require('moment');
moment.locale('id');

const mysql = require('mysql2');
let configdb = require('../config/database');
let eksekusi = configdb.eksekusi;
let table = 'peminjaman_buku';

module.exports = {
    getAll: function () {
        let syntaxSQL = mysql.format(
            `SELECT
                p.*,
                s.nis,
                s.nama_siswa,
                s.kelas,
                b.kode_buku,
                b.judul_buku,
                b.stok AS stok_buku
             FROM ${table} p
             JOIN siswa s ON p.siswa_id = s.id
             JOIN buku b ON p.buku_id = b.id
             ORDER BY p.id DESC;`
        );
        return eksekusi(syntaxSQL);
    },

    getOne: function (id) {
        let syntaxSQL = mysql.format(
            `SELECT * FROM ${table} WHERE id = ? LIMIT 1;`,
            [id]
        );
        return eksekusi(syntaxSQL);
    },

    getBukuById: function (bukuId) {
        let syntaxSQL = mysql.format(
            `SELECT * FROM buku WHERE id = ? LIMIT 1;`,
            [bukuId]
        );
        return eksekusi(syntaxSQL);
    },

    getSiswaById: function (siswaId) {
        let syntaxSQL = mysql.format(
            `SELECT * FROM siswa WHERE id = ? LIMIT 1;`,
            [siswaId]
        );
        return eksekusi(syntaxSQL);
    },

    insertPinjam: function (req, kodeTransaksi) {
        let userId = null;
        if (req.session && req.session.user && req.session.user[0]) {
            userId = req.session.user[0].id;
        }

        let tanggalPinjam = req.body.form_tanggal_pinjam || moment().format('YYYY-MM-DD');
        let tanggalJatuhTempo = req.body.form_tanggal_jatuh_tempo || moment(tanggalPinjam).add(7, 'days').format('YYYY-MM-DD');

        let sqlData = {
            kode_transaksi: kodeTransaksi,
            siswa_id: Number(req.body.form_siswa_id),
            buku_id: Number(req.body.form_buku_id),
            jumlah: Number(req.body.form_jumlah || 1),
            tanggal_pinjam: tanggalPinjam,
            tanggal_jatuh_tempo: tanggalJatuhTempo,
            tanggal_kembali: null,
            status: 'Dipinjam',
            catatan: req.body.form_catatan ? req.body.form_catatan.trim() : null,
            created_at: moment().format('YYYY-MM-DD HH:mm:ss'),
            created_by: userId
        };

        let syntaxSQL = mysql.format(
            `INSERT INTO ${table} SET ?;`,
            [sqlData]
        );
        return eksekusi(syntaxSQL);
    },

    kurangiStokBuku: function (bukuId, jumlah) {
        let syntaxSQL = mysql.format(
            `UPDATE buku SET stok = stok - ? WHERE id = ? AND stok >= ?;`,
            [Number(jumlah), Number(bukuId), Number(jumlah)]
        );
        return eksekusi(syntaxSQL);
    },

    tandaiKembali: function (req, id) {
        let userId = null;
        if (req.session && req.session.user && req.session.user[0]) {
            userId = req.session.user[0].id;
        }

        let sqlData = {
            tanggal_kembali: moment().format('YYYY-MM-DD'),
            status: 'Dikembalikan',
            updated_at: moment().format('YYYY-MM-DD HH:mm:ss'),
            updated_by: userId
        };

        let syntaxSQL = mysql.format(
            `UPDATE ${table} SET ? WHERE id = ? AND status = 'Dipinjam';`,
            [sqlData, id]
        );
        return eksekusi(syntaxSQL);
    },

    tambahStokBuku: function (bukuId, jumlah) {
        let syntaxSQL = mysql.format(
            `UPDATE buku SET stok = stok + ? WHERE id = ?;`,
            [Number(jumlah), Number(bukuId)]
        );
        return eksekusi(syntaxSQL);
    }
};