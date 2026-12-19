const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_perpus_sekolah'
});

db.connect((err) => {
    if (err) {
        console.error('Gagal terhubung ke mysql:', err.message);
        return;
    }
    console.log('Berhasil terhubung ke mysql');
});

function eksekusi(syntaxSQL) {
    return new Promise((resolve, reject) => {
        db.query(syntaxSQL, (errorSQL, results) => {
            if (errorSQL) {
                return reject(errorSQL);
            }
            return resolve(results);
        });
    });
}

module.exports = {
    db,
    eksekusi
};