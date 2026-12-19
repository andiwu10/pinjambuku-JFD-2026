const moment = require('moment');
moment.locale('id');

module.exports = {
    halaman_utama: async (req, res) => {
        res.render('dashboard/index', {
            req: req,
            moment: moment
        });
    }
};