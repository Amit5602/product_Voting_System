const mongoose = require('mongoose');
const User = require('./backend/models/user');
const Product = require('./backend/models/product');
const Vote = require('./backend/models/vote');
require('dotenv').config({ path: './backend/.env' });

async function run() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log("Connected to DB");
  
  // Find a product
  const product = await Product.findOne({ status: 'voting' });
  if (!product) { console.log("No voting product found"); process.exit(0); }
  
  // Find a user
  const user = await User.findOne();
  if (!user) { console.log("No user found"); process.exit(0); }

  console.log("Trying to vote up for product", product.name, "by user", user.email);

  try {
    const existingVote = await Vote.findOne({ user: user._id, product: product._id });
    if(existingVote) {
       console.log("Existing vote found", existingVote);
       existingVote.voteType = 'upvote';
       await existingVote.save();
       console.log("Existing vote updated");
    } else {
       const v = new Vote({ user: user._id, product: product._id, voteType: 'upvote' });
       await v.save();
       console.log("New vote saved");
    }
    
    product.upvotes += 1;
    product.totalVotes += 1;
    await product.save();
    console.log("Product saved successfully!");
  } catch(e) {
    console.error("VOTE FAILED:", e);
  }
  process.exit(0);
}
run();
