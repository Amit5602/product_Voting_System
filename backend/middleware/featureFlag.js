const { isAdminHeavyFeaturesEnabled } = require('../config/constants');

module.exports = function adminHeavyOnly(req, res, next) {
  if (!isAdminHeavyFeaturesEnabled()) {
    return res.status(403).json({ message: 'Feature disabled in current environment' });
  }
  next();
};


