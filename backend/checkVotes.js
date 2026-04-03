const mongoose = require('mongoose');
const Vote = require('./models/vote');
require('dotenv').config();

async function checkVotes() {
  await mongoose.connect(process.env.DB_URL);
  const votes = await Vote.find({ user: '69b074fd112ad1185bbf270c' });
  console.log("Found votes:", votes);
  process.exit(0);
}
checkVotes();
