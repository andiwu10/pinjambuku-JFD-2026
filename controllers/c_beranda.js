module.exports = {
    halaman_awal: (req, res) => {
        if (req.session && req.session.user) {
            return res.redirect('/dashboard');
        }
        return res.redirect('/auth/login');
    }
};