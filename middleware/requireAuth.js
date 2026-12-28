const jwt = require('jsonwebtoken');

const requireAuth = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                message: 'Please login first'
            });
        }

        const decoded = jwt.verify(token, 'secret key');
        req.user = decoded; 
          console.log("user_id >>>", req.user.userId);
        next();
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};

module.exports = requireAuth;
