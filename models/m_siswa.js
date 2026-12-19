const moment = require('moment');
moment.locale('id');

const mysql = require('mysql2');
let configdb = require('../config/database');
let eksekusi = configdb.eksekusi;
let table = 'siswa';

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
            nis: req.body.form_nis.trim(),
            nama_siswa: req.body.form_nama_siswa.trim(),
            kelas: req.body.form_kelas.trim(),
            no_hp: req.body.form_no_hp.trim(null),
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
            nis: req.body.form_nis.trim(),
            nama_siswa: req.body.form_nama_siswa.trim(),
            kelas: req.body.form_kelas.trim(),
            no_hp: req.body.form_no_hp.trim(null),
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