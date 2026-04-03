const http = require('http');
const mongoose = require('mongoose');
const Product = require('./models/product');
require('dotenv').config();

async function testApi() {
  await mongoose.connect(process.env.DB_URL, { useNewUrlParser: true, useUnifiedTopology: true });
  const product = await Product.findOne({ status: 'voting' });
  if (!product) { console.log("No voting product"); process.exit(0); }
  const productId = product._id.toString();
  console.log("Using product ID:", productId);

  const regData = JSON.stringify({ name: 'Test User', email: 'test_vote_error@example.com', password: 'password123', role: 'user' });
  const regReq = http.request('http://localhost:5000/api/users/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': regData.length }
  }, res => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      let token;
      try { token = JSON.parse(data).token; } catch(e){}
      if (!token) {
         const loginData = JSON.stringify({ email: 'test_vote_error@example.com', password: 'password123' });
         const loginReq = http.request('http://localhost:5000/api/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Content-Length': loginData.length }
         }, lRes => {
            let lData = '';
            lRes.on('data', chunk => lData += chunk);
            lRes.on('end', () => {
              token = JSON.parse(lData).token;
              vote(token, productId);
            });
         });
         loginReq.write(loginData); loginReq.end();
         return;
      }
      vote(token, productId);
    });
  });
  regReq.write(regData);
  regReq.end();
}

function vote(token, productId) {
   const voteData = JSON.stringify({ productId, voteType: 'upvote' });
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
