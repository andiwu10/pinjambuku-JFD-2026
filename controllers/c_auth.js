const bcrypt = require('bcryptjs');
const m_user = require('../models/m_user');

module.exports = {
    halaman_login: (req, res) => {
        if (req.session && req.session.user) {
            return res.redirect('/dashboard');
        }
        res.render('auth/login', {
            req: req
        });
    },

    proses_login: async (req, res) => {
        let username = (req.body.form_username || '').trim();
        let formPassword = req.body.form_password || '';

        if (!username || !formPassword) {
            let isi_pesan = encodeURIComponent('Username dan password wajib diisi');
            return res.redirect(`/auth/login?notif=${isi_pesan}&alert=warning`);
        }

        try {
            let username_exist = await m_user.cari_username(username);

            if (!username_exist || username_exist.length < 1) {
                let isi_pesan = encodeURIComponent(`username ${username} tidak exist`);
                return res.redirect(`/auth/login?notif=${isi_pesan}&alert=warning`);
            }

            let passwordDB = username_exist[0].password;
            let passwordCocok = bcrypt.compareSync(formPassword, passwordDB);

            if (passwordCocok) {
                req.session.user = username_exist;
                return res.redirect('/dashboard');
            } else {
                let isi_pesan = encodeURIComponent('password salah');
                return res.redirect(`/auth/login?notif=${isi_pesan}&alert=danger`);
            }
        } catch (error) {
            console.error(error);
            let isi_pesan = encodeURIComponent('Terjadi kesalahan saat proses login');
            return res.redirect(`/auth/login?notif=${isi_pesan}&alert=danger`);
        }
    },

    cek_login: function (req, res, next) {
        if (req.session && req.session.user) {
            res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
            return next();
        }
        let pesan = encodeURIComponent('Sesi anda habis! silakan login dulu');
        return res.redirect(`/auth/login?notif=${pesan}&alert=warning`);
    },

    logout: (req, res) => {
        req.session.destroy((err) => {
            if (err) {
                console.error(err);
                let pesan = encodeURIComponent('Gagal logout, silakan coba lagi');
                return res.redirect(`/dashboard?notif=${pesan}&alert=danger`);
            }
            res.clearCookie('connect.sid');
            let pesan = encodeURIComponent('Anda telah logout');
            return res.redirect(`/auth/login?notif=${pesan}&alert=info`);
        });
    }
};