const jwt = require('jsonwebtoken');
const { isOwner } = require('../utils/owners');

function isAuthenticated(req, res, next) {
    if (req.session.user) {
        const tokenData = req.session.token;

        try {
            // Check if the token has expired
            const currentTime = Math.floor(Date.now() / 1000);
            if (tokenData.exp < currentTime) {
                throw new Error('Token has expired');
            }
            next();
        } catch (err) {
            req.session.destroy();
            // Check if this is an API request (fetch/AJAX)
            if (req.headers.accept && req.headers.accept.includes('application/json')) {
                res.status(401).json({ error: 'Unauthorized' });
            } else {
                res.redirect('/login');
            }
        }
    } else {
        // Check if this is an API request (fetch/AJAX)
        if (req.headers.accept && req.headers.accept.includes('application/json')) {
            res.status(401).json({ error: 'Unauthorized' });
        } else {
            res.redirect('/login');
        }
    }
}

function requireTeacherAccess(req, res, next) {
    if (req.session.permission >= 4 || isOwner(req.session.token?.id)) {
        next();
    } else {
        return res.status(403).json({ error: 'Insufficient permissions' });
    }
}

module.exports = {
    isAuthenticated,
    requireTeacherAccess
};
