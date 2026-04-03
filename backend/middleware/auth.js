const jwt = require("jsonwebtoken");
const Admin = require("../models/admin");
const User = require("../models/user"); // Added User model

const protect = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if it's an admin token (usually has id)
      if (decoded.id) {
        req.admin = await Admin.findById(decoded.id).select("-password");
      }
      // Check if it's a regular user token (which we see in userController uses userId)
      else if (decoded.userId) {
        req.user = await User.findById(decoded.userId).select("-password");
        // Also attach the token payload mapping directly for compatibility with userController
        req.user.userId = decoded.userId;
      }

      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: "Not authorized hook" });
    }
  }
  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

module.exports = protect;
