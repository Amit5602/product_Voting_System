const mongoose = require('mongoose');
const User = require('./models/user');
require('dotenv').config();

async function checkUser() {
  await mongoose.connect(process.env.DB_URL);
  const users = await User.find({ email: /abc/i });
  console.log("Found users:", users.map(u => ({ email: u.email, id: u._id })));
  process.exit(0);
}
checkUser();
