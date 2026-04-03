const http = require('http');

async function testApi() {
  const loginData = JSON.stringify({ email: 'abc@example.com', password: 'password' });
  const loginReq = http.request('http://localhost:5000/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': loginData.length }
  }, res => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      const { token } = JSON.parse(data);
      if (!token) {
         console.log("Login failed", data);
         return;
      }
      const voteData = JSON.stringify({ productId: '67ca2b67f1cf6be97df9eb76', voteType: 'upvote' });
      const voteReq = http.request('http://localhost:5000/api/votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token,
          'Content-Length': voteData.length
        }
      }, vRes => {
         let vData = '';
         vRes.on('data', chunk => vData += chunk);
         vRes.on('end', () => console.log("VOTE RESPONSE:", vRes.statusCode, vData));
      });
      voteReq.write(voteData);
      voteReq.end();
    });
  });
  loginReq.write(loginData);
  loginReq.end();
}
testApi();
