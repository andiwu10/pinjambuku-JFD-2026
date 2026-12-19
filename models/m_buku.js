const moment = require('moment');
moment.locale('id');

const mysql = require('mysql2');
let configdb = require('../config/database');
let eksekusi = configdb.eksekusi;
let table = 'buku';

module.exports = {
    getAll: function () {
        let syntaxSQL = mysql.format(
            `SELECT * FROM ${table} ORDER BY id DESC;`
        );
        return eksekusi(syntaxSQL);
    },

    getOne: function (req) {
        let syntaxSQL = mysql.format(
            `SELECT * FROM ${table} WHERE id = ? LIMIT 1;`,
            [req.params.id]
        );
        return eksekusi(syntaxSQL);
    },

    insert: function (req) {
        let userId = null;
        if (req.session && req.session.user && req.session.user[0]) {
            userId = req.session.user[0].id;
        }

        let sqlData = {
            kode_buku: req.body.form_kode_buku.trim(),
            judul_buku: req.body.form_judul_buku.trim(),
            stok: Number(req.body.form_stok),
            created_at: moment().format('YYYY-MM-DD HH:mm:ss'),
            created_by: userId
        };

        let syntaxSQL = mysql.format(
            `INSERT INTO ${table} SET ?;`,
            [sqlData]
        );
        return eksekusi(syntaxSQL);
    },

    update: function (req) {
        let userId = null;
        if (req.session && req.session.user && req.session.user[0]) {
            userId = req.session.user[0].id;
        }

        let sqlData = {
            kode_buku: req.body.form_kode_buku.trim(),
            judul_buku: req.body.form_judul_buku.trim(),
            stok: Number(req.body.form_stok),
            updated_at: moment().format('YYYY-MM-DD HH:mm:ss'),
            updated_by: userId
        };

        let syntaxSQL = mysql.format(
            `UPDATE ${table} SET ? WHERE id = ?;`,
            [sqlData, req.params.id]
        );
        return eksekusi(syntaxSQL);
    },

    remove: function (req) {
        let syntaxSQL = mysql.format(
            `DELETE FROM ${table} WHERE id = ?;`,
            [req.params.id]
        );
        return eksekusi(syntaxSQL);
    }
};