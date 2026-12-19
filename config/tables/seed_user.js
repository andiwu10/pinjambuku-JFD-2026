const bcrypt = require('bcryptjs');
const mysql = require('mysql2');
const moment = require('moment');
moment.locale('id');

const configdb = require('../database');
const eksekusi = configdb.eksekusi;

async function seedUsers() {
    try {
        const users = [
            {
                username: 'admin',
                password: bcrypt.hashSync('admin123', 10),
                nama: 'Admin Perpustakaan',
                role: 'admin',
                created_at: moment().format('YYYY-MM-DD HH:mm:ss')
            },
            {
                username: 'petugas1',
                password: bcrypt.hashSync('petugas123', 10),
                nama: 'Petugas Perpustakaan',
                role: 'petugas',
                created_at: moment().format('YYYY-MM-DD HH:mm:ss')
            }
        ];

        for (const u of users) {
            let cekSQL = mysql.format('SELECT id FROM user WHERE username = ? LIMIT 1;', [u.username]);
            let exist = await eksekusi(cekSQL);

            if (exist.length === 0) {
                let insertSQL = mysql.format('INSERT INTO user SET ?;', [u]);
                await eksekusi(insertSQL);
                console.log(`User ${u.username} berhasil ditambahkan.`);
            } else {
                console.log(`User ${u.username} sudah ada, dilewati.`);
            }
        }
    } catch (error) {
        console.error('Gagal seed user:', error);
    } finally {
        configdb.db.end();
    }
}

seedUsers();