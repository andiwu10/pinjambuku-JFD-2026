const mysql = require('mysql2');
let configdb = require('../config/database');
let eksekusi = configdb.eksekusi;
let table = 'user';

module.exports = {
    cari_username: function (form_username) {
        let syntaxSQL = mysql.format(
            `SELECT * FROM ${table} WHERE username = ? LIMIT 1;`,
            [form_username]
        );
        return eksekusi(syntaxSQL);
    },

    insert_user: function (dataUser) {
        let syntaxSQL = mysql.format(
            `INSERT INTO ${table} SET ?;`,
            [dataUser]
        );
        return eksekusi(syntaxSQL);
    }
};