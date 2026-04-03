const jwt = require('jsonwebtoken');
const User = require('../models/user');

module.exports = async function userProtect(req, res, next) {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.userId || decoded.id;
      const user = await User.findById(userId).select('_id role');
      if (!user) return res.status(401).json({ message: 'Not authorized' });
      req.user = { userId: user._id.toString(), role: user.role };
      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized' });
    }
  }
  return res.status(401).json({ message: 'Not authorized, no token' });
};


