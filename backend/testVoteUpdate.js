const http = require('http');
const mongoose = require('mongoose');
const Product = require('./models/product');
require('dotenv').config();

async function testApi() {
  await mongoose.connect(process.env.DB_URL);
  const product = await Product.findOne({ status: 'voting' });
  const productId = product._id.toString();

  const loginData = JSON.stringify({ email: 'test_vote_error@example.com', password: 'password123' });
  const loginReq = http.request('http://localhost:5000/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': loginData.length }
  }, lRes => {
    let lData = '';
    lRes.on('data', chunk => lData += chunk);
    lRes.on('end', () => {
      const token = JSON.parse(lData).token;
      vote(token, productId, 'downvote');
    });
  });
  loginReq.write(loginData); loginReq.end();
}

function vote(token, productId, voteType) {
   const voteData = JSON.stringify({ productId, voteType });
   const voteReq = http.request('http://localhost:5000/api/votes', {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
       'Authorization': 'Bearer ' + token,
       'Content-Length': Buffer.byteLength(voteData)
     }
   }, vRes => {
      let vData = '';
      vRes.on('data', chunk => vData += chunk);
      vRes.on('end', () => { console.log("VOTE RESPONSE END:", vRes.statusCode, vData); process.exit(0); });
   });
   voteReq.write(voteData);
   voteReq.end();
}
testApi();
